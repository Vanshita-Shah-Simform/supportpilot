import { Catch, HttpException, Logger } from '@nestjs/common';
import type { ArgumentsHost, ExceptionFilter } from '@nestjs/common';
import { toErrorBody } from '../errors/error-body.js';

interface HttpResponse {
  status(code: number): { json(body: unknown): void };
  getHeader(name: string): unknown;
}

/** One place that turns every error into `{ error: { code, message, details, requestId } }`. */
@Catch()
export class HttpErrorFilter implements ExceptionFilter {
  private readonly logger = new Logger(HttpErrorFilter.name);

  catch(exception: unknown, host: ArgumentsHost): void {
    const res = host.switchToHttp().getResponse<HttpResponse>();
    const header = res.getHeader('x-request-id');
    const requestId = typeof header === 'string' ? header : null;

    const { status, body } = toErrorBody(exception, requestId);
    if (!(exception instanceof HttpException)) {
      this.logger.error(
        {
          requestId,
          err:
            exception instanceof Error ? exception.message : String(exception),
        },
        exception instanceof Error ? exception.stack : undefined,
      );
    }
    res.status(status).json(body);
  }
}
