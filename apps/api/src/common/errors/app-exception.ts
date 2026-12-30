import { HttpException } from '@nestjs/common';

/** Base class for domain errors: a stable machine-readable `code` plus an HTTP status. */
export class AppException extends HttpException {
  constructor(
    readonly code: string,
    message: string,
    status: number,
    readonly details: unknown[] = [],
  ) {
    super(message, status);
  }
}
