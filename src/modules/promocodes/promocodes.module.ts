import { Module } from '@nestjs/common';
import { DatabaseModule } from '../../common/database/database.module';
import { PromoCodesController } from './promocodes.controller';
import { PromoCodesRepository } from './promocodes.repository';
import { PromoCodesService } from './promocodes.service';

@Module({
  imports: [DatabaseModule],
  controllers: [PromoCodesController],
  providers: [PromoCodesRepository, PromoCodesService],
  exports: [PromoCodesService],
})
export class PromoCodesModule {}
