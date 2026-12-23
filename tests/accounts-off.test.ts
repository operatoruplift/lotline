import { createElement, type ReactElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AccountLink } from '@/components/account-link';
import { AuthForm, type AuthMode } from '@/components/auth-form';
import { CloudPlans } from '@/components/cloud-plans';
import { ContributionSchedule } from '@/components/contribution-schedule';
import { DEFAULT_BASKET } from '@/lib/demo/example';
import { executionConfig, publicExecutionConfig } from '@/lib/server/execution/config';
import { galleryEnabled, galleryPaused } from '@/lib/server/gallery';
import { adminSupabase } from '@/lib/supabase/admin';
import { projectRetired, projectUrl, supabaseConfig } from '@/lib/supabase/config';

vi.mock('next/navigation', () => ({ useRouter: () => ({ push: vi.fn(), refresh: vi.fn() }), usePathname: () => '/', notFound: () => { throw new Error('not found'); } }));

// The page reads its flags per request; here there is no request to wait for.
vi.mock('next/server', async original => ({ ...await original<typeof import('next/server')>(), connection: async () => undefined }));

const RETIRED = 'https://uemunksopacicpbjubtg.supabase.co';
const WORKING = 'https://project.supabase.co';
const use = (url: string) => vi.stubEnv('NEXT_PUBLIC_SUPABASE_URL', url);
const render = (element: ReactElement) => renderToStaticMarkup(element);

beforeEach(() => {
  use(RETIRED);
  vi.stubEnv('NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY', 'sb_publishable_test');
  vi.stubEnv('SUPABASE_SECRET_KEY', 'sb_secret_test_fixture_only');
  vi.stubEnv('LOTLINE_GALLERY_ENABLED', 'true');
});
afterEach(() => { vi.unstubAllEnvs(); vi.unstubAllGlobals(); vi.resetModules(); });

describe('while the settings name the project that stopped', () => {
  it.each([RETIRED, `${RETIRED}/`, ` ${RETIRED} `])('treats %j as no project at all', url => {
    use(url);
    expect(projectRetired()).toBe(true);
    expect(projectUrl()).toBeUndefined();
    expect(supabaseConfig()).toBeNull();
    expect(adminSupabase()).toBeNull();
  });

  it.each([WORKING, 'https://auth-fixture.invalid', `${RETIRED}.example.com`, 'https://example.com/uemunksopacicpbjubtg.supabase.co', '', 'not a url'])('leaves every other setting as it was: %j', url => {
    use(url);
    expect(projectRetired()).toBe(false);
    expect(projectUrl()).toBe(url || undefined);
  });

  it.each(['sign-in', 'sign-up', 'reset-password', 'update-password'] as AuthMode[])('says accounts are off instead of offering the %s form', mode => {
    const html = render(createElement(AuthForm, { mode, walletSignIn: true, confirmationError: true }));
    expect(html).toContain('Accounts are switched off.');
    expect(html).toContain('Nobody can sign in or create an account right now.');
    expect(html).toContain('href="/app"');
    expect(html).not.toContain('<form');
    expect(html).not.toMatch(/Sign in to Lotline|Create an account|Already have an account|link expired|Checking your reset link/);
  });

  it('does not invite anyone to save to an account, and asks no server about a session', () => {
    const fetcher = vi.fn(); vi.stubGlobal('fetch', fetcher);
    const panel = render(createElement(CloudPlans, { basket: DEFAULT_BASKET, onLoad: vi.fn() }));
    expect(panel).toContain('Accounts are switched off right now');
    expect(panel).not.toMatch(/Sign in to save plans|Checking your account|open it on any device/);
    const reminders = render(createElement(ContributionSchedule, { basket: DEFAULT_BASKET, mode: 'live' }));
    expect(reminders).toContain('Save review reminder');
    expect(reminders).not.toMatch(/Sync account|Load account reminders/);
    expect(render(createElement(AccountLink, { className: 'x' }))).toContain('>Account<');
    expect(fetcher).not.toHaveBeenCalled();
  });

  it('keeps purchases off, with nowhere to record them', () => {
    expect(executionConfig().enabled).toBe(false);
    expect(publicExecutionConfig().reconciliationAvailable).toBe(false);
  });

  it('hides community links but answers the pages themselves', async () => {
    expect(galleryEnabled()).toBe(false);
    expect(galleryPaused()).toBe(true);
    const { default: Plans } = await import('@/app/plans/page');
    const html = render(await Plans());
    expect(html).toContain('Community plans are switched off.');
    expect(html).not.toContain('Retry');
    vi.stubEnv('LOTLINE_GALLERY_ENABLED', '');
    expect(galleryPaused()).toBe(false);
  });

  it('says so in the privacy policy and the terms', async () => {
    vi.resetModules();
    const [{ default: Privacy }, { default: Terms }] = await Promise.all([import('@/app/privacy/page'), import('@/app/terms/page')]);
    const privacy = render(createElement(Privacy));
    expect(privacy).toContain('stopped on 11 November 2026');
    expect(privacy).toContain('This can’t run while accounts are switched off,');
    expect(privacy).not.toContain('you can delete your account at any time');
    expect(render(createElement(Terms))).toContain('Accounts and community plans are switched off right now');
  });
});

describe('once the settings name a working project', () => {
  beforeEach(() => use(WORKING));

  it('brings accounts, reminders sync and community plans back with no code change', () => {
    expect(supabaseConfig()).toEqual({ url: WORKING, key: 'sb_publishable_test' });
    expect(galleryEnabled()).toBe(true);
    expect(galleryPaused()).toBe(false);
    expect(render(createElement(AuthForm, { mode: 'sign-in' }))).toContain('<form');
    expect(render(createElement(AccountLink, { className: 'x' }))).toContain('>Sign in<');
    expect(render(createElement(ContributionSchedule, { basket: DEFAULT_BASKET, mode: 'live' }))).toContain('Sync account');
  });

  it('drops the notices from the privacy policy and the terms', async () => {
    vi.resetModules();
    const [{ default: Privacy }, { default: Terms }] = await Promise.all([import('@/app/privacy/page'), import('@/app/terms/page')]);
    expect(render(createElement(Privacy)) + render(createElement(Terms))).not.toContain('switched off right now');
  });
});
