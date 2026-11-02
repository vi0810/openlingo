'use client';
import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { openDB } from 'idb';
import { initialState, stateSchema, type LearningState } from './schema';
const Context = createContext<{
  state: LearningState;
  ready: boolean;
  error: string;
  saved: boolean;
  update: (fn: (s: LearningState) => LearningState) => void;
  replace: (s: LearningState) => Promise<void>;
} | null>(null);
async function database() {
  return openDB('openlingo', 1, {
    upgrade(db) {
      db.createObjectStore('learning');
    },
  });
}
export function LearningProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState(initialState);
  const ref = useRef(initialState);
  const [ready, setReady] = useState(false);
  const [saved, setSaved] = useState(true);
  const [error, setError] = useState('');
  const queue = useRef(Promise.resolve());
  useEffect(() => {
    let alive = true;
    database()
      .then(async (db) => {
        const raw = await db.get('learning', 'state');
        const next = raw ? stateSchema.parse(raw) : initialState;
        if (alive) {
          ref.current = next;
          setState(next);
          setReady(true);
        }
      })
      .catch(() => {
        if (alive) {
          setError(
            'Сховище недоступне. Зміни залишаються лише до закриття сторінки. Експортуйте резервну копію.',
          );
          setReady(true);
        }
      });
    return () => {
      alive = false;
    };
  }, []);
  function persist(next: LearningState) {
    ref.current = next;
    setState(next);
    setSaved(false);
    const task = queue.current
      .catch(() => {})
      .then(async () => {
        const db = await database();
        await db.put('learning', next, 'state');
      });
    queue.current = task;
    task
      .then(() => {
        if (ref.current === next) setSaved(true);
        setError('');
      })
      .catch(() =>
        setError('Не вдалося зберегти зміни на пристрої. Зробіть експорт у налаштуваннях.'),
      );
    return task;
  }
  return (
    <Context.Provider
      value={{
        state,
        ready,
        saved,
        error,
        update: (fn) => {
          if (ready) void persist(fn(ref.current)).catch(() => {});
        },
        replace: persist,
      }}
    >
      {children}
    </Context.Provider>
  );
}
export function useLearning() {
  const c = useContext(Context);
  if (!c) throw new Error('LearningProvider missing');
  return c;
}
