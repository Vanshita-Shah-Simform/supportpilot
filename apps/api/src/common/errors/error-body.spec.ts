import {
  BadRequestException,
  ForbiddenException,
  NotFoundException,
} from '@nestjs/common';
import { AppException } from './app-exception.js';
import { toErrorBody } from './error-body.js';

describe('toErrorBody', () => {
  it('maps an AppException to its own code and status', () => {
    const e = new AppException('DOC_TOO_LARGE', 'File is too large', 422, [
      { max: 10 },
    ]);
    expect(toErrorBody(e, 'r1')).toEqual({
      status: 422,
      body: {
        error: {
          code: 'DOC_TOO_LARGE',
          message: 'File is too large',
          details: [{ max: 10 }],
          requestId: 'r1',
        },
      },
    });
  });

  it('maps validation errors to 400 with details', () => {
    const e = new BadRequestException(['title: Too small']);
    const { status, body } = toErrorBody(e, null);
    expect(status).toBe(400);
    expect(body.error).toMatchObject({
      code: 'VALIDATION_ERROR',
      details: ['title: Too small'],
    });
  });

  it.each([
    [new NotFoundException(), 404, 'NOT_FOUND'],
    [new ForbiddenException(), 403, 'FORBIDDEN'],
  ])('maps %o to a stable code', (e, status, code) => {
    const mapped = toErrorBody(e, null);
    expect(mapped.status).toBe(status);
    expect(mapped.body.error.code).toBe(code);
  });

  it('hides the message of unknown errors', () => {
    const { status, body } = toErrorBody(
      new Error('db password is hunter2'),
      'r2',
    );
    expect(status).toBe(500);
    expect(body.error.message).toBe('Internal server error');
    expect(JSON.stringify(body)).not.toContain('hunter2');
  });
});
