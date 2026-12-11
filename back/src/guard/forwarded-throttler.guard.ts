import { Injectable } from '@nestjs/common';
import { ThrottlerGuard } from '@nestjs/throttler';
import { Request } from 'express';
import { extractClientIp } from '../analytics/client-ip';

@Injectable()
export class ForwardedThrottlerGuard extends ThrottlerGuard {
  protected getTracker(req: Request): Promise<string> {
    return Promise.resolve(extractClientIp(req));
  }
}
