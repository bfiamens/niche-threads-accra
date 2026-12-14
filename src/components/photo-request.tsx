import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Camera, Check, ImagePlus } from 'lucide-react';
import { z } from 'zod';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { useI18n } from '@/lib/i18n';
import { supabase } from '@/integrations/supabase/client';

const requestSchema = z.object({
  name: z.string().trim().min(2).max(120),
  contact: z.string().trim().min(5).max(254),
  note: z.string().trim().max(2000),
});
const extensions = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' } as const;

export function PhotoRequest() {
  const { locale } = useI18n();
  const de = locale === 'de';
  const [open, setOpen] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState('');
  const [state, setState] = useState<'idle' | 'busy' | 'done' | 'error'>('idle');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!file) { setPreview(''); return; }
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  function chooseFile(next: File | undefined) {
    setState('idle');
    if (!next) { setFile(null); return; }
    if (!(next.type in extensions) || next.size > 5 * 1024 * 1024) {
      setFile(null);
      setState('error');
      return;
    }
    setFile(next);
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!file) { setState('error'); return; }
    const fields = Object.fromEntries(new FormData(event.currentTarget));
    const parsed = requestSchema.safeParse(fields);
    if (!parsed.success) { setState('error'); return; }
    setState('busy');
    try {
      const extension = extensions[file.type as keyof typeof extensions];
      const path = `incoming/${crypto.randomUUID()}.${extension}`;
      const upload = await supabase.storage.from('photo-requests').upload(path, file, { contentType: file.type, upsert: false });
      if (upload.error) throw upload.error;
      const id = crypto.randomUUID();
      const inserted = await supabase.from('photo_requests').insert({ id, ...parsed.data, photo_path: path });
      if (inserted.error) throw inserted.error;
      window.localStorage.setItem('niche-photo-request-sent', id);
      setState('done');
    } catch {
      setState('error');
    }
  }

  return (
    <Dialog open={open} onOpenChange={next => { setOpen(next); if (!next) { setFile(null); setState('idle'); } }}>
      <DialogTrigger asChild>
        <button type="button" className="header-action" aria-label={de ? 'Mit einem Foto suchen' : 'Find it with a photo'} title={de ? 'Mit Foto suchen' : 'Find it with a photo'}>
          <Camera className="size-[18px]" />
        </button>
      </DialogTrigger>
      <DialogContent className="max-w-md rounded-xl p-6">
        <DialogHeader>
          <p className="eyebrow">Niché · {de ? 'Fotoanfrage' : 'Photo request'}</p>
          <DialogTitle className="font-serif text-3xl font-normal">{de ? 'Zeig uns, was du suchst.' : 'Show us what you’re looking for.'}</DialogTitle>
          <DialogDescription className="leading-relaxed">{de ? 'Lade ein Foto hoch. Wir suchen persönlich nach einem ähnlichen Stück und antworten dir—keine automatische Bilderkennung.' : 'Upload a photo and we’ll personally look for a similar piece, then reply to you. This is a human request, not automatic image recognition.'}</DialogDescription>
        </DialogHeader>
        {state === 'done' ? (
          <div role="status" className="rounded-lg bg-secondary p-6 text-center">
            <Check className="mx-auto size-6 text-accent" />
            <p className="mt-3 font-medium">{de ? 'Deine Fotoanfrage ist angekommen.' : 'Your photo request is with us.'}</p>
            <p className="mt-2 text-sm text-muted-foreground">{de ? 'Wir melden uns über deinen angegebenen Kontakt.' : 'We’ll reply using the contact you provided.'}</p>
            <Button variant="outline" className="mt-5" onClick={() => setOpen(false)}>{de ? 'Schließen' : 'Close'}</Button>
          </div>
        ) : (
          <form onSubmit={submit} className="space-y-3">
            <input ref={inputRef} type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={event => chooseFile(event.target.files?.[0])} />
            <button type="button" onClick={() => inputRef.current?.click()} className="relative flex aspect-[16/8] w-full items-center justify-center overflow-hidden rounded-lg border border-dashed border-border bg-secondary text-sm text-muted-foreground transition-colors hover:border-accent hover:text-foreground">
              {preview ? <img src={preview} alt={de ? 'Ausgewähltes Foto' : 'Selected photo'} className="h-full w-full object-contain" /> : <span className="flex flex-col items-center gap-2"><ImagePlus className="size-6" />{de ? 'Foto auswählen · maximal 5 MB' : 'Choose a photo · up to 5 MB'}</span>}
            </button>
            <input name="name" required minLength={2} maxLength={120} className="form-field" placeholder={de ? 'Dein Name' : 'Your name'} aria-label={de ? 'Dein Name' : 'Your name'} />
            <input name="contact" required minLength={5} maxLength={254} className="form-field" placeholder={de ? 'E-Mail oder Telefonnummer' : 'Email or phone number'} aria-label={de ? 'E-Mail oder Telefonnummer' : 'Email or phone number'} />
            <textarea name="note" maxLength={2000} rows={3} className="form-field h-auto resize-none py-3" placeholder={de ? 'Farbe, Größe oder was dir an dem Stück gefällt (optional)' : 'Colour, size or what you like about it (optional)'} aria-label={de ? 'Anmerkung' : 'Note'} />
            {state === 'error' && <p role="alert" className="text-sm text-destructive">{de ? 'Bitte prüfe Foto und Angaben. Erlaubt sind JPG, PNG oder WebP bis 5 MB.' : 'Check your photo and details. Use a JPG, PNG or WebP up to 5 MB.'}</p>}
            <Button type="submit" disabled={state === 'busy' || !file} className="w-full rounded-full">{state === 'busy' ? (de ? 'Wird gesendet…' : 'Sending…') : (de ? 'Fotoanfrage senden' : 'Send photo request')}</Button>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
