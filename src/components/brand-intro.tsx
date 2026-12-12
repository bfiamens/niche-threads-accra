import { useEffect, useState } from 'react';

export function BrandIntro() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (window.sessionStorage.getItem('niche-intro-seen')) return;
    setVisible(true);
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const timer = window.setTimeout(close, reduced ? 150 : 1250);
    return () => window.clearTimeout(timer);
  }, []);

  function close() {
    window.sessionStorage.setItem('niche-intro-seen', '1');
    setVisible(false);
  }

  if (!visible) return null;
  return (
    <button type="button" onClick={close} className="brand-intro fixed inset-0 z-[70] flex cursor-pointer items-center justify-center bg-primary text-primary-foreground" aria-label="Enter Niché">
      <span className="text-center">
        <span className="brand-intro-mark mx-auto mb-5 block size-3 rounded-full bg-accent" />
        <span className="brand-intro-word block font-serif text-7xl italic tracking-[-0.05em] md:text-9xl">Niché</span>
        <span className="mt-5 block text-[10px] uppercase tracking-[0.32em] text-primary-foreground/70">Kumasi · Ghana</span>
      </span>
    </button>
  );
}
