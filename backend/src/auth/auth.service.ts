import {
  Injectable,
  type OnModuleInit,
  UnauthorizedException,
} from '@nestjs/common';
import { getEnv } from '../config/env.js';
import { DatabaseService } from '../database/database.service.js';
import { UsersService, type UserRole } from '../users/users.service.js';
import { ADMIN_ROLES, type AuthUser } from './auth.types.js';
import { TokenService } from './token.service.js';

type SessionUser = { id: string; email: string; role: UserRole };

@Injectable()
export class AuthService implements OnModuleInit {
  /** Compared against when the email is unknown, so response time doesn't reveal which emails exist. */
  private dummyHash = '';

  constructor(
    private readonly database: DatabaseService,
    private readonly users: UsersService,
    private readonly tokens: TokenService,
  ) {}

  async onModuleInit() {
    this.dummyHash = await this.users.hashPassword('not-a-real-password');
  }

  async login(email: string, password: string) {
    const user = await this.users.findByEmail(email);
    const passwordOk = await this.users.verifyPassword(
      password,
      user?.passwordHash ?? this.dummyHash,
    );

    if (!user || !passwordOk || !ADMIN_ROLES.includes(user.role)) {
      throw new UnauthorizedException('Invalid email or password');
    }

    await this.users.touchLastLogin(user.id);
    return this.issueSession(user);
  }

  /** Rotates the refresh token: the presented one is revoked and a new pair is issued. */
  async refresh(refreshToken: string) {
    const tokenHash = this.tokens.hashToken(refreshToken);
    const stored = await this.database.orm.RefreshToken.first({ tokenHash });

    if (!stored) {
      throw new UnauthorizedException('Invalid refresh token');
    }

    // A revoked token being presented again means it was probably stolen: kill every session.
    if (stored.revokedAt) {
      await this.database.orm.RefreshToken
        .where({ userId: stored.userId })
        .updateAndCount({ revokedAt: new Date() });
      throw new UnauthorizedException('Refresh token reuse detected');
    }

    if (stored.expiresAt.getTime() <= Date.now()) {
      throw new UnauthorizedException('Refresh token expired');
    }

    const user = await this.users.findById(stored.userId);
    if (!user || !ADMIN_ROLES.includes(user.role)) {
      throw new UnauthorizedException('Invalid refresh token');
    }

    await this.database.orm.RefreshToken
      .where({ tokenHash })
      .update({ revokedAt: new Date() });

    return this.issueSession(user);
  }

  /** Blacklists the current access token and revokes the given refresh token. */
  async logout(auth: AuthUser, refreshToken?: string) {
    const alreadyRevoked = await this.database.orm.RevokedToken.first({
      jti: auth.jti,
    });
    if (!alreadyRevoked) {
      await this.database.orm.RevokedToken.create({
        jti: auth.jti,
        expiresAt: new Date(auth.exp * 1000),
      });
    }

    if (refreshToken) {
      await this.database.orm.RefreshToken
        .where({
          tokenHash: this.tokens.hashToken(refreshToken),
          userId: auth.id,
        })
        .updateAndCount({ revokedAt: new Date() });
    }
  }

  private async issueSession(user: SessionUser) {
    const accessToken = await this.tokens.signAccessToken(user);
    const refresh = this.tokens.generateRefreshToken();

    await this.database.orm.RefreshToken.create({
      userId: user.id,
      tokenHash: refresh.tokenHash,
      expiresAt: refresh.expiresAt,
    });

    return {
      accessToken,
      refreshToken: refresh.token,
      expiresIn: getEnv().JWT_ACCESS_TTL_SECONDS,
      user: { id: user.id, email: user.email, role: user.role },
    };
  }
}