import { Injectable } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { User } from '../database/user.entity';

@Injectable()
export class OptionalJwtGuard extends AuthGuard('jwt') {
  handleRequest<TUser = User | null>(
    err: Error | null,
    user: TUser | false,
  ): TUser | null {
    if (err || !user) return null;
    return user;
  }
}
