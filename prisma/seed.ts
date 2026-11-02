import { PrismaClient } from '@prisma/client';
import course from '../content/cs/a1/course.json';
import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { lessonSchema } from '../src/lib/content/schema';
const prisma = new PrismaClient();
async function seed() {
  const directory = path.resolve('content/cs/a1/lessons');
  const materials = await Promise.all(
    (await readdir(directory))
      .filter((f) => f.endsWith('.json'))
      .map(async (f) =>
        lessonSchema.parse(JSON.parse(await readFile(path.join(directory, f), 'utf8'))),
      ),
  );
  const byId = new Map(materials.map((content) => [content.id, content]));
  if (byId.size !== materials.length) throw new Error('Duplicate lesson IDs.');
  const { lessons, ...data } = course;
  await prisma.$transaction(async (tx) => {
    await tx.course.upsert({ where: { id: data.id }, create: data, update: data });
    for (const [index, lesson] of lessons.entries()) {
      const row = {
        ...lesson,
        position: index + 1,
        courseId: data.id,
        content: byId.has(lesson.id) ? JSON.stringify(byId.get(lesson.id)) : null,
      };
      if (lesson.published && !row.content) throw new Error(`Missing content: ${lesson.id}`);
      await tx.lesson.upsert({ where: { id: row.id }, create: row, update: row });
    }
  });
  console.log('Imported Czech A1: 12 topics, 1 published lesson.');
}
seed()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
