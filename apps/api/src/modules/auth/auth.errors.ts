import { HttpStatus } from '@nestjs/common';
import { AppException } from '../../common/errors/app-exception.js';

/** Stable error codes for the auth module (see api-design.md error shape). */
export const AuthErrors = {
  emailTaken: () =>
    new AppException(
      'EMAIL_TAKEN',
      'An account with this email already exists',
      HttpStatus.CONFLICT,
    ),
  slugTaken: () =>
    new AppException(
      'TENANT_SLUG_TAKEN',
      'This company URL name is already taken',
      HttpStatus.CONFLICT,
    ),
  invalidCredentials: () =>
    new AppException(
      'INVALID_CREDENTIALS',
      'Invalid email or password',
      HttpStatus.UNAUTHORIZED,
    ),
  tenantRequired: (tenantSlugs: string[]) =>
    new AppException(
      'TENANT_REQUIRED',
      'This account belongs to several tenants; send tenantSlug',
      HttpStatus.UNPROCESSABLE_ENTITY,
      tenantSlugs,
    ),
  invalidRefreshToken: () =>
    new AppException(
      'INVALID_REFRESH_TOKEN',
      'Refresh token is invalid or expired',
      HttpStatus.UNAUTHORIZED,
    ),
  unauthenticated: () =>
    new AppException(
      'UNAUTHORIZED',
      'Missing or invalid access token',
      HttpStatus.UNAUTHORIZED,
    ),
};
