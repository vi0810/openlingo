'use client';
import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  BookmarkCheck,
  Check,
  CheckCircle2,
  ChevronDown,
  Clock3,
  Download,
  Eye,
  EyeOff,
  Loader2,
  Plus,
} from 'lucide-react';
import type { LessonContent } from '@/lib/content/schema';
import { useLearning } from '@/lib/storage/provider';
import { AudioPlayer } from '@/features/audio/player';
import { ExerciseCard } from '@/features/exercises/exercise';
import { offlineRequest } from '@/lib/offline';
const sections = [
  ['dialogue', 'Діалог'],
  ['grammar', 'Граматика'],
  ['words', 'Нові слова'],
  ['practice', 'Практика'],
  ['notes', 'Мої нотатки'],
];
export function LessonView({ lesson, courseSlug }: { lesson: LessonContent; courseSlug: string }) {
  const { state, ready, saved, update } = useLearning();
  const [translation, setTranslation] = useState(true);
  const [offline, setOffline] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [message, setMessage] = useState('');
  useEffect(() => {
    if (ready) update((s) => ({ ...s, lastLesson: lesson.id }));
  }, [ready, lesson.id]); // only mark entry after hydration
  useEffect(() => {
    offlineRequest('STATUS')
      .then((r) => setOffline(!!r.saved))
      .catch(() => {});
  }, []);
  async function download() {
    setDownloading(true);
    setMessage('');
    try {
      await offlineRequest('DOWNLOAD');
      setOffline(true);
      setMessage('Урок, аудіо та навчальний простір збережено на цьому пристрої.');
    } catch (e) {
      setMessage((e as Error).message);
    } finally {
      setDownloading(false);
    }
  }
  const correct = lesson.exercises.filter((e) => state.answers[e.id]?.correct).length;
  const completed = state.completed[lesson.id];
  return (
    <div className="page lesson-page">
      <a className="back-link" href={`/courses/${courseSlug}`}>
        <ArrowLeft size={16} />
        Чеська A1 · Каталог уроків
      </a>
      <div className="lesson-header">
        <div>
          <span className="eyebrow">
            УРОК 01 <span className="dot-separator">/</span> ЗНАЙОМСТВО З МОВОЮ
          </span>
          <h1>{lesson.title}</h1>
          <p className="lesson-subtitle" lang="cs">
            {lesson.subtitle}
          </p>
          <div className="inline-meta">
            <span>
              <Clock3 size={15} />
              {lesson.minutes} хвилин
            </span>
            <span>{lesson.words.length} нових слів</span>
            <span>{lesson.exercises.length} вправи</span>
          </div>
        </div>
        <button
          className={`button secondary bookmark-button ${state.bookmarks[lesson.id] ? 'marked' : ''}`}
          disabled={!ready}
          onClick={() =>
            update((s) => ({
              ...s,
              bookmarks: { ...s.bookmarks, [lesson.id]: !s.bookmarks[lesson.id] },
            }))
          }
        >
          {state.bookmarks[lesson.id] ? <BookmarkCheck size={18} /> : <Bookmark size={18} />}
          <span>{state.bookmarks[lesson.id] ? 'У закладках' : 'У закладки'}</span>
        </button>
      </div>
      <div className="lesson-layout">
        <aside className="lesson-toc">
          <span className="nav-caption">У ЦЬОМУ УРОЦІ</span>
          <nav aria-label="Розділи уроку">
            {sections.map(([id, label], index) => (
              <a
                href={`#${id}`}
                key={id}
                onClick={() => update((s) => ({ ...s, lastSection: id }))}
              >
                <span>{String(index + 1).padStart(2, '0')}</span>
                {label}
                <ChevronDown size={13} />
              </a>
            ))}
          </nav>
          <div className="toc-progress">
            <span>
              {correct} із {lesson.exercises.length} вправ правильно
            </span>
            <div className="progress-track">
              <span style={{ width: `${(correct / lesson.exercises.length) * 100}%` }} />
            </div>
          </div>
          <button className="offline-button" onClick={download} disabled={downloading}>
            {downloading ? (
              <Loader2 className="spin" size={17} />
            ) : offline ? (
              <CheckCircle2 size={17} />
            ) : (
              <Download size={17} />
            )}
            <span>
              {downloading
                ? 'Завантажуємо…'
                : offline
                  ? 'Оновити офлайн-копію'
                  : 'Завантажити офлайн'}
            </span>
          </button>
          {offline && <p className="small offline-ready">Доступний без інтернету</p>}
          <p className="small" role="status">
            {message}
          </p>
        </aside>
        <div className="lesson-content">
          <div className="goals-box">
            <span className="goals-icon">✱</span>
            <div>
              <h3>Після цього уроку ви зможете</h3>
              <ul>
                {lesson.goals.map((g) => (
                  <li key={g}>
                    <Check size={14} />
                    {g}
                  </li>
                ))}
              </ul>
            </div>
          </div>
          <section id="dialogue" className="lesson-section">
            <div className="section-number">01 · СЛУХАЄМО Й ЧИТАЄМО</div>
            <h2>{lesson.dialogueTitle}</h2>
            <p className="section-intro">{lesson.dialogueContext}</p>
            <AudioPlayer audio={lesson.audio} />
            <div className="dialogue-toolbar">
              <span>У мовному клубі</span>
              <button
                className="text-button"
                onClick={() => setTranslation(!translation)}
                aria-pressed={translation}
              >
                {translation ? <EyeOff size={16} /> : <Eye size={16} />}{' '}
                {translation ? 'Приховати переклад' : 'Показати переклад'}
              </button>
            </div>
            <div className="dialogue">
              {lesson.dialogue.map((line, index) => (
                <div className="dialogue-line" key={index}>
                  <span className={`speaker-avatar ${index % 2 ? 'sage' : ''}`}>
                    {line.speaker[0]}
                  </span>
                  <div>
                    <span className="speaker-name">{line.speaker}</span>
                    <p lang="cs">{line.cs}</p>
                    {translation && <p className="translation">{line.uk}</p>}
                  </div>
                </div>
              ))}
            </div>
            <div className="tip">
              <strong>Маленька мовна підказка</strong>
              <p>{lesson.dialogueNote}</p>
            </div>
          </section>
          <section id="grammar" className="lesson-section">
            <div className="section-number">02 · РОЗУМІЄМО СИСТЕМУ</div>
            <h2>{lesson.grammar.title}</h2>
            <p className="section-intro">{lesson.grammar.description}</p>
            <div className="table-scroll">
              <table className="grammar-table">
                <thead>
                  <tr>
                    <th>Займенник</th>
                    <th>Форма být</th>
                    <th>Приклад</th>
                  </tr>
                </thead>
                <tbody>
                  {lesson.grammar.rows.map((row) => (
                    <tr key={row.pronoun}>
                      <td lang="cs">{row.pronoun}</td>
                      <td lang="cs">
                        <strong>{row.form}</strong>
                      </td>
                      <td>
                        <span lang="cs">{row.example}</span>
                        <small>{row.translation}</small>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="tip">
              <strong>{lesson.grammar.noteTitle}</strong>
              <p>{lesson.grammar.note}</p>
            </div>
          </section>
          <section id="words" className="lesson-section">
            <div className="section-number">03 · ЗБИРАЄМО СЛОВА</div>
            <h2>Ваші перші чеські слова</h2>
            <p className="section-intro">
              Додавайте корисні вислови до особистого словника, щоб повернутися до них пізніше.
            </p>
            <div className="word-list">
              {lesson.words.map((word) => (
                <div className="word-row" key={word.id}>
                  <div>
                    <strong lang="cs">{word.cs}</strong>
                    <span>{word.note}</span>
                  </div>
                  <p>{word.uk}</p>
                  <button
                    className={`icon-button ${state.words[word.id] ? 'word-added' : ''}`}
                    disabled={!ready}
                    aria-label={`${state.words[word.id] ? 'Прибрати' : 'Додати'} ${word.cs} ${state.words[word.id] ? 'зі словника' : 'до словника'}`}
                    aria-pressed={!!state.words[word.id]}
                    onClick={() =>
                      update((s) => {
                        const words = { ...s.words };
                        if (words[word.id]) delete words[word.id];
                        else words[word.id] = word;
                        return { ...s, words };
                      })
                    }
                  >
                    {state.words[word.id] ? <Check size={17} /> : <Plus size={17} />}
                  </button>
                </div>
              ))}
            </div>
          </section>
          <section id="practice" className="lesson-section">
            <div className="section-number">04 · ЗАСТОСОВУЄМО ЗНАННЯ</div>
            <h2>Спробуймо разом</h2>
            <p className="section-intro">
              Це простір для практики, а не іспит. Помилки допомагають запам’ятати.
            </p>
            {lesson.exercises.map((exercise, index) => (
              <ExerciseCard key={exercise.id} exercise={exercise} index={index} />
            ))}
          </section>
          <section id="notes" className="lesson-section">
            <div className="section-number">05 · ЗАЛИШАЄМО ВАЖЛИВЕ</div>
            <h2>Ваші нотатки</h2>
            <label className="sr-only" htmlFor="lesson-notes">
              Нотатки до уроку
            </label>
            <textarea
              id="lesson-notes"
              className="notes-input"
              placeholder="Що хочете запам’ятати? Запишіть приклад, запитання чи власне відкриття…"
              value={state.notes[lesson.id] ?? ''}
              disabled={!ready}
              maxLength={100000}
              onChange={(e) =>
                update((s) => ({ ...s, notes: { ...s.notes, [lesson.id]: e.target.value } }))
              }
            />
            <p className="small save-status" role="status">
              {!ready
                ? 'Завантажуємо нотатки…'
                : saved
                  ? 'Збережено на цьому пристрої'
                  : 'Зберігаємо…'}
            </p>
          </section>
          <div className="finish-box">
            <CheckCircle2 size={30} />
            <h2>
              {completed ? 'Перший крок уже зроблено!' : 'Маленький крок. Справжній результат.'}
            </h2>
            <p>
              {completed
                ? 'Урок завершено. Ви завжди можете повернутися до практики.'
                : `Ви познайомилися з чеською. Правильно виконано ${correct} із ${lesson.exercises.length} вправ. Позначте урок завершеним, коли будете готові.`}
            </p>
            <button
              className="button primary"
              disabled={!ready}
              onClick={() =>
                update((s) => ({
                  ...s,
                  completed: { ...s.completed, [lesson.id]: !s.completed[lesson.id] },
                }))
              }
            >
              {completed ? 'Повернути до вивчення' : 'Завершити урок'}
              <Check size={17} />
            </button>
            <a className="text-button" href={`/courses/${courseSlug}`}>
              До програми курсу
              <ArrowRight size={16} />
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
