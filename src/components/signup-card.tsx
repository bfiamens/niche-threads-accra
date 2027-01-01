import { useEffect, useState, type FormEvent } from 'react';
import { useLocation } from '@tanstack/react-router';
import { Check, X } from 'lucide-react';
import { z } from 'zod';
import { supabase } from '@/integrations/supabase/client';
import { useI18n } from '@/lib/i18n';
import { Button } from '@/components/ui/button';

const DISMISS_KEY = 'niche-signup-dismissed-at';
const JOINED_KEY = 'niche-newsletter-joined';

export function SignupCard() {
  const { locale } = useI18n();
  const pathname = useLocation({ select: location => location.pathname });
  const de = locale === 'de';
  const [visible, setVisible] = useState(false);
  const [state, setState] = useState<'idle' | 'busy' | 'done' | 'error'>('idle');

  useEffect(() => {
    if (pathname !== '/') {
      setVisible(false);
      return;
    }
    if (window.localStorage.getItem(JOINED_KEY)) return;
    const dismissed = Number(window.localStorage.getItem(DISMISS_KEY) ?? 0);
    if (Date.now() - dismissed < 7 * 24 * 60 * 60 * 1000) return;
    const timer = window.setTimeout(() => setVisible(true), 30000);
    return () => window.clearTimeout(timer);
  }, [pathname]);

  function dismiss() {
    window.localStorage.setItem(DISMISS_KEY, String(Date.now()));
    setVisible(false);
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const parsed = z.object({ email: z.string().trim().email().max(254), consent: z.literal(true) }).safeParse({ email: form.get('email'), consent: form.get('consent') === 'on' });
    if (!parsed.success) { setState('error'); return; }
    setState('busy');
    const { error } = await supabase.rpc('subscribe_newsletter', { _email: parsed.data.email, _locale: locale, _consent: true });
    if (error) { setState('error'); return; }
    window.localStorage.setItem(JOINED_KEY, '1');
    setState('done');
  }

  if (!visible) return null;
  return (
    <aside className="fixed bottom-5 right-4 z-30 w-[min(300px,calc(100vw-32px))] border border-border bg-popover/95 p-5 text-popover-foreground shadow-xl backdrop-blur print:hidden sm:bottom-6 sm:right-6" aria-label={de ? 'Newsletter-Anmeldung' : 'Newsletter signup'}>
      <button type="button" onClick={dismiss} className="absolute right-3 top-3 rounded-full p-1 text-muted-foreground hover:bg-secondary hover:text-foreground" aria-label={de ? 'Anmeldung schließen' : 'Dismiss signup'}><X className="size-4" /></button>
      <p className="eyebrow pr-6">A note from Niché</p>
      {state === 'done' ? <div role="status" className="pt-3"><Check className="size-5 text-accent" /><p className="mt-2 font-serif text-2xl">{de ? 'Du bist auf der Liste.' : 'You’re on the list.'}</p><Button variant="ghost" size="sm" onClick={dismiss} className="mt-2 px-0">{de ? 'Schließen' : 'Close'}</Button></div> : <>
        <p className="mt-2 pr-5 font-serif text-2xl leading-tight">{de ? 'Neue Stücke. Gute Funde. Keine Flut.' : 'Good finds, new pieces, occasional notes. Nothing noisy.'}</p>
        <form onSubmit={submit} className="mt-4 space-y-3">
          <input name="email" type="email" required maxLength={254} placeholder={de ? 'Deine E-Mail' : 'Your email'} aria-label={de ? 'Newsletter-E-Mail' : 'Newsletter email'} className="form-field h-10 rounded-md px-3 text-sm" />
          <label className="flex items-start gap-2 text-[11px] leading-relaxed text-muted-foreground"><input name="consent" type="checkbox" required className="mt-0.5 accent-[var(--accent)]" />{de ? 'Ich möchte Niché-E-Mails erhalten und kann mich jederzeit abmelden.' : 'I want Niché emails and can unsubscribe at any time.'}</label>
          {state === 'error' && <p role="alert" className="text-xs text-destructive">{de ? 'Bitte prüfe deine Angaben.' : 'Please check your details.'}</p>}
          <Button type="submit" size="sm" disabled={state === 'busy'} className="rounded-full">{state === 'busy' ? (de ? 'Einen Moment…' : 'One moment…') : (de ? 'Zur Liste' : 'Keep me posted')}</Button>
        </form>
      </>}
    </aside>
  );
}
