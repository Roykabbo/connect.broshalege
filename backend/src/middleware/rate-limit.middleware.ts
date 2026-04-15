import { Request, Response, NextFunction } from 'express';
import { redis } from '../shared/cache/redis';
import { RateLimitError } from '../shared/errors';

interface RateLimitOptions {
  windowMs: number;
  max: number;
  keyPrefix?: string;
}

export function rateLimit(options: RateLimitOptions) {
  const { windowMs, max, keyPrefix = 'rl' } = options;

  return async (req: Request, res: Response, next: NextFunction) => {
    const ip = req.ip || req.socket.remoteAddress || 'unknown';
    const key = `${keyPrefix}:${ip}`;

    try {
      const current = await redis.incr(key);
      if (current === 1) {
        await redis.pexpire(key, windowMs);
      }

      const ttl = await redis.pttl(key);
      const remaining = Math.max(0, max - current);

      res.set('X-RateLimit-Limit', String(max));
      res.set('X-RateLimit-Remaining', String(remaining));
      res.set('X-RateLimit-Reset', String(Math.ceil((Date.now() + ttl) / 1000)));

      if (current > max) {
        return next(new RateLimitError());
      }

      next();
    } catch {
      // If Redis fails, allow the request
      next();
    }
  };
}
