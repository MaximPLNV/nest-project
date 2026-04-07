import { BadRequestException, ConflictException } from '@nestjs/common';
import { PoolClient } from 'pg';
import {
  IPromoCode,
  IActivationLimitRow,
} from '../interfaces/promo-code.interface';

export class Validations {
  static validateExpireDate(expDate: string | Date): void {
    const expiresAt = new Date(expDate);
    if (Number.isNaN(expiresAt.getTime())) {
      throw new BadRequestException(
        'expiresAt must be a valid ISO date string',
      );
    }
    if (expiresAt <= new Date()) {
      throw new BadRequestException('expiresAt must be in the future');
    }
  }

  static validateCount(promoCode: IPromoCode, row: IActivationLimitRow) {
    const activeCount = Number(row.active_count);
    if (activeCount >= row.activation_limit) {
      throw new BadRequestException(
        `Promo code ${promoCode.code} has reached its activation limit`,
      );
    }
  }

  static async validateUniqActivation(
    client: PoolClient,
    promoCode: IPromoCode,
    email: string,
  ): Promise<void> {
    const existingActivation = await client.query(
      `SELECT 1 FROM promo_code_activations WHERE promo_code_id = $1 AND email = $2`,
      [promoCode.id, email],
    );
    if ((existingActivation.rowCount ?? 0) > 0) {
      throw new ConflictException(
        `Email ${email} has already activated promo code ${promoCode.code}`,
      );
    }
  }
}
