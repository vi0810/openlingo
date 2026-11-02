'use client';
import { useState } from 'react';
import { ArrowLeft, ArrowRight, BookMarked, RotateCcw, Search, Trash2 } from 'lucide-react';
import { useLearning } from '@/lib/storage/provider';
export function Vocabulary() {
  const { state, ready, update } = useLearning();
  const [query, setQuery] = useState('');
  const [review, setReview] = useState(false);
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const words = Object.values(state.words);
  const filtered = words.filter((w) =>
    `${w.cs} ${w.uk}`.toLocaleLowerCase().includes(query.toLocaleLowerCase()),
  );
  const word = words[index % (words.length || 1)];
  return (
    <div className="page">
      <div className="simple-heading">
        <span className="eyebrow">СЛОВА, ЯКІ ЗАЛИШАЮТЬСЯ З ВАМИ</span>
        <h1>
          Мій словник<span className="purple">.</span>
        </h1>
        <p>Власна колекція маленьких мовних відкриттів. Повертайтеся до них у зручний момент.</p>
      </div>
      {!ready ? (
        <p role="status">Завантажуємо ваш словник…</p>
      ) : !words.length ? (
        <div className="empty-state">
          <BookMarked size={34} />
          <h3>Усе починається з першого слова</h3>
          <p>
            Натисніть «+» біля слова в уроці, щоб додати його сюди. Тут можна повторювати слова за
            допомогою карток.
          </p>
          <a className="button primary" href="/courses/czech-a1/lessons/seznameni#words">
            Знайти перші слова
            <ArrowRight size={17} />
          </a>
        </div>
      ) : (
        <>
          <div className="vocabulary-toolbar">
            <span>{words.length} слів у колекції</span>
            {!review && (
              <label className="search-field">
                <Search size={16} />
                <input
                  aria-label="Пошук у словнику"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Знайти слово…"
                />
              </label>
            )}
            <button
              className="button secondary"
              onClick={() => {
                setReview(!review);
                setIndex(0);
                setFlipped(false);
              }}
            >
              {review ? <ArrowLeft size={16} /> : <RotateCcw size={16} />}{' '}
              {review ? 'До всіх слів' : 'Повторити слова'}
            </button>
          </div>
          {review && word ? (
            <div className="flashcard">
              <button onClick={() => setFlipped(!flipped)} aria-label="Перевернути картку">
                <h2 lang="cs">{word.cs}</h2>
                {flipped ? (
                  <>
                    <p>{word.uk}</p>
                    <span>{word.note}</span>
                  </>
                ) : (
                  <span>Натисніть, щоб побачити переклад</span>
                )}
              </button>
              <div className="flashcard-actions">
                <button
                  className="button secondary"
                  disabled={index === 0}
                  onClick={() => {
                    setIndex(index - 1);
                    setFlipped(false);
                  }}
                >
                  <ArrowLeft size={16} />
                  Назад
                </button>
                <span>
                  {(index % words.length) + 1} / {words.length}
                </span>
                <button
                  className="button primary"
                  onClick={() => {
                    setIndex((index + 1) % words.length);
                    setFlipped(false);
                  }}
                >
                  Далі
                  <ArrowRight size={16} />
                </button>
              </div>
            </div>
          ) : filtered.length ? (
            <div className="vocab-grid">
              {filtered.map((w) => (
                <article className="vocab-card" key={w.id}>
                  <button
                    className="icon-button"
                    aria-label={`Прибрати ${w.cs} зі словника`}
                    onClick={() =>
                      update((s) => {
                        const next = { ...s.words };
                        delete next[w.id];
                        return { ...s, words: next };
                      })
                    }
                  >
                    <Trash2 size={15} />
                  </button>
                  <span className="eyebrow">ЧЕСЬКА · A1</span>
                  <h3 lang="cs">{w.cs}</h3>
                  <p>{w.uk}</p>
                  <small>{w.note}</small>
                </article>
              ))}
            </div>
          ) : (
            <div className="empty-state">
              <Search size={25} />
              <h3>Такого слова поки немає</h3>
              <p>Спробуйте інший пошуковий запит.</p>
            </div>
          )}
        </>
      )}
    </div>
  );
}
