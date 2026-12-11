import 'dotenv/config'; // must stay first so env is loaded before the db client is imported
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';
import { getEnv } from './config/env.js';

async function bootstrap() {
  const env = getEnv(); // fails fast on missing/invalid env vars
  const app = await NestFactory.create(AppModule);

  app.enableCors({ origin: env.FRONTEND_URL, credentials: true });
  app.enableShutdownHooks();

  await app.listen(env.PORT);
}
await bootstrap();