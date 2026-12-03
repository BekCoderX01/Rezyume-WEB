import { Router } from 'express';
import {
  OWNER_COOKIE_NAME,
  createSessionToken,
  getOwnerCookieBaseOptions,
  getOwnerCookieOptions,
  verifyOwnerCredential,
  verifySessionToken,
  type AuthConfig,
} from '../auth.ts';

export function createAuthRoutes(config?: AuthConfig): Router {
  const router = Router();

  router.get('/status', (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const cookies = req.cookies as Record<string, unknown> | undefined;
    const session = verifySessionToken(cookies?.[OWNER_COOKIE_NAME], config);
    res.status(200).json({ authenticated: session !== null });
  });

  router.post('/login', (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const body =
      req.body && typeof req.body === 'object'
        ? (req.body as Record<string, unknown>)
        : {};

    const rawCredential =
      typeof body.password === 'string' && body.password.trim().length > 0
        ? body.password
        : typeof body.pin === 'string' && body.pin.trim().length > 0
          ? body.pin
          : '';

    if (!verifyOwnerCredential(rawCredential, config)) {
      res.status(401).json({
        authenticated: false,
        error: 'Invalid owner credentials',
      });
      return;
    }

    const token = createSessionToken(config);
    res.cookie(OWNER_COOKIE_NAME, token, getOwnerCookieOptions(config?.sessionTtlMs));
    res.status(200).json({ authenticated: true });
  });

  router.post('/logout', (_req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    res.clearCookie(OWNER_COOKIE_NAME, getOwnerCookieBaseOptions());
    res.status(200).json({ authenticated: false });
  });

  return router;
}
