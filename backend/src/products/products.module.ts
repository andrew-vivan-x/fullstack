import { Module } from '@nestjs/common';
import { CloudinaryModule } from '../integrations/cloudinary/cloudinary.module.js';
import { ProductsController } from './products.controller.js';
import { ProductsService } from './products.service.js';

@Module({
  imports: [CloudinaryModule],
  controllers: [ProductsController],
  providers: [ProductsService],
})
export class ProductsModule {}