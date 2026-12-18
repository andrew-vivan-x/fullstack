// backend/src/main.ts
import 'dotenv/config';
import { NestFactory } from '@nestjs/core';
import cookieParser from 'cookie-parser';
import { AppModule } from './app.module.js';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.setGlobalPrefix('api'); // /auth/login -> /api/auth/login
  app.use(cookieParser());

  const origins = (process.env.FRONTEND_URL ?? 'https://4v6g5pvm-3000.inc1.devtunnels.ms')
    .split(',')
    .map((s) => s.trim().replace(/\/+$/, ''))
    .filter(Boolean);

  app.enableCors({
    origin: origins, // array => matched against the request Origin
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  });
  app.enableShutdownHooks();

  await app.listen(process.env.PORT || 4000);
}
await bootstrap();