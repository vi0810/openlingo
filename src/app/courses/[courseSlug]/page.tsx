import { notFound } from 'next/navigation';
import { getCourse, getCourses } from '@/lib/db/courses';
import { Catalog } from '@/features/courses/catalog';
export const dynamicParams = false;
export async function generateStaticParams() {
  return (await getCourses()).map((c) => ({ courseSlug: c.slug }));
}
export async function generateMetadata({ params }: { params: Promise<{ courseSlug: string }> }) {
  const course = await getCourse((await params).courseSlug);
  return { title: course?.title ?? 'Курс не знайдено' };
}
export default async function CoursePage({ params }: { params: Promise<{ courseSlug: string }> }) {
  const course = await getCourse((await params).courseSlug);
  if (!course) notFound();
  return <Catalog course={course} />;
}
