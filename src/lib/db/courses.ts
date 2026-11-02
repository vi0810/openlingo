import { db } from './index';
export async function getCourses() {
  return db.course.findMany({
    include: {
      lessons: {
        orderBy: { position: 'asc' },
        select: {
          id: true,
          slug: true,
          title: true,
          subtitle: true,
          position: true,
          minutes: true,
          published: true,
        },
      },
    },
  });
}
export async function getCourse(slug: string) {
  return db.course.findUnique({
    where: { slug },
    include: {
      lessons: {
        orderBy: { position: 'asc' },
        select: {
          id: true,
          slug: true,
          title: true,
          subtitle: true,
          position: true,
          minutes: true,
          published: true,
        },
      },
    },
  });
}
export type CourseData = Awaited<ReturnType<typeof getCourses>>[number];
