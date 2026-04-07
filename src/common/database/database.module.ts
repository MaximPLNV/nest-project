import { Global, Module } from '@nestjs/common';
import { databaseProvider, PG_POOL } from './database.provider';

@Global()
@Module({
  providers: [databaseProvider],
  exports: [PG_POOL],
})
export class DatabaseModule {}
