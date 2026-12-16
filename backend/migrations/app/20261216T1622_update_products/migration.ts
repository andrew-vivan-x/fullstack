#!/usr/bin/env -S node
import type { Contract as Start } from '../../snapshots/78d1d9eecfe186e204a1f890aacacff522ef583792d257f084d3e0a798a22a68/contract';
import startContract from '../../snapshots/78d1d9eecfe186e204a1f890aacacff522ef583792d257f084d3e0a798a22a68/contract.json' with { type: 'json' };
import type { Contract as End } from '../../snapshots/de0d64b8166bf972e99e331c4af97334fdec571fadde8c0b04294b533bf05545/contract';
import endContract from '../../snapshots/de0d64b8166bf972e99e331c4af97334fdec571fadde8c0b04294b533bf05545/contract.json' with { type: 'json' };
import {
  Migration,
  MigrationCLI,
  checkExpression,
  col,
  fn,
  lit,
  primaryKey,
  sql,
} from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.createTable({
        schema: 'public',
        table: 'products',
        columns: [
          col('createdAt', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('description', 'text', {
            notNull: true,
            default: lit(''),
            codecRef: { codecId: 'pg/text@1' },
          }),
          col('id', 'BIGSERIAL', { notNull: true, codecRef: { codecId: 'pg/int8@1' } }),
          col('images', 'text[]', {
            notNull: true,
            codecRef: { codecId: 'pg/text@1', many: true },
          }),
          col('price', 'numeric(10,2)', {
            notNull: true,
            codecRef: { codecId: 'pg/numeric@1', typeParams: { precision: 10, scale: 2 } },
          }),
          col('productName', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('publicId', 'character(10)', {
            notNull: true,
            codecRef: { codecId: 'sql/char@1', typeParams: { length: 10 } },
          }),
          col('updatedAt', 'timestamptz(3)', {
            notNull: true,
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
        ],
        constraints: [
          primaryKey(['id']),
          checkExpression(
            'products_images_elem_not_null_2f12556f',
            sql`array_position("images", NULL) IS NULL`,
          ),
        ],
      }),
      this.addUnique({
        schema: 'public',
        table: 'products',
        constraint: 'products_publicId_key',
        columns: ['publicId'],
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
