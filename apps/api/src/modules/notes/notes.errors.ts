import { HttpStatus } from '@nestjs/common';
import { AppException } from '../../common/errors/app-exception.js';

export const NoteErrors = {
  notFound: () =>
    new AppException('NOTE_NOT_FOUND', 'Note not found', HttpStatus.NOT_FOUND),
};
