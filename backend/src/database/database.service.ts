import { Injectable, type OnModuleDestroy } from '@nestjs/common';
import { db } from '../prisma/db.js';

@Injectable()
export class DatabaseService implements OnModuleDestroy {
  readonly db = db;

  /** Shortcut to the `public` schema models: this.database.orm.User, .RefreshToken, ... */
  get orm() {
    return db.orm.public;
  }

  async onModuleDestroy() {
    await db.close();
  }
}