import { Request } from 'express';

export const extractClientIp = (req: Request): string => {
  const forwarded = req.headers['x-forwarded-for'];
  const raw = Array.isArray(forwarded)
    ? forwarded[0]
    : (forwarded ?? req.socket.remoteAddress ?? '');
  return raw.split(',')[0].trim();
};
