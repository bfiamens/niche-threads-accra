import { ChevronDown, Copy, ExternalLink, Mail, Phone } from 'lucide-react';
import { z } from 'zod';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';

export function MessageContact({ contact }: { contact: string }) {
  const value = contact.trim();
  if (z.string().email().safeParse(value).success) {
    const gmailUrl = `https://mail.google.com/mail/?${new URLSearchParams({ view: 'cm', fs: '1', to: value }).toString()}`;
    async function copyEmail() {
      try {
        await navigator.clipboard.writeText(value);
        toast.success('Email address copied');
      } catch {
        toast.error('Could not copy. Select and copy the email address shown in the message.');
      }
    }
    return <DropdownMenu>
      <DropdownMenuTrigger asChild><Button variant="outline" size="sm"><Mail />Reply by email<ChevronDown /></Button></DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem asChild><a href={gmailUrl} target="_blank" rel="noopener noreferrer"><ExternalLink />Open Gmail</a></DropdownMenuItem>
        <DropdownMenuItem asChild><a href={`mailto:${value}`}><Mail />Open email app</a></DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem onSelect={() => { void copyEmail(); }}><Copy />Copy email address</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>;
  }
  if (/^\+?[\d\s()-]{7,25}$/.test(value)) {
    return <Button asChild variant="outline" size="sm"><a href={`tel:${value.replace(/[^\d+]/g, '')}`}><Phone />Call customer</a></Button>;
  }
  return null;
}