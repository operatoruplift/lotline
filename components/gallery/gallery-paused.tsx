import Link from 'next/link';
import { SiteFooter, SiteHeader } from '../site-shell';
import styles from './gallery.module.css';

/** What /plans and shared-plan links show while the project that held the plans is gone. */
export function GalleryPaused({ markets }: { markets: boolean }) {
  return <>
    <SiteHeader active="community" markets={markets} />
    <main id="main" className={`page-width ${styles.page}`}>
      <div className={styles.empty}>
        <h1>Community plans are switched off.</h1>
        <p>Shared plans can’t be opened, copied or reported right now, and accounts are off too. Your own plan stays on this device, and plan links people send you directly still work.</p>
        <Link className="button primary" href="/app">Open the planner</Link>
      </div>
    </main>
    <SiteFooter />
  </>;
}
