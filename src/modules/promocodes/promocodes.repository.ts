import { Inject, Injectable } from '@nestjs/common';
import { Pool } from 'pg';
import { PG_POOL } from '../../common/database/database.provider';
import { IPromoCode } from './interfaces/promo-code.interface';

export type PromoCodeRow = IPromoCode;

interface CreatePromoCodeData {
  code: string;
  discount_percent: number;
  activation_limit: number;
  expires_at: string;
}

@Injectable()
export class PromoCodesRepository {
  constructor(@Inject(PG_POOL) private readonly pool: Pool) {}

  async createPromoCode(data: CreatePromoCodeData): Promise<IPromoCode> {
    const { code, discount_percent, activation_limit, expires_at } = data;
    const result = await this.pool.query<IPromoCode>(
      `INSERT INTO promo_codes (code, discount_percent, activation_limit, expires_at)
       VALUES ($1, $2, $3, $4)
       RETURNING id, code, discount_percent, activation_limit, expires_at, created_at`,
      [code, discount_percent, activation_limit, expires_at],
    );

    return result.rows[0];
  }

  async findPromoCodeByCode(code: string): Promise<IPromoCode | null> {
    const result = await this.pool.query<IPromoCode>(
      `SELECT id, code, discount_percent, activation_limit, expires_at, created_at,
              COALESCE((SELECT COUNT(*) FROM promo_code_activations WHERE promo_code_id = promo_codes.id), 0) as current_activations
       FROM promo_codes
       WHERE code = $1`,
      [code],
    );
    return result.rows[0] ?? null;
  }

  async listPromoCodes(): Promise<IPromoCode[]> {
    const result = await this.pool.query<IPromoCode>(
      `SELECT id, code, discount_percent, activation_limit, expires_at, created_at,
              COALESCE((SELECT COUNT(*) FROM promo_code_activations WHERE promo_code_id = promo_codes.id), 0) as current_activations
       FROM promo_codes
       ORDER BY created_at DESC`,
    );
    return result.rows;
  }
}
