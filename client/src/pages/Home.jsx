import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import { ArrowRight, MapPin, ShieldCheck, Truck, KeyRound, ChevronDown } from 'lucide-react';
import { Button, Badge } from '../components/common/UI';
import { CONDITION_LABELS, FALLBACK_ITEM_IMAGE, formatCurrency } from '../utils/constants';

const TAGLINE_WORDS = [
  'Share', 'more', 'with', 'trusted', 'neighbors.',
  'Own', 'less', 'idle', 'clutter.',
  'Connect', 'better', 'across', 'your', 'campus.'
];

const FAQS = [
  {
    q: 'Do I need separate accounts to borrow and lend?',
    a: 'No. One ShareSphere account lets you list items you own and request items from other members, with your bookings and incoming requests organized in one dashboard.'
  },
  {
    q: 'How are double bookings prevented?',
    a: 'Every request checks existing confirmed reservations on the item, and the server re-checks date overlaps before an owner can accept a request.'
  },
  {
    q: 'How do pickup and return handovers work?',
    a: 'Once a request is accepted, a 6-digit handover code is issued. At pickup and again at return, the code and item condition notes are verified before status advances.'
  },
  {
    q: 'Can someone deliver an item if we cannot meet in person?',
    a: 'Yes. Borrowers can choose self pickup or request a campus delivery partner. Verified partners claim the task and confirm pickup and dropoff with handover codes.'
  }
];

function TaglineReveal() {
  const sectionRef = useRef(null);
  const [revealedCount, setRevealedCount] = useState(0);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      setRevealedCount(TAGLINE_WORDS.length);
      return;
    }

    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setRevealedCount(TAGLINE_WORDS.length);
      return;
    }

    let timers = [];
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          TAGLINE_WORDS.forEach((_, idx) => {
            const t = setTimeout(() => {
              setRevealedCount((prev) => Math.max(prev, idx + 1));
            }, idx * 70);
            timers.push(t);
          });
          observer.disconnect();
        }
      },
      { threshold: 0.35 }
    );

    observer.observe(el);
    return () => {
      observer.disconnect();
      timers.forEach(clearTimeout);
    };
  }, []);

  return (
    <section ref={sectionRef} className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12 text-center">
      <p className="text-3xl sm:text-4xl font-semibold tracking-tight leading-snug">
        {TAGLINE_WORDS.map((word, index) => (
          <span
            key={`${word}-${index}`}
            className="inline-block mr-2 ui-transition"
            style={{
              opacity: index < revealedCount ? 1 : 0.28,
              color: 'var(--color-fg)',
              transitionDuration: '360ms'
            }}
          >
            {word}
          </span>
        ))}
      </p>
    </section>
  );
}

