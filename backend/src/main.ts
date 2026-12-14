// backend/src/main.ts
import 'dotenv/config';
import { NestFactory } from '@nestjs/core';
import cookieParser from 'cookie-parser';
import { AppModule } from './app.module.js';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.setGlobalPrefix('api'); // /auth/login -> /api/auth/login
  app.use(cookieParser()); // without this, req.cookies is undefined

  app.enableCors({
    origin: process.env.FRONTEND_URL || 'http://localhost:3000',
    credentials: true,
  });
  app.enableShutdownHooks();

  await app.listen(process.env.PORT || 4000);
}
await bootstrap();