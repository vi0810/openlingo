CREATE TABLE "Course" (
 "id" TEXT NOT NULL PRIMARY KEY, "slug" TEXT NOT NULL, "language" TEXT NOT NULL,
 "level" TEXT NOT NULL, "title" TEXT NOT NULL, "description" TEXT NOT NULL
);
CREATE UNIQUE INDEX "Course_slug_key" ON "Course"("slug");
CREATE TABLE "Lesson" (
 "id" TEXT NOT NULL PRIMARY KEY, "slug" TEXT NOT NULL, "title" TEXT NOT NULL,
 "subtitle" TEXT NOT NULL, "position" INTEGER NOT NULL, "minutes" INTEGER NOT NULL,
 "published" BOOLEAN NOT NULL DEFAULT false, "content" TEXT, "courseId" TEXT NOT NULL,
 CONSTRAINT "Lesson_courseId_fkey" FOREIGN KEY ("courseId") REFERENCES "Course"("id") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE UNIQUE INDEX "Lesson_courseId_slug_key" ON "Lesson"("courseId", "slug");