export default function Home() {
  const [featuredItems, setFeaturedItems] = useState([]);
  const [openFaq, setOpenFaq] = useState(0);

  useEffect(() => {
    let active = true;
    api
      .get('/items')
      .then((res) => {
        if (active) setFeaturedItems((res.data.items || []).slice(0, 3));
      })
      .catch(() => {
        // Keep home functional even when backend is offline
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="w-full space-y-20 pb-20 min-w-0">
      {/* Hero Section */}
      <section className="bg-[var(--color-surface)] border-b border-[var(--color-border)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 space-y-6">
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-[var(--color-fg)] leading-[1.08] max-w-[680px]">
              Borrow what you need,
              <br />
              lend what sits idle.
            </h1>
            <p className="text-base sm:text-lg text-[var(--color-fg-muted)] max-w-[600px] leading-relaxed">
              Access drills, cameras, textbooks, and outdoor gear from verified campus peers and neighbors. Pick up in person or request local delivery with verified handover codes.
            </p>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-1">
              <Link to="/catalog">
                <Button size="lg" className="w-full sm:w-auto">
                  Browse available items
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Button>
              </Link>
              <Link to="/how-it-works">
                <Button variant="secondary" size="lg" className="w-full sm:w-auto">
                  See how handovers work
                </Button>
              </Link>
            </div>

            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-2 text-xs font-medium text-[var(--color-fg-muted)]">
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-[var(--color-secondary)]" aria-hidden="true" />
                Overlap protected dates
              </span>
              <span className="inline-flex items-center gap-1.5">
                <KeyRound className="w-4 h-4 text-[var(--color-primary)]" aria-hidden="true" />
                6 digit handover OTPs
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Truck className="w-4 h-4 text-[var(--color-accent)]" aria-hidden="true" />
                Self pickup or delivery
              </span>
            </div>
          </div>

          {/* Live Featured Preview */}
          <div className="lg:col-span-5">
            <div className="bg-[var(--color-bg)] border border-[var(--color-border)] rounded-2xl p-4 sm:p-5 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-[var(--color-fg-muted)]">
                  Available Nearby Today
                </span>
                <Link
                  to="/catalog"
                  className="text-xs font-semibold text-[var(--color-primary)] hover:underline"
                >
                  View catalog
                </Link>
              </div>

              {featuredItems.length === 0 ? (
                <div className="p-6 text-center bg-[var(--color-surface)] rounded-xl border border-[var(--color-border)] text-sm text-[var(--color-fg-muted)]">
                  Start the server to preview live community listings, or explore the catalog.
                </div>
              ) : (
                <div className="space-y-3">
                  {featuredItems.map((item) => (
                    <Link
                      key={item.id}
                      to={`/items/${item.id}`}
                      className="flex items-center gap-3.5 p-2.5 bg-[var(--color-surface)] rounded-xl border border-[var(--color-border)] card-interactive ui-transition"
                    >
                      <img
                        src={item.images?.[0]?.url || FALLBACK_ITEM_IMAGE}
                        alt={item.title}
                        onError={(e) => {
                          e.currentTarget.src = FALLBACK_ITEM_IMAGE;
                        }}
                        className="w-16 h-16 rounded-lg object-cover bg-[var(--color-surface-muted)] flex-shrink-0"
                      />
                      <div className="min-w-0 flex-1">
                        <h2 className="text-sm font-semibold text-[var(--color-fg)] truncate">
                          {item.title}
                        </h2>
                        <div className="flex items-center gap-2 mt-1 text-xs text-[var(--color-fg-muted)]">
                          <span className="inline-flex items-center gap-1 truncate">
                            <MapPin className="w-3 h-3 flex-shrink-0" aria-hidden="true" />
                            {item.address}
                          </span>
                        </div>
                      </div>
                      <div className="text-right flex-shrink-0">
                        {item.isFree ? (
                          <Badge tone="teal">FREE</Badge>
                        ) : (
                          <span className="text-sm font-bold text-[var(--color-fg)] font-mono-data">
                            {formatCurrency(item.dailyRate)}/d
                          </span>
                        )}
                        <div className="text-[11px] text-[var(--color-fg-subtle)] mt-1">
                          {CONDITION_LABELS[item.condition] || item.condition}
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="max-w-2xl">
          <h2 className="text-2xl sm:text-3xl font-bold text-[var(--color-fg)]">
            A clear path from request to safe return
          </h2>
          <p className="text-sm sm:text-base text-[var(--color-fg-muted)] mt-2">
            Every booking records dates, fees, and handover verification in one place so lenders and borrowers always stay aligned.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-[var(--color-surface)] p-6 rounded-2xl border border-[var(--color-border)] space-y-2">
            <span className="text-xs font-semibold text-[var(--color-primary)] font-mono-data">Step 01</span>
            <h3 className="text-lg font-bold text-[var(--color-fg)]">Reserve open dates</h3>
            <p className="text-sm text-[var(--color-fg-muted)]">
              Check blocked calendar windows, pick your start and return dates, and choose self pickup or delivery.
            </p>
          </div>
          <div className="bg-[var(--color-surface)] p-6 rounded-2xl border border-[var(--color-border)] space-y-2">
            <span className="text-xs font-semibold text-[var(--color-secondary)] font-mono-data">Step 02</span>
            <h3 className="text-lg font-bold text-[var(--color-fg)]">Confirm handover with OTP</h3>
            <p className="text-sm text-[var(--color-fg-muted)]">
              When the owner accepts, a 6 digit handover code unlocks pickup confirmation and records starting condition.
            </p>
          </div>
          <div className="bg-[var(--color-surface)] p-6 rounded-2xl border border-[var(--color-border)] space-y-2">
            <span className="text-xs font-semibold text-[var(--color-accent)] font-mono-data">Step 03</span>
            <h3 className="text-lg font-bold text-[var(--color-fg)]">Return and rate peers</h3>
            <p className="text-sm text-[var(--color-fg-muted)]">
              Schedule return via meetup or partner pickup, verify the return code, and leave transparent feedback.
            </p>
          </div>
        </div>
      </section>

      {/* Tagline Reveal Section */}
      <TaglineReveal />

      {/* FAQ Section */}
      <section className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <h2 className="text-2xl font-bold text-[var(--color-fg)] text-center">Common questions</h2>
        <div className="space-y-3">
          {FAQS.map((item, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div
                key={item.q}
                className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-2xl overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                  aria-expanded={isOpen}
                  className="w-full flex items-center justify-between gap-4 px-5 py-4 text-left text-sm sm:text-base font-semibold text-[var(--color-fg)] hover:bg-[var(--color-surface-muted)]/60 ui-transition"
                >
                  <span>{item.q}</span>
                  <ChevronDown
                    className={`w-4 h-4 flex-shrink-0 text-[var(--color-fg-muted)] ui-transition ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                    aria-hidden="true"
                  />
                </button>
                {isOpen && (
                  <div className="px-5 pb-4 text-sm text-[var(--color-fg-muted)] leading-relaxed">
                    {item.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Final CTA */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-[var(--color-primary)] text-white rounded-2xl p-8 sm:p-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-xl">
            <h2 className="text-2xl sm:text-3xl font-bold">Ready to borrow or share an item?</h2>
            <p className="text-sm sm:text-base text-white/85">
              Browse active listings in seconds or sign in with one account to manage both your loans and requests.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link to="/catalog">
              <Button className="bg-white text-[var(--color-primary)] hover:bg-slate-100">
                Browse available items
              </Button>
            </Link>
            <Link to="/register">
              <Button
                variant="secondary"
                className="bg-transparent border-white/40 text-white hover:bg-white/10"
              >
                Create account
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
