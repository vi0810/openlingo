import { getCourses } from '@/lib/db/courses';
import { Library } from '@/features/courses/library';
export const dynamic = 'force-static';
export default async function Home() {
  return <Library courses={await getCourses()} />;
}
