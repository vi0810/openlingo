'use client';
import { useRef, useState } from 'react';
import { Pause, Play, Volume2, RotateCcw } from 'lucide-react';
import type { LessonContent } from '@/lib/content/schema';
function time(s: number) {
  return `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
}
export function AudioPlayer({ audio }: { audio: LessonContent['audio'] }) {
  const ref = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const [position, setPosition] = useState(0);
  const [duration, setDuration] = useState(0);
  const [speed, setSpeed] = useState('1');
  const [error, setError] = useState('');
  async function toggle() {
    const el = ref.current;
    if (!el) return;
    if (playing) el.pause();
    else
      try {
        await el.play();
        setError('');
      } catch {
        setError('Не вдалося відтворити аудіо. Перевірте підключення або завантажте урок офлайн.');
      }
  }
  return (
    <div className="audio-block">
      <audio
        ref={ref}
        src={audio.src}
        preload="metadata"
        onLoadedMetadata={(e) => setDuration(e.currentTarget.duration)}
        onTimeUpdate={(e) => setPosition(e.currentTarget.currentTime)}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onEnded={() => setPlaying(false)}
        onError={() => setError('Аудіофайл недоступний. Текст діалогу наведений нижче.')}
      />
      <div className="audio-player">
        <button
          className="play-button"
          onClick={toggle}
          aria-label={playing ? 'Призупинити аудіо' : 'Відтворити аудіо'}
        >
          {playing ? <Pause size={20} /> : <Play size={20} />}
        </button>
        <div className="audio-main">
          <strong>{audio.title}</strong>
          <div className="audio-timeline">
            <span>{time(position)}</span>
            <input
              aria-label="Позиція аудіо"
              type="range"
              min="0"
              max={duration || 1}
              step="0.1"
              value={position}
              onChange={(e) => {
                const value = Number(e.target.value);
                if (ref.current) ref.current.currentTime = value;
                setPosition(value);
              }}
            />
            <span>{time(duration)}</span>
          </div>
        </div>
        <button
          className="icon-button audio-rewind"
          aria-label="Назад на 10 секунд"
          onClick={() => {
            if (ref.current) ref.current.currentTime = Math.max(0, ref.current.currentTime - 10);
          }}
        >
          <RotateCcw size={18} />
        </button>
        <label className="speed-control">
          <span className="sr-only">Швидкість аудіо</span>
          <select
            value={speed}
            onChange={(e) => {
              setSpeed(e.target.value);
              if (ref.current) ref.current.playbackRate = Number(e.target.value);
            }}
          >
            {['0.75', '1', '1.25', '1.5'].map((s) => (
              <option key={s} value={s}>
                {s}×
              </option>
            ))}
          </select>
        </label>
        <Volume2 className="audio-volume" size={19} />
      </div>
      <p className="audio-credit">{audio.credit}</p>
      {error && (
        <p className="error-text" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
