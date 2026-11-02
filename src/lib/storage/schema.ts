import { z } from 'zod';
import { wordSchema } from '../content/schema';
export const stateSchema = z.object({
  version: z.literal(1),
  completed: z.record(z.boolean()),
  bookmarks: z.record(z.boolean()),
  answers: z.record(
    z.object({ answer: z.union([z.string(), z.record(z.string())]), correct: z.boolean() }),
  ),
  notes: z.record(z.string().max(100000)),
  words: z.record(wordSchema),
  lastLesson: z.string().nullable(),
  lastSection: z.string(),
});
export type LearningState = z.infer<typeof stateSchema>;
export const initialState: LearningState = {
  version: 1,
  completed: {},
  bookmarks: {},
  answers: {},
  notes: {},
  words: {},
  lastLesson: null,
  lastSection: 'dialogue',
};
export function parseBackup(raw: string) {
  if (raw.length > 2_000_000) throw new Error('Файл перевищує 2 МБ.');
  return stateSchema.parse(JSON.parse(raw));
}
