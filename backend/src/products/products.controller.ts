import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { Public, Roles } from '../auth/auth.decorators.js';
import { ZodValidationPipe } from '../common/zod-validation.pipe.js';
import { CloudinaryService } from '../integrations/cloudinary/cloudinary.service.js';
import {
  createProductSchema,
  listProductsSchema,
  productIdSchema,
  updateProductSchema,
  type CreateProductDto,
  type ListProductsDto,
  type UpdateProductDto,
} from './products.schemas.js';
import { ProductsService } from './products.service.js';

@Controller('products')
export class ProductsController {
  constructor(
    private readonly products: ProductsService,
    private readonly cloudinary: CloudinaryService,
  ) {}

  // ---------- Public ----------

  @Public()
  @Get()
  findAll(
    @Query(new ZodValidationPipe(listProductsSchema)) query: ListProductsDto,
  ) {
    return this.products.findAll(query);
  }

  @Public()
  @Get(':id')
  findOne(@Param('id', new ZodValidationPipe(productIdSchema)) id: string) {
    return this.products.findOne(id);
  }

  // ---------- Admin only (global JwtAuthGuard + RolesGuard) ----------

  @Roles('admin', 'superadmin')
  @Post('upload-signature')
  createUploadSignature() {
    return this.cloudinary.createUploadSignature('products');
  }

  @Roles('admin', 'superadmin')
  @Post()
  create(
    @Body(new ZodValidationPipe(createProductSchema)) body: CreateProductDto,
  ) {
    return this.products.create(body);
  }

  @Roles('admin', 'superadmin')
  @Patch(':id')
  update(
    @Param('id', new ZodValidationPipe(productIdSchema)) id: string,
    @Body(new ZodValidationPipe(updateProductSchema)) body: UpdateProductDto,
  ) {
    return this.products.update(id, body);
  }

  @Roles('admin', 'superadmin')
  @Delete(':id')
  @HttpCode(204)
  remove(@Param('id', new ZodValidationPipe(productIdSchema)) id: string) {
    return this.products.remove(id);
  }
}