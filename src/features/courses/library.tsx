'use client';
import { useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Check,
  ChevronDown,
  Clock3,
  Headphones,
  Layers3,
  Search,
  Sparkles,
  WifiOff,
} from 'lucide-react';
import type { CourseData } from '@/lib/db/courses';
import { useLearning } from '@/lib/storage/provider';
import { Prague } from '@/components/ui/prague';
export function Library({ courses }: { courses: CourseData[] }) {
  const [level, setLevel] = useState('all');
  const [language, setLanguage] = useState('all');
  const [query, setQuery] = useState('');
  const { state, ready } = useLearning();
  const results = courses.filter(
    (c) =>
      (level === 'all' || level === c.level) &&
      (language === 'all' || c.language === language) &&
      `${c.title} чеська`.toLowerCase().includes(query.toLowerCase()),
  );
  const completed = Object.values(state.completed).filter(Boolean).length;
  return (
    <div className="page library-page">
      <div className="eyebrow">
        <span className="small-line" />
        НАВЧАННЯ БЕЗ КОРДОНІВ
      </div>
      <div className="page-heading">
        <div>
          <h1>
            Ваше наступне слово <br />
            відкриває новий світ<span className="purple">.</span>
          </h1>
          <p className="lead">
            Вивчайте мови вдумливо, у власному темпі.
            <br className="desktop-break" /> Без підписок. Без поспіху. З розумінням.
          </p>
        </div>
        <div className="heading-stamp">
          <BookOpen size={20} />
          <span>
            Знання для всіх. <br />
            <strong>Назавжди безкоштовно.</strong>
          </span>
        </div>
      </div>
      <section className="featured-course" aria-label="Рекомендований курс">
        <div className="feature-copy">
          <span className="feature-label">
            <span className="czech-flag" />
            ЧЕСЬКА МОВА <span className="dot-separator">·</span> РІВЕНЬ A1
          </span>
          <h2>
            Велика подорож <br />
            починається з <em>Ahoj!</em>
          </h2>
          <p>
            Від першого привітання до впевненої розмови. <br />
            Знайомтеся з чеською крок за кроком.
          </p>
          <a
            className="button primary"
            href={state.lastLesson ? '/courses/czech-a1/lessons/seznameni' : '/courses/czech-a1'}
          >
            {state.lastLesson ? 'Продовжити навчання' : 'Відкрити курс'}
            <ArrowRight size={18} />
          </a>
          <div className="feature-meta">
            <span>
              <BookOpen size={14} />
              12 тем у програмі
            </span>
            <span>
              <Clock3 size={14} />
              20 хв на перший урок
            </span>
          </div>
        </div>
        <div className="feature-art">
          <div className="art-orbit" />
          <div className="floating-word">
            Ahoj! <span>Привіт!</span>
          </div>
          <div className="art-book">
            <div className="book-topline">
              OPENLINGO <span>ČEŠTINA</span>
            </div>
            <h3>
              Malé kroky. <br />
              Velký svět.
            </h3>
            <p>Маленькі кроки. Великий світ.</p>
            <Prague />
            <div className="book-bottom">
              <span>ЧЕСЬКА ДЛЯ ПОЧАТКІВЦІВ</span>
              <b>A1</b>
            </div>
          </div>
          <div className="art-spark spark-one">✱</div>
          <div className="art-spark spark-two">✦</div>
          <span className="art-caption">ВАША НОВА ІСТОРІЯ ПОЧИНАЄТЬСЯ ТУТ</span>
        </div>
      </section>
      {ready && state.lastLesson && (
        <a
          className="resume-strip"
          href={`/courses/czech-a1/lessons/seznameni#${state.lastSection}`}
        >
          <span className="resume-icon">
            <BookOpen size={20} />
          </span>
          <div>
            <strong>
              {completed ? 'Повторення — теж крок уперед' : 'Повернімося до вашого уроку'}
            </strong>
            <span>Знайомство та привітання · Чеська A1</span>
          </div>
          <span className="resume-action">
            Продовжити <ArrowRight size={17} />
          </span>
        </a>
      )}
      <section className="library-section" aria-labelledby="library-title">
        <div className="section-heading">
          <div>
            <h2 id="library-title">
              Бібліотека курсів <span className="count-badge">{courses.length}</span>
            </h2>
            <p>Оберіть мову. Знайдіть свій ритм.</p>
          </div>
          <label className="search-field">
            <Search size={17} />
            <input
              aria-label="Пошук курсів"
              placeholder="Знайти курс…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </label>
        </div>
        <div className="filter-bar">
          <div className="select-wrap">
            <span>Мова:</span>
            <select
              aria-label="Мова курсу"
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
            >
              <option value="all">Усі мови</option>
              <option value="cs">Чеська</option>
            </select>
            <ChevronDown size={14} />
          </div>
          <div className="filter-divider" />
          <div className="level-filter" aria-label="Рівень курсу">
            {['all', 'A1', 'A2', 'B1', 'B2', 'C1', 'C2'].map((l) => (
              <button
                key={l}
                className={level === l ? 'selected' : ''}
                aria-pressed={level === l}
                onClick={() => setLevel(l)}
              >
                {l === 'all' ? 'Усі рівні' : l}
              </button>
            ))}
          </div>
        </div>
        {results.length ? (
          <div className="course-grid">
            {results.map((course) => (
              <article className="course-card" key={course.id}>
                <a
                  className="course-cover"
                  href={`/courses/${course.slug}`}
                  aria-label={`Відкрити ${course.title}`}
                >
                  <span className="course-level">
                    A1 <span>Початковий</span>
                  </span>
                  <Prague />
                  <span className="cover-language">
                    Čeština<span>ЧЕСЬКА МОВА</span>
                  </span>
                  <span className="cover-arrow">
                    <ArrowRight size={20} />
                  </span>
                </a>
                <div className="course-card-body">
                  <div className="card-kicker">
                    <span className="czech-flag" />
                    Чеська{' '}
                    <span className="available">
                      <span className="green-dot" />
                      Доступний
                    </span>
                  </div>
                  <a href={`/courses/${course.slug}`}>
                    <h3>{course.title}</h3>
                  </a>
                  <p>
                    Знайомство з мовою через діалоги, <br />
                    зрозумілу граматику та практику.
                  </p>
                  <div className="course-card-meta">
                    <span>
                      <Layers3 size={14} />1 із 12 уроків готовий
                    </span>
                    <span>
                      <Headphones size={14} />З аудіо
                    </span>
                  </div>
                  {completed > 0 && (
                    <div className="course-progress">
                      <span style={{ width: '100%' }} />
                    </div>
                  )}
                  <div className="card-bottom">
                    <span>
                      <Check size={14} />
                      Безкоштовно назавжди
                    </span>
                    <a href={`/courses/${course.slug}`} aria-label="Перейти до курсу">
                      <ArrowRight size={19} />
                    </a>
                  </div>
                </div>
              </article>
            ))}
            <article className="coming-card">
              <div className="coming-icon">
                <GlobeArt />
              </div>
              <span className="tag muted-tag">ПОПЕРЕДУ БІЛЬШЕ</span>
              <h3>
                Нові мови. <br />
                Нові можливості.
              </h3>
              <p>
                Ми починаємо з чеської. <br />
                Бібліотека зростатиме разом <br />
                зі спільнотою.
              </p>
              <a href="/about">
                Дізнатися про проєкт <ArrowRight size={16} />
              </a>
            </article>
          </div>
        ) : (
          <div className="empty-state">
            <Search size={30} />
            <h3>Тут ще буде що вивчати</h3>
            <p>Зараз доступний курс чеської A1. Інші рівні — попереду.</p>
            <button
              className="button secondary"
              onClick={() => {
                setLevel('all');
                setLanguage('all');
                setQuery('');
              }}
            >
              Показати доступні курси
            </button>
          </div>
        )}
      </section>
      <section className="principles">
        <div>
          <span className="principle-icon">
            <BookOpen size={21} />
          </span>
          <h3>Розуміти, а не вгадувати</h3>
          <p>
            Послідовні уроки й пояснення, <br />
            які допомагають побачити систему.
          </p>
        </div>
        <div>
          <span className="principle-icon">
            <WifiOff size={21} />
          </span>
          <h3>Навчатися будь-де</h3>
          <p>
            Збережіть урок офлайн і беріть <br />
            своє навчання із собою.
          </p>
        </div>
        <div>
          <span className="principle-icon">
            <Sparkles size={21} />
          </span>
          <h3>Відкрито для кожного</h3>
          <p>
            Відкритий код, власні матеріали <br />
            та жодних платних обмежень.
          </p>
        </div>
      </section>
    </div>
  );
}
function GlobeArt() {
  return (
    <svg viewBox="0 0 80 80" fill="none" aria-hidden="true">
      <circle cx="40" cy="40" r="27" stroke="currentColor" strokeWidth="1.5" />
      <ellipse cx="40" cy="40" rx="13" ry="27" stroke="currentColor" strokeWidth="1.5" />
      <path
        d="M13 40h54M19 24q21 11 42 0M19 56q21-11 42 0"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <path d="m65 10 2 6 6 2-6 2-2 6-2-6-6-2 6-2Z" fill="currentColor" />
    </svg>
  );
}
