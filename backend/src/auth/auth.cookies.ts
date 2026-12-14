import type { CookieOptions, Response } from 'express';

export const REFRESH_COOKIE = 'refresh_token';

const base = (): CookieOptions => ({
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'strict',
  path: '/',
});

export function setRefreshCookie(res: Response, refreshToken: string) {
  const refreshDays = Number(process.env.REFRESH_TOKEN_TTL_DAYS) || 7;

  res.cookie(REFRESH_COOKIE, refreshToken, {
    ...base(),
    maxAge: refreshDays * 24 * 60 * 60 * 1000,
  });
}

export function clearRefreshCookie(res: Response) {
  res.clearCookie(REFRESH_COOKIE, base());
}