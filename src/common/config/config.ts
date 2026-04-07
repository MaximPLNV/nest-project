import 'dotenv/config';

/**
 * Database configuration
 */
export const getDatabaseConfig = () => ({
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT),
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_DATABASE,
});

/**
 * Application configuration
 */
export const getAppConfig = () => ({
  port: Number(process.env.PORT),
  env: process.env.NODE_ENV,
});
