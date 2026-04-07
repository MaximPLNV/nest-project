import { IsEmail, IsNotEmpty } from 'class-validator';

export class ActivatePromoCodeDto {
  @IsEmail()
  @IsNotEmpty()
  email: string;
}
