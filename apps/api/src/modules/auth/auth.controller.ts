import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Post,
} from '@nestjs/common';
import { ApiBearerAuth, ApiResponse, ApiTags } from '@nestjs/swagger';
import {
  loginSchema,
  refreshSchema,
  registerSchema,
  type LoginInput,
  type RefreshInput,
  type RegisterInput,
  type TokenPair,
} from '@supportpilot/shared';
import type { AuthUser } from './auth.types.js';
import { CurrentUser } from './current-user.decorator.js';
import { Public } from './public.decorator.js';
import { AuthService, type RegisterResult } from './auth.service.js';

@ApiTags('auth')
@Controller('auth')
export class AuthController {
  constructor(private readonly auth: AuthService) {}

  @Public() // credentials are in the body, not a Bearer token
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

  @Public() // credentials are in the body, not a Bearer token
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

  @Public() // credentials are in the body, not a Bearer token
  @Post('refresh')
  @HttpCode(HttpStatus.OK)
  @ApiResponse({
    status: 200,
    description: 'New token pair; the old refresh token is now spent',
  })
  @ApiResponse({
    status: 401,
    description: 'INVALID_REFRESH_TOKEN (also when a spent token is replayed)',
  })
  refresh(
    @Body({ schema: refreshSchema }) body: RefreshInput,
  ): Promise<TokenPair> {
    return this.auth.refresh(body);
  }

  @Public() // credentials are in the body, not a Bearer token
  @Post('logout')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiResponse({
    status: 204,
    description: 'Login revoked (also returned for unknown tokens)',
  })
  logout(@Body({ schema: refreshSchema }) body: RefreshInput): Promise<void> {
    return this.auth.logout(body);
  }

  @Get('me')
  @ApiBearerAuth()
  @ApiResponse({
    status: 200,
    description: 'Who the access token says you are (no DB read)',
  })
  @ApiResponse({ status: 401, description: 'UNAUTHORIZED' })
  me(@CurrentUser() user: AuthUser): AuthUser {
    return user;
  }
}
