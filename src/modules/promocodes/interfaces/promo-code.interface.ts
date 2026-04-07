/**
 * Promo Code Interface
 * Defines the contract for promo code data
 */
export interface IPromoCode {
  id: number;
  code: string;
  discount_percent: number;
  activation_limit: number;
  current_activations?: number;
  expires_at: Date;
  created_at: Date;
}

export interface IPromoCodeActivation {
  code: string;
  email: string;
  discount: number;
  expiresAt: string;
}

export interface IActivationLimitRow {
  activation_limit: number;
  active_count: string;
}
