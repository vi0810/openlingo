import { z } from 'zod';
export const wordSchema = z.object({
  id: z.string(),
  cs: z.string(),
  uk: z.string(),
  note: z.string(),
});
export const exerciseSchema = z.discriminatedUnion('type', [
  z.object({
    id: z.string(),
    type: z.literal('choice'),
    prompt: z.string(),
    options: z.array(z.string()),
    answer: z.string(),
    explanation: z.string(),
  }),
  z.object({
    id: z.string(),
    type: z.literal('fill'),
    prompt: z.string(),
    answer: z.string(),
    accepted: z.array(z.string()).default([]),
    explanation: z.string(),
  }),
  z.object({
    id: z.string(),
    type: z.literal('match'),
    prompt: z.string(),
    pairs: z.array(z.object({ cs: z.string(), uk: z.string() })),
    explanation: z.string(),
  }),
]);
export const lessonSchema = z.object({
  id: z.string(),
  slug: z.string(),
  title: z.string(),
  subtitle: z.string(),
  minutes: z.number(),
  goals: z.array(z.string()),
  dialogueTitle: z.string(),
  dialogueContext: z.string(),
  dialogueNote: z.string(),
  grammar: z.object({
    title: z.string(),
    description: z.string(),
    rows: z.array(
      z.object({
        pronoun: z.string(),
        form: z.string(),
        example: z.string(),
        translation: z.string(),
      }),
    ),
    noteTitle: z.string(),
    note: z.string(),
  }),
  dialogue: z.array(z.object({ speaker: z.string(), cs: z.string(), uk: z.string() })),
  audio: z.object({
    src: z.string(),
    title: z.string(),
    credit: z.string(),
    offlineAllowed: z.boolean(),
  }),
  words: z.array(wordSchema),
  exercises: z.array(exerciseSchema),
});
export type LessonContent = z.infer<typeof lessonSchema>;
export type Exercise = z.infer<typeof exerciseSchema>;
export type Word = z.infer<typeof wordSchema>;
