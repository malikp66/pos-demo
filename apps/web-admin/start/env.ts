/*
|--------------------------------------------------------------------------
| Environment variables service
|--------------------------------------------------------------------------
|
| The `Env.create` method creates an instance of the Env service. The
| service validates the environment variables and also cast values
| to JavaScript data types.
|
*/

import { Env } from '@adonisjs/core/env'

export default await Env.create(new URL('../', import.meta.url), {
  NODE_ENV: Env.schema.enum(['development', 'production', 'test'] as const),
  PORT: Env.schema.number(),
  APP_KEY: Env.schema.string(),
  HOST: Env.schema.string({ format: 'host' }),
  LOG_LEVEL: Env.schema.string(),

  /*
  |----------------------------------------------------------
  | Variables for configuring session package
  |----------------------------------------------------------
  */
  SESSION_DRIVER: Env.schema.enum(['cookie', 'memory'] as const),

  DATABASE_URL: Env.schema.string(),

  APPWRITE_ENDPOINT: Env.schema.string(),
  APPWRITE_PROJECT_ID: Env.schema.string(),
  APPWRITE_API_KEY: Env.schema.string(),
  APPWRITE_STORAGE_BUCKET_ID: Env.schema.string(),

  // VITE_S3_URL: Env.schema.string({ format: 'url' }),

  DIGIFLAZZ_API_KEY: Env.schema.string(),
  DIGIFLAZZ_USERNAME: Env.schema.string(),
  DIGIFLAZZ_CALLBACK_SECRET: Env.schema.string(),
})
