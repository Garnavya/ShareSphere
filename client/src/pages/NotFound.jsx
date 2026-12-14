import React from 'react';
import { Link } from 'react-router-dom';
import { Compass } from 'lucide-react';
import { Button } from '../components/common/UI';

export default function NotFound() {
  return (
    <div className="max-w-lg mx-auto px-4 py-20 text-center">
      <div className="bg-[var(--color-surface)] p-8 rounded-2xl border border-[var(--color-border)] space-y-4">
        <div className="w-12 h-12 rounded-2xl bg-[var(--color-primary-soft)] text-[var(--color-primary)] flex items-center justify-center mx-auto">
          <Compass className="w-6 h-6" aria-hidden="true" />
        </div>
        <p className="text-xs font-semibold uppercase tracking-wider text-[var(--color-fg-subtle)] font-mono-data">
          404 · Page Not Found
        </p>
        <h1 className="text-2xl font-bold text-[var(--color-fg)]">We couldn&apos;t find that page</h1>
        <p className="text-sm text-[var(--color-fg-muted)]">
          The link may have moved or the listing is no longer available. Browse active campus items or return home.
        </p>
        <div className="flex flex-col sm:flex-row justify-center gap-3 pt-2">
          <Link to="/catalog">
            <Button>Browse Items</Button>
          </Link>
          <Link to="/">
            <Button variant="secondary">Go Home</Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
