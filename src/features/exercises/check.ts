import type { Exercise } from '@/lib/content/schema';
export function normalizeAnswer(value: string) {
  return value.normalize('NFC').trim().replace(/\s+/g, ' ').toLocaleLowerCase('cs');
}
export function checkAnswer(exercise: Exercise, answer: string | Record<string, string>): boolean {
  if (exercise.type === 'match')
    return typeof answer === 'object' && exercise.pairs.every((p) => answer[p.cs] === p.uk);
  if (typeof answer !== 'string' || !answer.trim()) return false;
  const accepted =
    exercise.type === 'fill' ? [exercise.answer, ...exercise.accepted] : [exercise.answer];
  return accepted.some((a) => normalizeAnswer(a) === normalizeAnswer(answer));
}
