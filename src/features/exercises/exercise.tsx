'use client';
import { useState } from 'react';
import { Check, RotateCcw, X } from 'lucide-react';
import type { Exercise } from '@/lib/content/schema';
import { useLearning } from '@/lib/storage/provider';
import { checkAnswer } from './check';
export function ExerciseCard({ exercise, index }: { exercise: Exercise; index: number }) {
  const { state, ready, update } = useLearning();
  const previous = state.answers[exercise.id];
  const [draft, setDraft] = useState<string | Record<string, string> | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const answer = draft ?? previous?.answer ?? (exercise.type === 'match' ? {} : '');
  const result = submitted
    ? checkAnswer(exercise, answer)
    : draft === null && previous
      ? previous.correct
      : null;
  const valid =
    typeof answer === 'string'
      ? !!answer.trim()
      : exercise.type === 'match' && exercise.pairs.every((p) => answer[p.cs]);
  function edit(value: typeof answer) {
    setDraft(value);
    setSubmitted(false);
  }
  function submit() {
    if (!valid || !ready) return;
    setSubmitted(true);
    update((s) => ({
      ...s,
      answers: { ...s.answers, [exercise.id]: { answer, correct: checkAnswer(exercise, answer) } },
    }));
  }
  return (
    <div className={`exercise-card ${result === true ? 'is-correct' : ''}`}>
      <div className="exercise-label">
        ВПРАВА {index + 1}
        <span>
          {exercise.type === 'choice'
            ? 'Оберіть відповідь'
            : exercise.type === 'fill'
              ? 'Заповніть пропуск'
              : 'Знайдіть відповідності'}
        </span>
      </div>
      <h3>{exercise.prompt}</h3>
      {exercise.type === 'choice' && (
        <div className="choice-list" role="radiogroup" aria-label={exercise.prompt}>
          {exercise.options.map((option) => (
            <label className={`choice ${answer === option ? 'checked' : ''}`} key={option}>
              <input
                type="radio"
                name={exercise.id}
                value={option}
                checked={answer === option}
                onChange={() => edit(option)}
                disabled={!ready}
              />
              <span lang="cs">{option}</span>
            </label>
          ))}
        </div>
      )}
      {exercise.type === 'fill' && (
        <label className="fill-label">
          <span>Ваша відповідь чеською</span>
          <input
            lang="cs"
            className="text-input"
            autoComplete="off"
            spellCheck={false}
            placeholder="Введіть пропущене слово…"
            value={typeof answer === 'string' ? answer : ''}
            onChange={(e) => edit(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') submit();
            }}
            disabled={!ready}
          />
        </label>
      )}
      {exercise.type === 'match' && (
        <div className="match-list">
          {exercise.pairs.map((pair) => (
            <label className="match-row" key={pair.cs}>
              <span lang="cs">{pair.cs}</span>
              <select
                aria-label={`Переклад: ${pair.cs}`}
                value={typeof answer === 'object' ? (answer[pair.cs] ?? '') : ''}
                onChange={(e) =>
                  edit({ ...(typeof answer === 'object' ? answer : {}), [pair.cs]: e.target.value })
                }
                disabled={!ready}
              >
                <option value="">Оберіть переклад</option>
                {[...exercise.pairs].reverse().map((p) => (
                  <option key={p.uk} value={p.uk}>
                    {p.uk}
                  </option>
                ))}
              </select>
            </label>
          ))}
        </div>
      )}
      <div className="exercise-actions">
        <button
          className="button primary small-button"
          disabled={!valid || !ready}
          onClick={submit}
        >
          Перевірити
          <Check size={16} />
        </button>
        {result !== null && (
          <button
            className="text-button"
            onClick={() => {
              setDraft(exercise.type === 'match' ? {} : '');
              setSubmitted(false);
              update((s) => {
                const answers = { ...s.answers };
                delete answers[exercise.id];
                return { ...s, answers };
              });
            }}
          >
            <RotateCcw size={14} />
            Спробувати знову
          </button>
        )}
      </div>
      {result !== null && (
        <div role="status" className={`answer-feedback ${result ? 'correct' : 'incorrect'}`}>
          {result ? <Check size={20} /> : <X size={20} />}
          <div>
            <strong>{result ? 'Саме так!' : 'Ще одна спроба — і все вийде.'}</strong>
            <p>{exercise.explanation}</p>
          </div>
        </div>
      )}
    </div>
  );
}
