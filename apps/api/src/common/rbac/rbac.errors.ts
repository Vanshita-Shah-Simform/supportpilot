import { HttpStatus } from '@nestjs/common';
import { AppException } from '../errors/app-exception.js';
import type { Role } from '../../generated/prisma/enums.js';

export const RbacErrors = {
  forbidden: (required: Role) =>
    new AppException(
      'FORBIDDEN',
      `Requires role ${required} or higher`,
      HttpStatus.FORBIDDEN,
    ),
};
