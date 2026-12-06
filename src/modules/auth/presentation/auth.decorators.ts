import { createParamDecorator, SetMetadata, type ExecutionContext } from '@nestjs/common';
import type { User } from '../domain/user.js';

export const IS_PUBLIC = 'isPublic';

/** Opens a route that would otherwise require a signed-in user. */
export const Public = () => SetMetadata(IS_PUBLIC, true);

export const CurrentUser = createParamDecorator(
  (_data: unknown, context: ExecutionContext): User => context.switchToHttp().getRequest<{ user: User }>().user,
);
