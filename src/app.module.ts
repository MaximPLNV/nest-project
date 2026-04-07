import { Module } from '@nestjs/common';
import { DatabaseModule } from './common/database/database.module';
import { PromoCodesModule } from './modules/promocodes/promocodes.module';

@Module({
  imports: [DatabaseModule, PromoCodesModule],
})
export class AppModule {}
