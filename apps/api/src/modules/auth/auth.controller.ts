import { Body, Controller, HttpCode, HttpStatus, Post } from '@nestjs/common';
import { ApiResponse, ApiTags } from '@nestjs/swagger';
import { registerSchema, type RegisterInput } from '@supportpilot/shared';
import { AuthService, type RegisterResult } from './auth.service.js';

@ApiTags('auth')
@Controller('auth')
export class AuthController {
  constructor(private readonly auth: AuthService) {}

  @Post('register')
  @HttpCode(HttpStatus.CREATED)
  @ApiResponse({
    status: 201,
    description: 'Tenant, owner user and membership created',
  })
  @ApiResponse({ status: 400, description: 'VALIDATION_ERROR' })
  @ApiResponse({ status: 409, description: 'EMAIL_TAKEN or TENANT_SLUG_TAKEN' })
  register(
    @Body({ schema: registerSchema }) body: RegisterInput,
  ): Promise<RegisterResult> {
    return this.auth.register(body);
  }
}
