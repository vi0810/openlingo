'use client';
import { usePathname } from 'next/navigation';
import { useEffect, useState, type ReactNode } from 'react';
import {
  BookOpen,
  Library,
  NotebookPen,
  BookMarked,
  Settings2,
  ArrowUpRight,
  Menu,
  X,
  Globe2,
  Heart,
  WifiOff,
} from 'lucide-react';
import { LearningProvider, useLearning } from '@/lib/storage/provider';
const nav = [
  { href: '/', label: 'Бібліотека курсів', icon: Library },
  { href: '/vocabulary', label: 'Мій словник', icon: BookMarked },
  { href: '/notebook', label: 'Нотатки й закладки', icon: NotebookPen },
];
function Navigation({ close }: { close: () => void }) {
  const pathname = usePathname();
  return (
    <>
      <a href="/" className="brand" onClick={close}>
        <span className="brand-icon">
          <BookOpen size={23} />
        </span>
        openlingo<span className="brand-dot">.</span>
      </a>
      <p className="nav-caption">ВАШ ПРОСТІР НАВЧАННЯ</p>
      <nav aria-label="Головна навігація">
        {nav.map(({ href, label, icon: Icon }) => (
          <a
            key={href}
            href={href}
            onClick={close}
            className={`nav-item ${(href === '/' ? pathname === '/' || pathname.startsWith('/courses') : pathname === href) ? 'active' : ''}`}
            aria-current={pathname === href ? 'page' : undefined}
          >
            <Icon size={20} />
            {label}
          </a>
        ))}
      </nav>
      <div className="sidebar-bottom">
        <div className="open-note">
          <span className="mini-flower">✱</span>
          <h3>Мови відкривають світ.</h3>
          <p>Навчання має бути доступним кожному. Завжди.</p>
          <a href="/about">
            Про OpenLingo <ArrowUpRight size={15} />
          </a>
        </div>
        <a href="/settings" className={`nav-item ${pathname === '/settings' ? 'active' : ''}`}>
          <Settings2 size={19} />
          Налаштування
        </a>
        <div className="sidebar-foot">
          <span className="green-dot" />
          Безкоштовно та відкрито <Heart size={13} />
        </div>
      </div>
    </>
  );
}
function StorageStatus() {
  const { error } = useLearning();
  return error ? (
    <div role="alert" className="storage-warning">
      {error} <a href="/settings">Налаштування</a>
    </div>
  ) : null;
}
export function Shell({ children }: { children: ReactNode }) {
  const [menu, setMenu] = useState(false);
  const [offline, setOffline] = useState(false);
  useEffect(() => {
    const sync = () => setOffline(!navigator.onLine);
    sync();
    window.addEventListener('online', sync);
    window.addEventListener('offline', sync);
    if ('serviceWorker' in navigator && process.env.NODE_ENV === 'production')
      navigator.serviceWorker.register('/sw.js').catch(() => {});
    return () => {
      window.removeEventListener('online', sync);
      window.removeEventListener('offline', sync);
    };
  }, []);
  useEffect(() => {
    if (!menu) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenu(false);
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [menu]);
  return (
    <LearningProvider>
      <a href="#main" className="skip-link">
        До вмісту
      </a>
      <div className="app-shell">
        <aside className="sidebar">
          <Navigation close={() => setMenu(false)} />
        </aside>
        {menu && (
          <div className="mobile-nav">
            <button
              className="nav-overlay"
              aria-label="Закрити меню"
              onClick={() => setMenu(false)}
            />
            <aside className="sidebar mobile-sidebar">
              <button
                className="icon-button mobile-close"
                aria-label="Закрити меню"
                onClick={() => setMenu(false)}
              >
                <X />
              </button>
              <Navigation close={() => setMenu(false)} />
            </aside>
          </div>
        )}
        <div className="app-content">
          <header className="topbar">
            <div className="topbar-left">
              <button
                className="icon-button menu-button"
                onClick={() => setMenu(true)}
                aria-label="Відкрити меню"
                aria-expanded={menu}
              >
                <Menu size={22} />
              </button>
              <span>Трохи щодня. Більше можливостей.</span>
            </div>
            <div className="topbar-right">
              {offline && (
                <span className="offline-label">
                  <WifiOff size={14} />
                  Офлайн
                </span>
              )}
              <span className="interface-lang">
                <Globe2 size={16} />
                Українська
              </span>
              <span className="avatar" title="Локальний профіль">
                Ви
              </span>
            </div>
          </header>
          <StorageStatus />
          <main id="main">{children}</main>
          <footer className="page-footer">
            <span>© {new Date().getFullYear()} OpenLingo</span>
            <span>З любов’ю до мов. Відкрито для всіх.</span>
            <a href="/about">
              Open source <ArrowUpRight size={13} />
            </a>
          </footer>
        </div>
      </div>
    </LearningProvider>
  );
}
