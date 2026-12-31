import { Injectable } from '@nestjs/common';
import type {
  CreateNoteInput,
  ListNotesQuery,
  NoteList,
  NoteView,
} from '@supportpilot/shared';
import type { Note } from '../../generated/prisma/client.js';
import { TenantPrismaService } from '../../infra/prisma/tenant-prisma.service.js';
import type { AuthUser } from '../auth/auth.types.js';
import { NoteErrors } from './notes.errors.js';

const toView = (note: Note): NoteView => ({
  id: note.id,
  title: note.title,
  body: note.body,
  createdBy: note.createdBy,
  createdAt: note.createdAt.toISOString(),
});

/** No `where tenantId` anywhere below on purpose: RLS (via TenantPrismaService) does the filtering. */
@Injectable()
export class NotesService {
  constructor(private readonly tenantPrisma: TenantPrismaService) {}

  async create(user: AuthUser, input: CreateNoteInput): Promise<NoteView> {
    // tenantId is written from the verified token; RLS WITH CHECK rejects any other value.
    const note = await this.tenantPrisma.db.note.create({
      data: { ...input, tenantId: user.tenantId, createdBy: user.userId },
    });
    return toView(note);
  }

  async list({ limit, cursor }: ListNotesQuery): Promise<NoteList> {
    const rows = await this.tenantPrisma.db.note.findMany({
      where: cursor ? { id: { lt: cursor } } : undefined,
      orderBy: { id: 'desc' }, // uuid v7 ids are time-ordered: newest first
      take: limit + 1, // one extra row tells us whether another page exists
    });
    const page = rows.slice(0, limit);
    return {
      data: page.map(toView),
      nextCursor: rows.length > limit ? (page.at(-1)?.id ?? null) : null,
    };
  }

  async get(id: string): Promise<NoteView> {
    const note = await this.tenantPrisma.db.note.findUnique({ where: { id } });
    if (!note) throw NoteErrors.notFound(); // also what another tenant's note id looks like
    return toView(note);
  }

  async remove(id: string): Promise<void> {
    const { count } = await this.tenantPrisma.db.note.deleteMany({
      where: { id },
    });
    if (count === 0) throw NoteErrors.notFound();
  }
}
