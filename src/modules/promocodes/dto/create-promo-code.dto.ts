import {
  IsDateString,
  IsNotEmpty,
  IsNumber,
  IsString,
  Max,
  Min,
} from 'class-validator';

export class CreatePromoCodeDto {
  @IsString()
  @IsNotEmpty()
  code: string;

  @IsNumber()
  @Min(0)
  @Max(100)
  discount: number;

  @IsNumber()
  @Min(1)
  activationLimit: number;

  @IsDateString()
  expiresAt: string;
}
