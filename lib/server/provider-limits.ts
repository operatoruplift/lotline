import 'server-only';
import { createClient } from '@supabase/supabase-js';
import { z } from 'zod';
import { projectRetired } from '@/lib/supabase/config';
import { ServiceError } from './common';

const slotSchema = z.object({ allowed: z.boolean(), wait_ms: z.number().int().min(0).max(12_600) });

type Provider = 'jupiter' | 'solana';
/** The database function's own spacing and backlog bound (20260911170809_shared_provider_limits.sql). */
const SPACING_MS: Record<Provider, number> = { jupiter: 2_100, solana: 150 };
const MAX_WAIT_MS = 12_600;
const nextStart: Record<Provider, number> = { jupiter: 0, solana: 0 };

/**
 * Stands in for the shared limiter while its project is gone: the same spacing,
 * kept by this server instance alone. Several busy instances can together pass a
 * provider's pace, and the provider then refuses. That is better than Live never
 * loading for anyone.
 */
async function reserveInstanceSlot(service: Provider): Promise<void> {
  const now = Date.now();
  const start = Math.max(nextStart[service], now);
  if (start - now > MAX_WAIT_MS) throw new ServiceError('unavailable', 'Live services are busy. Wait a moment, then refresh.');
  nextStart[service] = start + SPACING_MS[service];
  if (start > now) await new Promise(resolve => setTimeout(resolve, start - now));
}

/** Reserves upstream start times across Vercel instances; stores no user or wallet data. */
export async function reserveProviderSlot(service: Provider): Promise<void> {
  const key = process.env.SUPABASE_SECRET_KEY?.trim();
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const required = process.env.VERCEL === '1' || process.env.LOTLINE_SHARED_LIMITS === 'true';
  // A single local Node process already has bounded, spaced queues.
  if (!required && !key) return;
  // Only for the project known to be gone. A missing or wrong setting still refuses below.
  if (projectRetired()) return reserveInstanceSlot(service);
  if (!url || !key?.startsWith('sb_secret_')) throw new ServiceError('configuration-required', 'Live request coordination is not configured. Example mode is ready to use.');
  try {
    const endpoint = new URL(url);
    if (endpoint.protocol !== 'https:' || !endpoint.hostname.endsWith('.supabase.co') || endpoint.pathname !== '/' || endpoint.search || endpoint.hash || endpoint.username || endpoint.password) throw new Error();
    const client = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false } });
    const { data, error } = await client.rpc('lotline_reserve_provider_slot', { provider: service }).abortSignal(AbortSignal.timeout(5000));
    const result = slotSchema.safeParse(data);
    if (error || !result.success) throw new Error();
    if (!result.data.allowed) throw new ServiceError('unavailable', 'Live services are busy. Wait a moment, then refresh.');
    if (result.data.wait_ms) await new Promise(resolve => setTimeout(resolve, result.data.wait_ms));
  } catch (error) {
    if (error instanceof ServiceError) throw error;
    throw new ServiceError('unavailable', 'Live request coordination is temporarily unavailable. Please retry.');
  }
}
