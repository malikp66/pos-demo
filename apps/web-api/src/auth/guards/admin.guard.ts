import {
  type CanActivate,
  type ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common'
import { UserRole } from '@repo/db/types'

@Injectable()
export class AdminGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest()
    const user = request.user
    if (user && user.role === UserRole.ADMIN) {
      return true
    }
    throw new ForbiddenException('Only admins can access this resource')
  }
}
