import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../database/prisma.service.js';
import { generateProductId } from '../common/utils/nanoid.js';
import type {
  CreateProductDto,
  ListProductsDto,
  UpdateProductDto,
} from './products.schemas.js';
import type {
  PaginatedProducts,
  ProductResponse,
  ProductRow,
} from './products.types.js';

@Injectable()
export class ProductsService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll({
    page,
    limit,
    search,
    sort,
  }: ListProductsDto): Promise<PaginatedProducts> {
    // Escape LIKE wildcards so user input is matched literally
    const term = search?.replace(/[\\%_]/g, '\\$&');
    const filtered = this.prisma.orm.Product.where((p) =>
      p.productName.ilike(term ? `%${term}%` : '%'),
    );

    const ordered = filtered.orderBy([
      (p) =>
        sort === 'price_asc'
          ? p.price.asc()
          : sort === 'price_desc'
            ? p.price.desc()
            : p.createdAt.desc(),
      // tie-breaker keeps pagination stable
      (p) => p.id.desc(),
    ]);

    const [rows, { total }] = await Promise.all([
      ordered
        .offset((page - 1) * limit)
        .limit(limit)
        .all(),
      filtered.aggregate((agg) => ({ total: agg.count() })),
    ]);

    return {
      items: rows.map((row) => this.toResponse(row)),
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    };
  }

  async findOne(publicId: string): Promise<ProductResponse> {
    const row = await this.prisma.orm.Product.first({ publicId });
    if (!row) throw new NotFoundException('Product not found');
    return this.toResponse(row);
  }

  async create(dto: CreateProductDto): Promise<ProductResponse> {
    const row = await this.prisma.orm.Product.create({
      ...dto,
      publicId: generateProductId(),
      updatedAt: new Date(),
    });
    return this.toResponse(row);
  }

  async update(
    publicId: string,
    dto: UpdateProductDto,
  ): Promise<ProductResponse> {
    if (Object.keys(dto).length === 0) {
      throw new BadRequestException('Nothing to update');
    }
    const row = await this.prisma.orm.Product.where({ publicId }).update({
      ...dto,
      updatedAt: new Date(),
    });
    if (!row) throw new NotFoundException('Product not found');
    return this.toResponse(row);
  }

  async remove(publicId: string): Promise<void> {
    const row = await this.prisma.orm.Product.where({ publicId }).delete();
    if (!row) throw new NotFoundException('Product not found');
  }

  private toResponse(row: ProductRow): ProductResponse {
    return {
      id: row.publicId,
      productName: row.productName,
      description: row.description,
      images: row.images,
      price: row.price,
      createdAt: row.createdAt,
      updatedAt: row.updatedAt,
    };
  }
}