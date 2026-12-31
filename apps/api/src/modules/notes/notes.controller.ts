import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Post,
  Query,
} from '@nestjs/common';
import { ApiBearerAuth, ApiResponse, ApiTags } from '@nestjs/swagger';
import {
  createNoteSchema,
  listNotesQuerySchema,
  noteIdParamSchema,
  type CreateNoteInput,
  type ListNotesQuery,
  type NoteList,
  type NoteView,
} from '@supportpilot/shared';
import { Roles } from '../../common/rbac/roles.decorator.js';
import type { AuthUser } from '../auth/auth.types.js';
import { CurrentUser } from '../auth/current-user.decorator.js';
import { NotesService } from './notes.service.js';

@ApiTags('notes')
@ApiBearerAuth()
@Controller('notes')
export class NotesController {
  constructor(private readonly notes: NotesService) {}

  @Post()
  @Roles('AGENT')
  @ApiResponse({
    status: 201,
    description: "Note created in the caller's tenant",
  })
  @ApiResponse({ status: 403, description: 'FORBIDDEN (viewers cannot write)' })
  create(
    @CurrentUser() user: AuthUser,
    @Body({ schema: createNoteSchema }) body: CreateNoteInput,
  ): Promise<NoteView> {
    return this.notes.create(user, body);
  }

  @Get()
  @ApiResponse({
    status: 200,
    description: "Notes of the caller's tenant, newest first",
  })
  list(
    @Query({ schema: listNotesQuerySchema }) query: ListNotesQuery,
  ): Promise<NoteList> {
    return this.notes.list(query);
  }

  @Get(':id')
  @ApiResponse({
    status: 404,
    description: "NOTE_NOT_FOUND (also for another tenant's note)",
  })
  get(
    @Param({ schema: noteIdParamSchema }) params: { id: string },
  ): Promise<NoteView> {
    return this.notes.get(params.id);
  }

  @Delete(':id')
  @Roles('ADMIN')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiResponse({ status: 204, description: 'Deleted' })
  @ApiResponse({ status: 404, description: 'NOTE_NOT_FOUND' })
  remove(
    @Param({ schema: noteIdParamSchema }) params: { id: string },
  ): Promise<void> {
    return this.notes.remove(params.id);
  }
}
