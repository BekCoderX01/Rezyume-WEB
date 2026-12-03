import type { RequestHandler } from 'express';
import {
  OWNER_COOKIE_NAME,
  verifySessionToken,
  type AuthConfig,
} from '../auth.ts';

export function createRequireOwner(config?: AuthConfig): RequestHandler {
  return (req, res, next) => {
    const cookies = req.cookies as Record<string, unknown> | undefined;
    const token = cookies?.[OWNER_COOKIE_NAME];
    const session = verifySessionToken(token, config);

    if (!session) {
      res.setHeader('Cache-Control', 'no-store');
      res.status(401).json({ error: 'Owner authentication required' });
      return;
    }

    res.locals.ownerSession = session;
    next();
  };
}

export const requireOwner: RequestHandler = createRequireOwner();
