import type { NextFunction, Request, Response } from 'express';

/**
 * Strips Mongo operator keys ($gt, $where, ...) and dotted keys from request
 * input, by deleting them from each object in place.
 *
 * This exists instead of the `express-mongo-sanitize` package: under
 * Express 5, `req.query` is a getter-only property, and that package tries
 * to reassign it wholesale (`req.query = sanitized`) — every request throws
 * `TypeError: Cannot set property query of #<IncomingMessage> which has
 * only a getter`, confirmed by actually running the server. Mutating each
 * object's own keys, rather than replacing the object itself, avoids the
 * problem entirely. See docs/01-architecture.md for how this was found.
 */
function stripDangerousKeys(value: unknown): void {
  if (value === null || typeof value !== 'object') return;

  for (const key of Object.keys(value as Record<string, unknown>)) {
    if (key.startsWith('$') || key.includes('.')) {
      delete (value as Record<string, unknown>)[key];
      continue;
    }
    stripDangerousKeys((value as Record<string, unknown>)[key]);
  }
}

export function sanitizeInput(req: Request, _res: Response, next: NextFunction): void {
  stripDangerousKeys(req.body);
  stripDangerousKeys(req.query);
  next();
}
