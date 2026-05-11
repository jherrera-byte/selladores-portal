'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { es } from '@/lib/i18n/es';
import { postStaffComment } from './actions';

type Visibility = 'public' | 'internal';

export function NewCommentForm({ ticketId }: { ticketId: string }) {
  const router = useRouter();
  const [body, setBody] = useState('');
  // Default ON = visible to client. Toggle to "internal" hides from client.
  const [visibility, setVisibility] = useState<Visibility>('public');
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    startTransition(async () => {
      const res = await postStaffComment(ticketId, body, visibility === 'internal');
      if (res.ok) {
        setBody('');
        router.refresh();
      } else {
        setError(res.error);
      }
    });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <div className="space-y-2">
        <Label htmlFor="comment-body">{es.tickets.comments.add}</Label>
        <Textarea
          id="comment-body"
          rows={3}
          value={body}
          onChange={(e) => setBody(e.target.value)}
          placeholder={es.tickets.comments.placeholder}
          required
        />
      </div>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="space-y-2">
          <Label htmlFor="visibility">{es.tickets.comments.visibleToClient}</Label>
          <Select value={visibility} onValueChange={(v) => setVisibility(v as Visibility)}>
            <SelectTrigger id="visibility" className="min-w-[14rem]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="public">{es.tickets.comments.visibleToClient}</SelectItem>
              <SelectItem value="internal">{es.tickets.comments.internalOnly}</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <Button type="submit" disabled={pending || body.trim().length === 0}>
          {pending ? es.tickets.comments.posting : es.tickets.comments.post}
        </Button>
      </div>
      {error && <p className="text-sm text-destructive">{error}</p>}
    </form>
  );
}
