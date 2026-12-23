import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { connection } from 'next/server';
import { AppTabBar } from '@/components/app-tab-bar';
import { Gallery } from '@/components/gallery/gallery';
import { GalleryPaused } from '@/components/gallery/gallery-paused';
import { marketsEnabled } from '@/lib/server/features';
import { galleryEnabled, galleryPaused } from '@/lib/server/gallery';

export const metadata: Metadata = {
  title: 'Community plans',
  description: 'Splits Lotline members chose to share, ranked by how often others copied them. Names and weights only; never budgets, balances or wallets.',
  alternates: { canonical: '/plans' },
};

export default async function PlansPage() {
  await connection();
  const markets = marketsEnabled();
  if (galleryPaused()) return <><GalleryPaused markets={markets} />{markets && <AppTabBar />}</>;
  if (!galleryEnabled()) notFound();
  return <><Gallery markets={markets} />{markets && <AppTabBar active="community" gallery />}</>;
}
