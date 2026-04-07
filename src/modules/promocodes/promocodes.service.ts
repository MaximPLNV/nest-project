import {
  ConflictException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Pool, PoolClient } from 'pg';
import { PG_POOL } from '../../common/database/database.provider';
import { PromoCodesRepository } from './promocodes.repository';
import { ActivatePromoCodeDto } from './dto/activate-promo-code.dto';
import { CreatePromoCodeDto } from './dto/create-promo-code.dto';
import {
  IPromoCodeActivation,
  IPromoCode,
  IActivationLimitRow,
} from './interfaces/promo-code.interface';
import { Validations } from './utilities/validations.utilities';

@Injectable()
export class PromoCodesService {
  constructor(
    private readonly promoCodesRepository: PromoCodesRepository,
    @Inject(PG_POOL) private readonly pool: Pool,
  ) {}

  async create(dto: CreatePromoCodeDto): Promise<IPromoCode> {
    Validations.validateExpireDate(dto.expiresAt);

    try {
      return await this.promoCodesRepository.createPromoCode({
        code: dto.code,
        discount_percent: dto.discount,
        activation_limit: dto.activationLimit,
        expires_at: dto.expiresAt,
      });
    } catch (error: unknown) {
      this.parseConflictException(
        error,
        `Promo code ${dto.code} already exists`,
      );
      throw error;
    }
  }

  async findAll(): Promise<IPromoCode[]> {
    return this.promoCodesRepository.listPromoCodes();
  }

  async findOne(code: string): Promise<IPromoCode> {
    const promoCode = await this.promoCodesRepository.findPromoCodeByCode(code);
    if (!promoCode) {
      throw new NotFoundException(`Promo code ${code} was not found`);
    }
    return promoCode;
  }

  async activate(
    code: string,
    dto: ActivatePromoCodeDto,
  ): Promise<IPromoCodeActivation> {
    const promoCode = await this.findOne(code);
    Validations.validateExpireDate(promoCode.expires_at);
    const client = await this.pool.connect();

    try {
      return await this.executeActivationTransaction(
        client,
        promoCode,
        dto.email,
      );
    } catch (error: unknown) {
      await client.query('ROLLBACK');
      this.parseConflictException(
        error,
        `Email ${dto.email} has already activated promo code ${code}`,
      );
      throw error;
    } finally {
      client.release();
    }
  }

  private async executeActivationTransaction(
    client: PoolClient,
    promoCode: IPromoCode,
    email: string,
  ): Promise<IPromoCodeActivation> {
    await client.query('BEGIN');
    const row = await this.lockRow(client, promoCode);
    Validations.validateCount(promoCode, row);
    await Validations.validateUniqActivation(client, promoCode, email);

    await client.query(
      `INSERT INTO promo_code_activations (promo_code_id, email) VALUES ($1, $2)`,
      [promoCode.id, email],
    );

    await client.query('COMMIT');
    return {
      code: promoCode.code,
      email: email,
      discount: promoCode.discount_percent,
      expiresAt: promoCode.expires_at.toISOString(),
    };
  }

  private async lockRow(
    client: PoolClient,
    promoCode: IPromoCode,
  ): Promise<IActivationLimitRow> {
    const lockResult = await client.query<IActivationLimitRow>(
      `SELECT activation_limit, (
          SELECT COUNT(*)
          FROM promo_code_activations
          WHERE promo_code_id = promo_codes.id
        ) AS active_count
        FROM promo_codes
        WHERE id = $1
        FOR UPDATE`,
      [promoCode.id],
    );

    const row = lockResult.rows[0];
    if (!row) {
      throw new NotFoundException(`Promo code ${promoCode.code} was not found`);
    }

    return row;
  }

  private parseConflictException(error: unknown, msg: string): void {
    if (
      error &&
      typeof error === 'object' &&
      'code' in error &&
      error.code === '23505'
    ) {
      throw new ConflictException(msg);
    }
  }
}
