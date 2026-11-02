'use client';
import { ArrowRight, BookmarkCheck, NotebookPen } from 'lucide-react';
import { useLearning } from '@/lib/storage/provider';
export function Notebook() {
  const { state, ready, saved, update } = useLearning();
  const id = 'cs-a1-01';
  const note = state.notes[id] ?? '';
  const [placeholder] = ['Ваші приклади, спостереження й запитання…'];
  return (
    <div className="page">
      <div className="simple-heading">
        <span className="eyebrow">ВАШ ОСОБИСТИЙ ПІДРУЧНИК</span>
        <h1>
          Нотатки й закладки<span className="purple">.</span>
        </h1>
        <p>Думки, до яких хочеться повернутися. Уроки, які хочеться повторити.</p>
      </div>
      {!ready ? (
        <p role="status">Завантажуємо нотатки…</p>
      ) : (
        <>
          {state.bookmarks[id] && (
            <section className="bookmark-list">
              <h2>Збережені уроки</h2>
              <a className="saved-lesson" href="/courses/czech-a1/lessons/seznameni">
                <BookmarkCheck size={22} />
                <div>
                  <strong>Знайомство та привітання</strong>
                  <p>Чеська A1 · Урок 01</p>
                </div>
                <ArrowRight size={18} />
              </a>
            </section>
          )}
          {note || state.lastLesson ? (
            <div className="notebook-grid">
              <article className="notebook-card">
                <span className="eyebrow">ЧЕСЬКА A1 · УРОК 01</span>
                <h2>Знайомство та привітання</h2>
                <label className="sr-only" htmlFor="notebook-note">
                  Нотатки до уроку
                </label>
                <textarea
                  id="notebook-note"
                  className="notes-input"
                  placeholder={placeholder}
                  maxLength={100000}
                  value={note}
                  onChange={(e) =>
                    update((s) => ({ ...s, notes: { ...s.notes, [id]: e.target.value } }))
                  }
                />
                <p className="small save-status" role="status">
                  {saved ? 'Збережено на цьому пристрої' : 'Зберігаємо…'}
                </p>
                <a className="text-button" href="/courses/czech-a1/lessons/seznameni">
                  Повернутися до уроку
                  <ArrowRight size={15} />
                </a>
              </article>
            </div>
          ) : (
            <div className="empty-state">
              <NotebookPen size={34} />
              <h3>Місце для ваших відкриттів</h3>
              <p>
                Почніть урок і занотуйте те, що хочете запам’ятати. Усі нотатки автоматично
                з’являться тут.
              </p>
              <a className="button primary" href="/courses/czech-a1/lessons/seznameni">
                Відкрити перший урок
                <ArrowRight size={16} />
              </a>
            </div>
          )}
        </>
      )}
    </div>
  );
}
