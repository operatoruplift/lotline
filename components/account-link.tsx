'use client';

import Link from 'next/link';
import { useSyncExternalStore } from 'react';
import { hasSessionCookie } from '@/lib/client/session-cookie';
import { supabaseConfig } from '@/lib/supabase/config';

/** Re-read when the tab regains focus or is restored, which is when a sign-in or sign-out elsewhere shows up. */
function subscribe(onChange: () => void) {
  window.addEventListener('focus', onChange);
  window.addEventListener('pageshow', onChange);
  document.addEventListener('visibilitychange', onChange);
  return () => {
    window.removeEventListener('focus', onChange);
    window.removeEventListener('pageshow', onChange);
    document.removeEventListener('visibilitychange', onChange);
  };
}
const readCookie = () => hasSessionCookie(document.cookie);
const serverSnapshot = () => false;

/**
 * The header's link to /sign-in: "Account" once this browser holds a session
 * cookie, "Sign in" otherwise. Read on the client so static pages stay static;
 * the account page itself still checks the session with Auth. While accounts
 * are off nobody can sign in, so it says "Account" and leads to that answer.
 */
export function AccountLink({ className, current = false }: { className: string; current?: boolean }) {
  const signedIn = useSyncExternalStore(subscribe, readCookie, serverSnapshot);
  return <Link href="/sign-in" className={className} aria-current={current ? 'page' : undefined}>{signedIn || !supabaseConfig() ? 'Account' : 'Sign in'}</Link>;
}
