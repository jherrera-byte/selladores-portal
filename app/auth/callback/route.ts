import { NextResponse, type NextRequest } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export async function GET(request: NextRequest) {
  const url = new URL(request.url);
  const code = url.searchParams.get('code');
  const next = url.searchParams.get('next') ?? '/completar-invitacion';

  if (!code) {
    return NextResponse.redirect(new URL('/login?error=invite_expired', url.origin));
  }

  const supabase = createClient();
  const { error } = await supabase.auth.exchangeCodeForSession(code);
  if (error) {
    return NextResponse.redirect(new URL('/login?error=invite_expired', url.origin));
  }

  return NextResponse.redirect(new URL(next, url.origin));
}
