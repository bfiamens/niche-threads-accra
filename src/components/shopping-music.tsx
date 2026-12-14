import { useEffect, useRef, useState } from 'react';
import { Music2, Pause, Play, Sparkles, Volume2, X } from 'lucide-react';
import { useI18n } from '@/lib/i18n';
import { STYLE_KEYS, type StyleKey } from '@/lib/styling';
import { MUSIC_TASTE_EVENT, readRecommendedStyle } from '@/lib/music-preference';
import { cn } from '@/lib/utils';
import classicTrack from '@/assets/niche-classic.mp3.asset.json';
import streetwearTrack from '@/assets/niche-streetwear.mp3.asset.json';
import athleticTrack from '@/assets/niche-athletic.mp3.asset.json';
import eveningTrack from '@/assets/niche-evening.mp3.asset.json';

const tracks: Record<StyleKey, string> = { classic: classicTrack.url, streetwear: streetwearTrack.url, athletic: athleticTrack.url, evening: eveningTrack.url };
const labels: Record<StyleKey, string> = { classic: 'Classic', streetwear: 'Streetwear', athletic: 'Athletic', evening: 'Evening' };

export function ShoppingMusic() {
  const { locale } = useI18n();
  const de = locale === 'de';
  const audioRef = useRef<HTMLAudioElement>(null);
  const [style, setStyle] = useState<StyleKey>('classic');
  const [mode, setMode] = useState<'auto' | 'manual'>('auto');
  const [playing, setPlaying] = useState(false);
  const [open, setOpen] = useState(false);
  const [volume, setVolume] = useState(0.28);
  const [error, setError] = useState(false);

  useEffect(() => {
    const savedMode = window.localStorage.getItem('niche-music-mode');
    const savedStyle = window.localStorage.getItem('niche-music-style');
    const nextMode = savedMode === 'manual' ? 'manual' : 'auto';
    setMode(nextMode);
    setStyle(nextMode === 'manual' && STYLE_KEYS.includes(savedStyle as StyleKey) ? savedStyle as StyleKey : readRecommendedStyle());
    const update = () => { if (nextMode === 'auto') setStyle(readRecommendedStyle()); };
    window.addEventListener(MUSIC_TASTE_EVENT, update);
    return () => window.removeEventListener(MUSIC_TASTE_EVENT, update);
  }, []);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.volume = volume;
    if (playing) void audio.play().catch(() => setError(true));
  }, [style, volume, playing]);

  function selectStyle(next: StyleKey) {
    setMode('manual');
    setStyle(next);
    setError(false);
    window.localStorage.setItem('niche-music-mode', 'manual');
    window.localStorage.setItem('niche-music-style', next);
  }

  function selectAuto() {
    setMode('auto');
    setStyle(readRecommendedStyle());
    setError(false);
    window.localStorage.setItem('niche-music-mode', 'auto');
  }

  async function toggle() {
    const audio = audioRef.current;
    if (!audio) return;
    setError(false);
    if (playing) audio.pause();
    else {
      audio.volume = volume;
      try { await audio.play(); } catch { setError(true); }
    }
  }

  return (
    <div className="fixed bottom-4 right-4 z-30 print:hidden">
      <audio ref={audioRef} src={tracks[style]} loop preload="none" onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} onError={() => { setPlaying(false); setError(true); }} />
      {open && <div className="mb-2 w-[min(320px,calc(100vw-32px))] rounded-xl border border-border bg-popover p-4 text-popover-foreground shadow-xl">
        <div className="flex items-start justify-between gap-3">
          <div><p className="eyebrow">Niché radio</p><p className="mt-1 font-serif text-xl">{de ? 'Dein Stil. Dein Sound.' : 'Your style. Your sound.'}</p></div>
          <button type="button" onClick={() => setOpen(false)} className="rounded-full p-1 text-muted-foreground hover:bg-secondary hover:text-foreground" aria-label={de ? 'Musikoptionen schließen' : 'Close music options'}><X className="size-4" /></button>
        </div>
        <button type="button" onClick={selectAuto} aria-pressed={mode === 'auto'} className={cn('mt-4 flex w-full items-center gap-3 rounded-lg border p-3 text-left transition-colors', mode === 'auto' ? 'border-accent bg-secondary' : 'border-border hover:bg-secondary')}>
          <Sparkles className="size-4 shrink-0 text-accent" /><span><span className="block text-xs font-medium">{de ? 'Für dich' : 'For you'} · {labels[style]}</span><span className="mt-0.5 block text-[10px] leading-relaxed text-muted-foreground">{de ? 'Basierend auf Stücken, die du auf diesem Gerät ansiehst, speicherst und bestellst.' : 'Based on pieces you view, save and order on this device.'}</span></span>
        </button>
        <div className="mt-2 grid grid-cols-2 gap-1.5">
          {STYLE_KEYS.map(key => <button key={key} type="button" onClick={() => selectStyle(key)} aria-pressed={mode === 'manual' && style === key} className={cn('rounded-full border px-3 py-2 text-xs transition-colors', mode === 'manual' && style === key ? 'border-primary bg-primary text-primary-foreground' : 'border-border hover:bg-secondary')}>{labels[key]}</button>)}
        </div>
        <label className="mt-4 flex items-center gap-3 text-xs text-muted-foreground"><Volume2 className="size-4" /><span className="sr-only">{de ? 'Lautstärke' : 'Volume'}</span><input type="range" min="0" max="0.7" step="0.01" value={volume} onChange={event => setVolume(Number(event.target.value))} className="min-w-0 flex-1 accent-[var(--accent)]" /></label>
        <p className="mt-3 text-[11px] leading-relaxed text-muted-foreground">{de ? 'Originalmusik für Niché. Startet nur, wenn du auf Abspielen tippst. Deine Auswahl bleibt auf diesem Gerät.' : 'Original music for Niché. It starts only when you tap play. Your listening profile stays on this device.'}</p>
      </div>}
      <div className="flex items-center overflow-hidden rounded-full border border-primary/15 bg-primary text-primary-foreground shadow-lg">
        <button type="button" onClick={toggle} className="flex h-11 items-center gap-2 pl-4 pr-3 text-xs font-medium" aria-label={playing ? (de ? 'Musik pausieren' : 'Pause shopping music') : (de ? 'Shop-Musik abspielen' : 'Play shopping music')}>
          {playing ? <Pause className="size-4" /> : <Play className="size-4" />}<span className="hidden sm:inline">{playing ? (mode === 'auto' ? `${de ? 'Für dich' : 'For you'} · ${labels[style]}` : labels[style]) : 'Niché radio'}</span>
        </button>
        <button type="button" onClick={() => setOpen(value => !value)} aria-expanded={open} className="flex h-11 items-center border-l border-primary-foreground/20 px-3" aria-label={de ? 'Musikstil wählen' : 'Choose music style'}><Music2 className={cn('size-4', playing && 'animate-pulse')} /></button>
      </div>
      {error && <p role="alert" className="mt-2 max-w-56 rounded-md bg-popover p-2 text-right text-[11px] text-destructive shadow-md">{de ? 'Die Musik konnte nicht geladen werden.' : 'The music could not be loaded.'}</p>}
    </div>
  );
}
