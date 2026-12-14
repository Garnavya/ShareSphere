import React, { useState, useEffect, useCallback } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import api from '../services/api';
import { Search, Tag, MapPin, Star, SlidersHorizontal, X, AlertCircle, PackageSearch } from 'lucide-react';
import { Button, Badge, EmptyState, SkeletonCard } from '../components/common/UI';
import {
  ITEM_CATEGORIES,
  ITEM_CONDITIONS,
  CONDITION_LABELS,
  FALLBACK_ITEM_IMAGE,
  formatCurrency
} from '../utils/constants';

export default function Catalog() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [searchInput, setSearchInput] = useState(searchParams.get('search') || '');
  const selectedCategory = searchParams.get('category') || '';
  const priceMode = searchParams.get('isFree') || '';
  const condition = searchParams.get('condition') || '';
  const sort = searchParams.get('sort') || 'newest';
  const [debouncedSearch, setDebouncedSearch] = useState(searchInput);

  // Debounce search query and sync to URL
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchInput);
      setSearchParams((prev) => {
        const next = new URLSearchParams(prev);
        if (searchInput.trim()) {
          next.set('search', searchInput.trim());
        } else {
          next.delete('search');
        }
        return next;
      }, { replace: true });
    }, 280);
    return () => clearTimeout(timer);
  }, [searchInput, setSearchParams]);

  const updateParam = (key, value) => {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      if (value) {
        next.set(key, value);
      } else {
        next.delete(key);
      }
      return next;
    }, { replace: true });
  };

  const clearFilters = () => {
    setSearchInput('');
    setDebouncedSearch('');
    setSearchParams({}, { replace: true });
  };

  const fetchItems = useCallback(async (signal) => {
    setLoading(true);
    setError('');
    try {
      const params = {};
      if (selectedCategory) params.category = selectedCategory;
      if (debouncedSearch.trim()) params.search = debouncedSearch.trim();
      if (priceMode) params.isFree = priceMode;
      if (condition) params.condition = condition;
      if (sort) params.sort = sort;

      const res = await api.get('/items', { params, signal });
      setItems(res.data.items || []);
    } catch (err) {
      if (err.name === 'CanceledError' || err.code === 'ERR_CANCELED') return;
      setError(err.response?.data?.message || 'Unable to load items right now. Please check the server connection.');
    } finally {
      setLoading(false);
    }
  }, [selectedCategory, debouncedSearch, priceMode, condition, sort]);

  useEffect(() => {
    const controller = new AbortController();
    fetchItems(controller.signal);
    return () => controller.abort();
  }, [fetchItems]);

  const hasActiveFilters = Boolean(
    selectedCategory || searchInput || priceMode || condition || sort !== 'newest'
  );

  return (
    <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6 min-w-0">
      {/* Header & Search */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[var(--color-fg)]">
            Explore Available Items
          </h1>
          <p className="text-sm text-[var(--color-fg-muted)] mt-1">
            Browse tools, electronics, textbooks, and gear shared nearby. Click any listing to view dates and request to borrow.
          </p>
        </div>

        <div className="relative w-full md:w-80">
          <label htmlFor="catalog-search" className="sr-only">
            Search items by title, description, or campus area
          </label>
          <Search
            className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--color-fg-subtle)]"
            aria-hidden="true"
          />
          <input
            id="catalog-search"
            type="search"
            placeholder="Search drills, cameras, books..."
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 text-sm bg-[var(--color-surface)] border border-[var(--color-border)] rounded-xl focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)] ui-transition"
          />
        </div>
      </div>

      {/* Category Pills */}
      <div className="w-full max-w-full flex items-center gap-2 overflow-x-auto pb-1" role="group" aria-label="Filter by category">
        {['All', ...ITEM_CATEGORIES].map((cat) => {
          const active = (cat === 'All' && !selectedCategory) || selectedCategory === cat;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => updateParam('category', cat === 'All' ? '' : cat)}
              aria-pressed={active}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap ui-transition ui-press ${
                active
                  ? 'bg-[var(--color-primary)] text-white'
                  : 'bg-[var(--color-surface)] text-[var(--color-fg-muted)] border border-[var(--color-border)] hover:bg-[var(--color-surface-muted)]'
              }`}
            >
              {cat}
            </button>
          );
        })}
      </div>

      {/* Secondary Filter Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-[var(--color-surface)] p-3.5 rounded-2xl border border-[var(--color-border)]">
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--color-fg-muted)] mr-1">
            <SlidersHorizontal className="w-3.5 h-3.5" aria-hidden="true" />
            Filters:
          </span>

          <select
            aria-label="Filter by price mode"
            value={priceMode}
            onChange={(e) => updateParam('isFree', e.target.value)}
            className="px-3 py-1.5 text-xs font-semibold bg-[var(--color-bg)] border border-[var(--color-border)] rounded-lg text-[var(--color-fg)]"
          >
            <option value="">All pricing</option>
            <option value="true">Free only</option>
            <option value="false">Paid rentals</option>
          </select>

          <select
            aria-label="Filter by condition"
            value={condition}
            onChange={(e) => updateParam('condition', e.target.value)}
            className="px-3 py-1.5 text-xs font-semibold bg-[var(--color-bg)] border border-[var(--color-border)] rounded-lg text-[var(--color-fg)]"
          >
            <option value="">Any condition</option>
            {ITEM_CONDITIONS.map((c) => (
              <option key={c.value} value={c.value}>
                {c.label}
              </option>
            ))}
          </select>

          <select
            aria-label="Sort items"
            value={sort}
            onChange={(e) => updateParam('sort', e.target.value)}
            className="px-3 py-1.5 text-xs font-semibold bg-[var(--color-bg)] border border-[var(--color-border)] rounded-lg text-[var(--color-fg)]"
          >
            <option value="newest">Newest first</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
            <option value="rating">Highest rated owners</option>
          </select>
        </div>

        <div className="flex items-center gap-3">
          {!loading && !error && (
            <span className="text-xs font-medium text-[var(--color-fg-muted)] font-mono-data">
              {items.length} {items.length === 1 ? 'item' : 'items'}
            </span>
          )}
          {hasActiveFilters && (
            <button
              type="button"
              onClick={clearFilters}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--color-primary)] hover:underline"
            >
              <X className="w-3.5 h-3.5" aria-hidden="true" />
              Clear filters
            </button>
          )}
        </div>
      </div>

      {/* Results Area */}
      {error ? (
        <div
          role="alert"
          className="p-6 bg-[var(--color-danger-soft)] border border-red-200 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-4"
        >
          <div className="flex items-start gap-3 text-[var(--color-danger)]">
            <AlertCircle className="w-5 h-5 mt-0.5 flex-shrink-0" aria-hidden="true" />
            <div>
              <h2 className="text-sm font-bold">Could not load catalog</h2>
              <p className="text-xs mt-0.5">{error}</p>
            </div>
          </div>
          <Button variant="secondary" size="sm" onClick={() => fetchItems()}>
            Retry
          </Button>
        </div>
      ) : loading ? (
        <div aria-busy="true" aria-label="Loading items" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {Array.from({ length: 4 }).map((_, idx) => (
            <SkeletonCard key={idx} />
          ))}
        </div>
      ) : items.length === 0 ? (
        <EmptyState
          icon={PackageSearch}
          title="No matching items found"
          description="Try widening your search terms or clearing active category and condition filters."
          action={
            hasActiveFilters ? (
              <Button variant="secondary" onClick={clearFilters}>
                Reset all filters
              </Button>
            ) : (
              <Link to="/create-listing">
                <Button>List the first item</Button>
              </Link>
            )
          }
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {items.map((item) => (
            <Link
              key={item.id}
              to={`/items/${item.id}`}
              className="group bg-[var(--color-surface)] rounded-2xl border border-[var(--color-border)] overflow-hidden card-interactive ui-transition flex flex-col focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary)]"
            >
              <div className="h-48 bg-[var(--color-surface-muted)] relative overflow-hidden">
                <img
                  src={item.images?.[0]?.url || FALLBACK_ITEM_IMAGE}
                  alt={item.title}
                  loading="lazy"
                  onError={(e) => {
                    e.currentTarget.src = FALLBACK_ITEM_IMAGE;
                  }}
                  className="w-full h-full object-cover ui-transition group-hover:scale-[1.03]"
                />
                <div className="absolute top-3 left-3 flex items-center gap-1.5">
                  {item.isFree ? (
                    <Badge tone="teal" className="bg-emerald-700 text-white border-transparent">
                      FREE
                    </Badge>
                  ) : (
                    <Badge tone="blue" className="bg-[var(--color-primary)] text-white border-transparent font-mono-data">
                      {formatCurrency(item.dailyRate)}/day
                    </Badge>
                  )}
                </div>
                <div className="absolute top-3 right-3">
                  <Badge tone="slate" className="bg-white/95 backdrop-blur-sm">
                    {CONDITION_LABELS[item.condition] || item.condition}
                  </Badge>
                </div>
              </div>

              <div className="p-4 space-y-2.5 flex-1 flex flex-col">
                <div className="flex items-center gap-1.5 text-xs font-medium text-[var(--color-fg-subtle)]">
                  <Tag className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{item.category}</span>
                </div>

                <h2 className="font-bold text-[var(--color-fg)] text-sm line-clamp-1 group-hover:text-[var(--color-primary)] ui-transition">
                  {item.title}
                </h2>

                <p className="text-xs text-[var(--color-fg-muted)] line-clamp-2 flex-1">
                  {item.description || 'Community shared item ready for local pickup or delivery.'}
                </p>

                <div className="pt-3 flex items-center justify-between border-t border-[var(--color-surface-muted)] text-xs text-[var(--color-fg-muted)]">
                  <span className="flex items-center gap-1 min-w-0">
                    <MapPin className="w-3.5 h-3.5 text-[var(--color-fg-subtle)] flex-shrink-0" aria-hidden="true" />
                    <span className="truncate">{item.address}</span>
                  </span>
                  <span className="flex items-center gap-1 font-semibold text-amber-700 flex-shrink-0 font-mono-data">
                    <Star className="w-3.5 h-3.5 fill-amber-400 stroke-amber-500" aria-hidden="true" />
                    {Number(item.owner?.rating || 5).toFixed(1)}
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
