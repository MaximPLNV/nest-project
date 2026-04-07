import { Body, Controller, Get, Param, Post } from '@nestjs/common';
import { ActivatePromoCodeDto } from './dto/activate-promo-code.dto';
import { CreatePromoCodeDto } from './dto/create-promo-code.dto';
import { PromoCodesService } from './promocodes.service';
import {
  IPromoCode,
  IPromoCodeActivation,
} from './interfaces/promo-code.interface';

@Controller('api/promo-codes')
export class PromoCodesController {
  constructor(private readonly promoCodesService: PromoCodesService) {}

  @Post()
  async create(@Body() dto: CreatePromoCodeDto): Promise<IPromoCode> {
    return this.promoCodesService.create(dto);
  }

  @Get()
  async findAll(): Promise<IPromoCode[]> {
    return this.promoCodesService.findAll();
  }

  @Get(':code')
  async findOne(@Param('code') code: string): Promise<IPromoCode> {
    return this.promoCodesService.findOne(code);
  }

  @Post(':code/activate')
  async activate(
    @Param('code') code: string,
    @Body() dto: ActivatePromoCodeDto,
  ): Promise<IPromoCodeActivation> {
    return this.promoCodesService.activate(code, dto);
  }
}
