import { HttpException, HttpStatus } from '@nestjs/common';
import { AppException } from './app-exception.js';

export interface ErrorBody {
  error: {
    code: string;
    message: string;
    details: unknown[];
    requestId: string | null;
  };
}

const STATUS_CODES: Record<number, string> = {
  [HttpStatus.BAD_REQUEST]: 'VALIDATION_ERROR',
  [HttpStatus.UNAUTHORIZED]: 'UNAUTHORIZED',
  [HttpStatus.FORBIDDEN]: 'FORBIDDEN',
  [HttpStatus.NOT_FOUND]: 'NOT_FOUND',
  [HttpStatus.CONFLICT]: 'CONFLICT',
  [HttpStatus.UNPROCESSABLE_ENTITY]: 'UNPROCESSABLE',
  [HttpStatus.TOO_MANY_REQUESTS]: 'RATE_LIMITED',
};

export interface MappedError {
  status: number;
  body: ErrorBody;
}

/** Pure mapping from any thrown value to an HTTP status + our error body. */
export function toErrorBody(
  exception: unknown,
  requestId: string | null,
): MappedError {
  if (exception instanceof AppException) {
    return build(
      exception.getStatus(),
      exception.code,
      exception.message,
      exception.details,
      requestId,
    );
  }
  if (exception instanceof HttpException) {
    const status = exception.getStatus();
    const code = STATUS_CODES[status] ?? `HTTP_${status}`;
    const { message, details } = readResponse(
      exception.getResponse(),
      exception.message,
    );
    return build(status, code, message, details, requestId);
  }
  // Unknown errors: never leak internals to the client.
  const status = HttpStatus.INTERNAL_SERVER_ERROR;
  return build(
    status,
    'INTERNAL_ERROR',
    'Internal server error',
    [],
    requestId,
  );
}

function readResponse(
  response: string | object,
  fallback: string,
): { message: string; details: unknown[] } {
  if (typeof response === 'string') return { message: response, details: [] };
  const { message } = response as { message?: unknown };
  if (Array.isArray(message))
    return { message: 'Validation failed', details: message };
  return {
    message: typeof message === 'string' ? message : fallback,
    details: [],
  };
}

function build(
  status: number,
  code: string,
  message: string,
  details: unknown[],
  requestId: string | null,
): MappedError {
  return { status, body: { error: { code, message, details, requestId } } };
}
