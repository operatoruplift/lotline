/**
 * The first production project stopped on 11 November 2026 and its address no
 * longer resolves. While the setting still names it, Lotline runs without
 * accounts and says so, and the server never waits on it. Accounts, community
 * plans and the shared limits return once the setting names a working project
 * with the migrations applied and the site is redeployed. No code change is needed.
 */
const RETIRED_HOSTS: readonly string[] = ['uemunksopacicpbjubtg.supabase.co'];

/** True while the configured project is one that no longer exists. */
export function projectRetired(): boolean {
  try { return RETIRED_HOSTS.includes(new URL(process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() ?? '').hostname); }
  catch { return false; }
}

/** The configured project address, or undefined when there is none or it no longer exists. */
export function projectUrl(): string | undefined {
  return projectRetired() ? undefined : process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() || undefined;
}

/** Only public project credentials belong here. A secret key is rejected even if misnamed. */
export function supabaseConfig() {
  const url = projectUrl();
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim();
  if (!url || !key || !key.startsWith('sb_publishable_')) return null;
  try {
    const parsed = new URL(url);
    if (parsed.username || parsed.password || parsed.search || parsed.hash || parsed.pathname !== '/') return null;
    if (parsed.protocol !== 'https:' && !(parsed.protocol === 'http:' && ['localhost', '127.0.0.1'].includes(parsed.hostname))) return null;
    return { url: parsed.origin, key };
  } catch { return null; }
}

/** Enable only after signup and recovery email delivery has been verified. */
export function authEmailEnabled(): boolean {
  return process.env.NEXT_PUBLIC_AUTH_EMAIL_ENABLED === 'true';
}
