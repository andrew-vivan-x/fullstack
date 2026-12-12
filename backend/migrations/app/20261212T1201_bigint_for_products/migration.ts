#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/78d1d9eecfe186e204a1f890aacacff522ef583792d257f084d3e0a798a22a68/contract';
import endContract from '../../snapshots/78d1d9eecfe186e204a1f890aacacff522ef583792d257f084d3e0a798a22a68/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/b1af5156caac5a6e99ca042e2347b12af44bce5a7d1e2cee7e624b3c7cd48910/contract';
import startContract from '../../snapshots/b1af5156caac5a6e99ca042e2347b12af44bce5a7d1e2cee7e624b3c7cd48910/contract.json' with { type: 'json' };
import { Migration, MigrationCLI } from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [this.dropTable({ schema: 'public', table: 'products' })];
  }
}

MigrationCLI.run(import.meta.url, M);
