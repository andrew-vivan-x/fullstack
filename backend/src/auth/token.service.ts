import { Injectable, UnauthorizedException } from '@nestjs/common';
import { createHash, randomBytes, randomUUID } from 'node:crypto';
import { jwtVerify, SignJWT } from 'jose';
import { getEnv } from '../config/env.js';
import type { UserRole } from '../users/users.service.js';
import type { AuthUser } from './auth.types.js';

const ROLES: readonly string[] = ['user', 'admin', 'superadmin'];

@Injectable()
export class TokenService {
  private get secret() {
    return new TextEncoder().encode(getEnv().JWT_ACCESS_SECRET);
  }

  async signAccessToken(user: { id: string; email: string; role: UserRole }) {
    const env = getEnv();
    return new SignJWT({ email: user.email, role: user.role })
      .setProtectedHeader({ alg: 'HS256' })
      .setSubject(user.id)
      .setJti(randomUUID())
      .setIssuer(env.JWT_ISSUER)
      .setIssuedAt()
      .setExpirationTime(`${env.JWT_ACCESS_TTL_SECONDS}s`)
      .sign(this.secret);
  }

  async verifyAccessToken(token: string): Promise<AuthUser> {
    try {
      const { payload } = await jwtVerify(token, this.secret, {
        algorithms: ['HS256'],
        issuer: getEnv().JWT_ISSUER,
      });

      const { sub, jti, exp, email, role } = payload;
      if (
        typeof sub !== 'string' ||
        typeof jti !== 'string' ||
        typeof exp !== 'number' ||
        typeof email !== 'string' ||
        typeof role !== 'string' ||
        !ROLES.includes(role)
      ) {
        throw new Error('Malformed token payload');
      }

      return { id: sub, email, role: role as UserRole, jti, exp };
    } catch {
      throw new UnauthorizedException('Invalid or expired token');
    }
  }

  /** Opaque random refresh token. Only its hash is stored in the database. */
  generateRefreshToken() {
    const token = randomBytes(32).toString('base64url');
    const expiresAt = new Date(
      Date.now() + getEnv().REFRESH_TOKEN_TTL_DAYS * 24 * 60 * 60 * 1000,
    );
    return { token, tokenHash: this.hashToken(token), expiresAt };
  }

  hashToken(token: string) {
    return createHash('sha256').update(token).digest('hex');
  }
}