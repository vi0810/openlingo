import { mkdir, open } from 'node:fs/promises';
import path from 'node:path';
const url = process.env.DATABASE_URL;
if (!url?.startsWith('file:'))
  throw new Error('For this SQLite configuration, DATABASE_URL must start with file:.');
const file = path.resolve('prisma', url.slice(5));
await mkdir(path.dirname(file), { recursive: true });
await (await open(file, 'a')).close();
