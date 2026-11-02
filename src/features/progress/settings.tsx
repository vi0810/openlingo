'use client';
import { useEffect, useRef, useState } from 'react';
import { Download, FileJson, HardDrive, Loader2, Smartphone, Trash2, Upload } from 'lucide-react';
import { useLearning } from '@/lib/storage/provider';
import { parseBackup } from '@/lib/storage/schema';
import { offlineRequest } from '@/lib/offline';
type InstallPrompt = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: string }>;
};
export function Settings() {
  const { state, ready, replace } = useLearning();
  const file = useRef<HTMLInputElement>(null);
  const [message, setMessage] = useState('');
  const [pending, setPending] = useState(false);
  const [install, setInstall] = useState<InstallPrompt | null>(null);
  const [offline, setOffline] = useState(false);
  const [backup, setBackup] = useState<ReturnType<typeof parseBackup> | null>(null);
  useEffect(() => {
    const handler = (e: Event) => {
      e.preventDefault();
      setInstall(e as InstallPrompt);
    };
    window.addEventListener('beforeinstallprompt', handler);
    offlineRequest('STATUS')
      .then((r) => setOffline(!!r.saved))
      .catch(() => {});
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);
  function exportData() {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `openlingo-progress-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    setMessage('Резервну копію підготовлено. Збережіть завантажений JSON-файл.');
  }
  async function readFile(f?: File) {
    if (!f) return;
    setBackup(null);
    try {
      if (f.size > 2_000_000) throw new Error('Файл перевищує 2 МБ.');
      setBackup(parseBackup(await f.text()));
      setMessage(
        'Файл перевірено. Імпорт замінить поточні навчальні дані. За потреби спочатку експортуйте їх.',
      );
    } catch {
      setMessage(
        'Не вдалося прочитати резервну копію. Потрібен JSON-експорт OpenLingo версії 1 розміром до 2 МБ.',
      );
    }
    if (file.current) file.current.value = '';
  }
  async function applyBackup() {
    if (!backup) return;
    setPending(true);
    try {
      await replace(backup);
      setBackup(null);
      setMessage('Дані успішно відновлено. Можна продовжувати навчання.');
    } catch {
      setMessage('Не вдалося зберегти імпорт. Перевірте доступність сховища браузера.');
    } finally {
      setPending(false);
    }
  }
  async function cache(type: 'DOWNLOAD' | 'REMOVE') {
    setPending(true);
    setMessage('');
    try {
      const result = await offlineRequest(type);
      setOffline(!!result.saved);
      setMessage(
        type === 'DOWNLOAD'
          ? 'Урок і аудіо збережено. Тепер можна навчатися без інтернету.'
          : 'Офлайн-копію видалено. Особистий прогрес і нотатки залишилися.',
      );
    } catch (e) {
      setMessage((e as Error).message);
    } finally {
      setPending(false);
    }
  }
  return (
    <div className="page">
      <div className="simple-heading">
        <span className="eyebrow">ПРОСТІР, ЯКИЙ НАЛЕЖИТЬ ВАМ</span>
        <h1>
          Налаштування<span className="purple">.</span>
        </h1>
        <p>Ваш прогрес зберігається у цьому браузері. Обліковий запис не потрібен.</p>
      </div>
      {message && (
        <div className="status-message" role="status">
          {message}
        </div>
      )}
      {backup && (
        <div className="panel" style={{ marginBottom: 24 }}>
          <h3>Відновити резервну копію?</h3>
          <p>
            {Object.values(backup.completed).filter(Boolean).length} завершених уроків ·{' '}
            {Object.keys(backup.words).length} слів · {Object.keys(backup.notes).length} нотаток
          </p>
          <div className="settings-actions">
            <button className="button primary" disabled={pending} onClick={applyBackup}>
              Замінити дані
            </button>
            <button
              className="button secondary"
              onClick={() => {
                setBackup(null);
                setMessage('Імпорт скасовано.');
              }}
            >
              Скасувати
            </button>
          </div>
        </div>
      )}
      <div className="settings-grid">
        <section className="settings-panel">
          <FileJson size={27} />
          <h2>Резервна копія</h2>
          <p>
            Збережіть прогрес, відповіді, словник і нотатки у файл. Імпортуйте його на іншому
            пристрої або після очищення браузера.
          </p>
          <div className="settings-actions">
            <button className="button primary" disabled={!ready} onClick={exportData}>
              <Download size={16} />
              Експортувати
            </button>
            <button
              className="button secondary"
              disabled={!ready || pending}
              onClick={() => file.current?.click()}
            >
              <Upload size={16} />
              Імпортувати
            </button>
            <input
              ref={file}
              type="file"
              accept="application/json,.json"
              className="sr-only"
              aria-label="Імпорт резервної копії"
              onChange={(e) => readFile(e.target.files?.[0])}
            />
          </div>
        </section>
        <section className="settings-panel">
          <HardDrive size={27} />
          <h2>Навчання офлайн</h2>
          <p>
            {offline
              ? 'Перший урок доступний без мережі. Офлайн-копія містить навчальні сторінки, вправи та аудіо.'
              : 'Завантажте перший урок, аудіо та навчальний простір для роботи без інтернету.'}{' '}
            Браузер може видалити кеш за нестачі місця.
          </p>
          <div className="settings-actions">
            <button className="button primary" disabled={pending} onClick={() => cache('DOWNLOAD')}>
              {pending ? <Loader2 className="spin" size={16} /> : <Download size={16} />}{' '}
              {offline ? 'Оновити копію' : 'Завантажити'}
            </button>
            {offline && (
              <button
                className="button secondary"
                disabled={pending}
                onClick={() => cache('REMOVE')}
              >
                <Trash2 size={15} />
                Прибрати копію
              </button>
            )}
          </div>
        </section>
        <section className="settings-panel">
          <Smartphone size={27} />
          <h2>Завжди під рукою</h2>
          <p>
            Встановіть OpenLingo як застосунок. У Chrome скористайтеся пунктом «Встановити
            застосунок», у Safari на iPhone — «Поділитися → На початковий екран».
          </p>
          {install ? (
            <button
              className="button secondary"
              onClick={async () => {
                await install.prompt();
                const result = await install.userChoice;
                setInstall(null);
                setMessage(
                  result.outcome === 'accepted'
                    ? 'OpenLingo встановлено.'
                    : 'Встановлення скасовано. Ви можете продовжити в браузері.',
                );
              }}
            >
              <Download size={16} />
              Встановити OpenLingo
            </button>
          ) : (
            <span className="tag">ВСТАНОВЛЕННЯ ЧЕРЕЗ МЕНЮ БРАУЗЕРА</span>
          )}
        </section>
        <section className="settings-panel">
          <FileJson size={27} />
          <h2>Приватність за замовчуванням</h2>
          <p>
            Навчальні дані залишаються на вашому пристрої. Ми не додаємо аналітичних трекерів,
            реклами чи прихованих запитів до AI-сервісів.
          </p>
          <p>
            Очищення даних сайту видалить прогрес. Для перенесення між пристроями використовуйте
            резервну копію.
          </p>
        </section>
      </div>
    </div>
  );
}
