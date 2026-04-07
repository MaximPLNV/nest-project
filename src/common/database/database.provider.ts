import { Provider } from '@nestjs/common';
import { Pool } from 'pg';
import { getDatabaseConfig } from '../config/config';

export const PG_POOL = 'PG_POOL';

export const databaseProvider: Provider = {
  provide: PG_POOL,
  useFactory: () => {
    const config = getDatabaseConfig();

    return new Pool(config);
  },
};
