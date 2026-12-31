import { z } from 'zod';

// SAMPLE feature (P6): exists to prove tenant isolation end to end. Replaced by real features later.
export const createNoteSchema = z.object({
  title: z.string().trim().min(1).max(120),
  body: z.string().trim().min(1).max(5000),
});

export const noteIdParamSchema = z.object({ id: z.uuid() });

/** Cursor pagination (api-design.md): `limit` max 100, `cursor` = id of the last item seen. */
export const listNotesQuerySchema = z.object({
  limit: z.coerce.number().int().min(1).max(100).default(20),
  cursor: z.uuid().optional(),
});

export const noteSchema = z.object({
  id: z.uuid(),
  title: z.string(),
  body: z.string(),
  createdBy: z.uuid(),
  createdAt: z.iso.datetime(),
});

export const noteListSchema = z.object({
  data: z.array(noteSchema),
  nextCursor: z.uuid().nullable(),
});

export type CreateNoteInput = z.infer<typeof createNoteSchema>;
export type ListNotesQuery = z.infer<typeof listNotesQuerySchema>;
export type NoteView = z.infer<typeof noteSchema>;
export type NoteList = z.infer<typeof noteListSchema>;
