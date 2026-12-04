import { Mail, Phone } from 'lucide-react';
import { z } from 'zod';
import { Button } from '@/components/ui/button';

export function MessageContact({ contact }: { contact: string }) {
  const value = contact.trim();
  if (z.string().email().safeParse(value).success) {
    return <Button asChild variant="outline" size="sm"><a href={`mailto:${encodeURIComponent(value)}`}><Mail />Reply by email</a></Button>;
  }
  if (/^\+?[\d\s()-]{7,25}$/.test(value)) {
    return <Button asChild variant="outline" size="sm"><a href={`tel:${value.replace(/[^\d+]/g, '')}`}><Phone />Call customer</a></Button>;
  }
  return null;
}