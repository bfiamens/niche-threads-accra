import { useQuery } from '@tanstack/react-query';
import { Camera } from 'lucide-react';
import type { Database } from '@/integrations/supabase/types';
import { supabase } from '@/integrations/supabase/client';
import { MessageContact } from '@/components/owner/MessageContact';
import { Button } from '@/components/ui/button';

type PhotoRequest = Database['public']['Tables']['photo_requests']['Row'];

export function PhotoRequestCard({ request, onToggle }: { request: PhotoRequest; onToggle: () => void }) {
  const photo = useQuery({
    queryKey: ['owner-photo-request', request.id],
    queryFn: async () => {
      const { data, error } = await supabase.storage.from('photo-requests').createSignedUrl(request.photo_path, 240);
      if (error) throw error;
      return data.signedUrl;
    },
    staleTime: 3 * 60 * 1000,
    retry: false,
  });

  return (
    <article className="grid gap-5 border-b border-border py-6 last:border-0 sm:grid-cols-[140px_minmax(0,1fr)]">
      <div className="aspect-square overflow-hidden rounded-lg bg-secondary">
        {photo.data ? <a href={photo.data} target="_blank" rel="noopener noreferrer" aria-label={`Open photo from ${request.name}`}><img src={photo.data} alt={`Request from ${request.name}`} className="h-full w-full object-cover transition-transform hover:scale-105" /></a> : <div className="flex h-full items-center justify-center text-muted-foreground"><Camera className="size-6" /></div>}
      </div>
      <div className="min-w-0">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div><p className="break-words font-medium">{request.name}</p><p className="mt-1 break-words text-sm text-muted-foreground">{request.contact}</p><p className="mt-1 text-xs text-muted-foreground">{request.handled ? 'Handled' : 'New'} · {new Date(request.created_at).toLocaleDateString('en-GH')}</p></div>
          <div className="flex flex-wrap gap-2"><MessageContact contact={request.contact} /><Button variant="outline" onClick={onToggle}>{request.handled ? 'Reopen' : 'Mark handled'}</Button></div>
        </div>
        {request.note && <p className="mt-4 whitespace-pre-line break-words text-sm leading-relaxed text-muted-foreground">{request.note}</p>}
        {photo.isError && <p role="alert" className="mt-3 text-xs text-destructive">The private photo could not be opened. Try refreshing the page.</p>}
      </div>
    </article>
  );
}
