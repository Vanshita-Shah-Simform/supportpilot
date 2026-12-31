import { Body, Controller, HttpCode, HttpStatus, Post } from '@nestjs/common';
import { ApiResponse, ApiTags } from '@nestjs/swagger';
import {
  loginSchema,
  registerSchema,
  type LoginInput,
  type RegisterInput,
  type TokenPair,
} from '@supportpilot/shared';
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

  @Post('login')
  @HttpCode(HttpStatus.OK)
  @ApiResponse({ status: 200, description: 'Access JWT + refresh token' })
  @ApiResponse({ status: 401, description: 'INVALID_CREDENTIALS' })
  @ApiResponse({
    status: 422,
    description: 'TENANT_REQUIRED (details lists the tenant slugs)',
  })
  login(@Body({ schema: loginSchema }) body: LoginInput): Promise<TokenPair> {
    return this.auth.login(body);
  }
}
