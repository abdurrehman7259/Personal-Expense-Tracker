import { rateLimit } from 'express-rate-limit';

const createLimiter = (limit) =>
  rateLimit({
    windowMs: 60 * 1000,
    limit,
    standardHeaders: true,
    legacyHeaders: false,
    message: { message: 'Too many requests. Please wait a minute and try again.' },
  });

export const generalLimiter = () => createLimiter(200);
export const writeLimiter = () => createLimiter(40);
