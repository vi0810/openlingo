'use client';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  Clock3,
  Headphones,
  LockKeyhole,
} from 'lucide-react';
import type { CourseData } from '@/lib/db/courses';
import { useLearning } from '@/lib/storage/provider';
import { Prague } from '@/components/ui/prague';
export function Catalog({ course }: { course: CourseData }) {
  const { state } = useLearning();
  const published = course.lessons.filter((l) => l.published);
  const done = published.filter((l) => state.completed[l.id]).length;
  return (
    <div className="page">
      <a className="back-link" href="/">
        <ArrowLeft size={16} />
        До бібліотеки
      </a>
      <div className="catalog-hero">
        <div>
          <span className="eyebrow">
            <span className="czech-flag" />
            ЧЕСЬКА МОВА · A1
          </span>
          <h1>{course.title}</h1>
          <p className="lead">{course.description}</p>
          <div className="inline-meta">
            <span>
              <BookOpen size={16} />
              12 тем
            </span>
            <span>
              <Headphones size={16} />
              Аудіодіалог
            </span>
            <span>Українські пояснення</span>
          </div>
          <a className="button primary" href={`/courses/${course.slug}/lessons/seznameni`}>
            {state.lastLesson ? 'Продовжити урок' : 'Почати навчання'}
            <ArrowRight size={17} />
          </a>
        </div>
        <Prague className="catalog-art" />
      </div>
      <div className="catalog-layout">
        <section>
          <div className="section-heading">
            <div>
              <h2>Крок за кроком</h2>
              <p>Ваша програма знайомства з чеською</p>
            </div>
            <span className="tag">A1 · ПОЧАТКОВИЙ</span>
          </div>
          <div className="lesson-list">
            {course.lessons.map((lesson) => {
              const complete = state.completed[lesson.id];
              const body = (
                <>
                  <span className={`lesson-number ${complete ? 'complete' : ''}`}>
                    {complete ? <Check size={20} /> : String(lesson.position).padStart(2, '0')}
                  </span>
                  <div className="lesson-row-copy">
                    <h3>{lesson.title}</h3>
                    <span lang="cs">{lesson.subtitle}</span>
                  </div>
                  <div className="lesson-row-end">
                    <span className="lesson-time">
                      <Clock3 size={14} />
                      {lesson.minutes} хв
                    </span>
                    {lesson.published ? (
                      <span className="lesson-status">
                        {complete ? 'Завершено' : 'Відкрити'}
                        <ArrowRight size={17} />
                      </span>
                    ) : (
                      <span className="planned">
                        <LockKeyhole size={13} />
                        Планується
                      </span>
                    )}
                  </div>
                </>
              );
              return lesson.published ? (
                <a
                  className="lesson-row published"
                  href={`/courses/${course.slug}/lessons/${lesson.slug}`}
                  key={lesson.id}
                >
                  {body}
                </a>
              ) : (
                <div className="lesson-row" key={lesson.id}>
                  {body}
                </div>
              );
            })}
          </div>
        </section>
        <aside className="catalog-aside">
          <div className="panel">
            <span className="eyebrow">ВАШ ПРОГРЕС</span>
            <div className="progress-number">
              {done}
              <span> / {published.length}</span>
            </div>
            <p>доступних уроків завершено</p>
            <div className="progress-track">
              <span style={{ width: `${(done / published.length) * 100}%` }} />
            </div>
            <p className="small">Зараз готовий перший урок. Решту тем додаватимемо поступово.</p>
          </div>
          <div className="study-note">
            <span>✱</span>
            <h3>Не поспішайте</h3>
            <p>
              Двадцять уважних хвилин корисніші за десятки випадкових відповідей. Повернутися до
              уроку можна будь-коли.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
