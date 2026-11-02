import { notFound } from 'next/navigation';
import { db } from '@/lib/db';
import { lessonSchema } from '@/lib/content/schema';
import { LessonView } from '@/features/lessons/lesson';
export const dynamicParams = false;
export const metadata = { title: 'Знайомство та привітання' };
export async function generateStaticParams() {
  return (await db.lesson.findMany({ where: { published: true }, include: { course: true } })).map(
    (l) => ({ courseSlug: l.course.slug, lessonSlug: l.slug }),
  );
}
export default async function LessonPage({
  params,
}: {
  params: Promise<{ courseSlug: string; lessonSlug: string }>;
}) {
  const { courseSlug, lessonSlug } = await params;
  const lesson = await db.lesson.findFirst({
    where: { slug: lessonSlug, course: { slug: courseSlug }, published: true },
  });
  if (!lesson?.content) notFound();
  return (
    <LessonView lesson={lessonSchema.parse(JSON.parse(lesson.content))} courseSlug={courseSlug} />
  );
}
