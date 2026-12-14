import React, { useState, useEffect, useContext, useMemo } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import api from '../services/api';
import { AuthContext } from '../context/AuthContext';
import { useAlert } from '../context/AlertContext';
import {
  ArrowLeft,
  Calendar,
  MapPin,
  ShieldCheck,
  Star,
  Truck,
  UserCheck,
  Flag,
  AlertCircle,
  Info
} from 'lucide-react';
import { Button, Badge, Input, Modal, Select } from '../components/common/UI';
import {
  CONDITION_LABELS,
  FALLBACK_ITEM_IMAGE,
  formatCurrency,
  formatShortDate
} from '../utils/constants';

const REPORT_REASONS = [
  'Item not as described',
  'Suspicious listing',
  'Prohibited or unsafe item',
  'Harassment or unsafe behaviour',
  'Other'
];

export default function ItemDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useContext(AuthContext);
  const alert = useAlert();

  const [item, setItem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeImageIdx, setActiveImageIdx] = useState(0);

  // Booking form state
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [fulfillmentType, setFulfillmentType] = useState('SELF_PICKUP');
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');

  // Report modal state
  const [reportOpen, setReportOpen] = useState(false);
  const [reportReason, setReportReason] = useState(REPORT_REASONS[0]);
  const [reportDesc, setReportDesc] = useState('');
  const [reporting, setReporting] = useState(false);

  useEffect(() => {
    if (user?.address && !deliveryAddress) {
      setDeliveryAddress(user.address);
    }
  }, [user, deliveryAddress]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    api
      .get(`/items/${id}`)
      .then((res) => {
        if (active) setItem(res.data.item);
      })
      .catch((err) => {
        if (active) setError(err.response?.data?.message || 'Unable to load listing details.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id]);

  const todayMin = useMemo(() => {
    const now = new Date();
    return now.toISOString().split('T')[0];
  }, []);

  const dateComputation = useMemo(() => {
    if (!startDate || !endDate || !item) return null;
    const start = new Date(`${startDate}T10:00:00.000Z`);
    const end = new Date(`${endDate}T10:00:00.000Z`);
    if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime()) || start >= end) {
      return { invalid: true, message: 'Return date must be at least 1 day after pickup date.' };
    }

    const overlap = (item.bookings || []).find((b) => {
      const bStart = new Date(b.startDate);
      const bEnd = new Date(b.endDate);
      return bStart < end && bEnd > start;
    });

    const days = Math.max(1, Math.ceil((end - start) / (1000 * 60 * 60 * 24)));
    const dailyRate = item.isFree ? 0 : Number(item.dailyRate || 0);
    const deliveryFee = fulfillmentType === 'DELIVERY' ? 40 : 0;
    const rentalSubtotal = days * dailyRate;

    return {
      invalid: false,
      overlap: Boolean(overlap),
      days,
      rentalSubtotal,
      deliveryFee,
      total: rentalSubtotal + deliveryFee,
      startIso: start.toISOString(),
      endIso: end.toISOString()
    };
  }, [startDate, endDate, item, fulfillmentType]);

  const handleBookingSubmit = async (e) => {
    e.preventDefault();
    setFormError('');

    if (!isAuthenticated) {
      navigate('/login', { state: { from: `/items/${id}` } });
      return;
    }

    if (!dateComputation || dateComputation.invalid) {
      setFormError(dateComputation?.message || 'Please choose valid start and end dates.');
      return;
    }

    if (dateComputation.overlap) {
      setFormError('Selected dates overlap with an existing confirmed reservation.');
      return;
    }

    if (fulfillmentType === 'DELIVERY' && !deliveryAddress.trim()) {
      setFormError('Please enter your delivery address.');
      return;
    }

    setSubmitting(true);
    try {
      await api.post('/bookings', {
        itemId: item.id,
        startDate: dateComputation.startIso,
        endDate: dateComputation.endIso,
        fulfillmentType,
        deliveryAddress: fulfillmentType === 'DELIVERY' ? deliveryAddress.trim() : undefined,
        notes: notes.trim()
      });
      alert.success('Borrow request submitted! Track approval in your Dashboard.');
      navigate('/dashboard?tab=borrowings');
    } catch (err) {
      setFormError(err.response?.data?.message || 'Could not submit borrow request.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleReportSubmit = async (e) => {
    e.preventDefault();
    if (!reportDesc.trim()) return;
    setReporting(true);
    try {
      await api.post('/reports', {
        itemId: item.id,
        reportedUserId: item.ownerId,
        reason: reportReason,
        description: reportDesc.trim()
      });
      alert.success('Report submitted to moderation.');
      setReportOpen(false);
      setReportDesc('');
    } catch (err) {
      alert.error(err.response?.data?.message || 'Failed to submit report.');
    } finally {
      setReporting(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10" aria-busy="true">
        <div className="h-96 rounded-2xl bg-[var(--color-surface-muted)]" />
      </div>
    );
  }

  if (error || !item) {
    return (
      <div className="max-w-lg mx-auto px-4 py-16 text-center space-y-4">
        <div className="bg-[var(--color-surface)] p-8 rounded-2xl border border-[var(--color-border)] space-y-3">
          <AlertCircle className="w-8 h-8 text-[var(--color-danger)] mx-auto" aria-hidden="true" />
          <h1 className="text-xl font-bold text-[var(--color-fg)]">Listing unavailable</h1>
          <p className="text-sm text-[var(--color-fg-muted)]">{error || 'This item could not be found.'}</p>
          <Link to="/catalog" className="inline-block pt-2">
            <Button variant="secondary">Back to catalog</Button>
          </Link>
        </div>
      </div>
    );
  }

  const isOwner = user?.id === item.ownerId;
  const images = item.images && item.images.length > 0 ? item.images : [{ id: 'fallback', url: FALLBACK_ITEM_IMAGE }];

  return (
    <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 min-w-0">
      <div className="flex items-center justify-between gap-4">
        <Link
          to="/catalog"
          className="inline-flex items-center gap-2 text-sm font-semibold text-[var(--color-fg-muted)] hover:text-[var(--color-primary)] ui-transition"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          Back to catalog
        </Link>

        {isAuthenticated && !isOwner && (
          <button
            type="button"
            onClick={() => setReportOpen(true)}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--color-fg-muted)] hover:text-[var(--color-danger)] ui-transition"
          >
            <Flag className="w-3.5 h-3.5" aria-hidden="true" />
            Report listing
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Item Showcase & Info */}
        <div className="lg:col-span-7 space-y-6">
          <div className="bg-[var(--color-surface)] rounded-2xl border border-[var(--color-border)] overflow-hidden">
            <div className="aspect-[16/10] bg-[var(--color-surface-muted)]">
              <img
                src={images[activeImageIdx]?.url || FALLBACK_ITEM_IMAGE}
                alt={item.title}
                onError={(e) => {
                  e.currentTarget.src = FALLBACK_ITEM_IMAGE;
                }}
                className="w-full h-full object-cover"
              />
            </div>
            {images.length > 1 && (
              <div className="p-3 flex gap-2 overflow-x-auto border-t border-[var(--color-border)]">
                {images.map((img, idx) => (
                  <button
                    key={img.id}
                    type="button"
                    onClick={() => setActiveImageIdx(idx)}
                    className={`w-16 h-16 rounded-lg overflow-hidden border-2 flex-shrink-0 ${
                      idx === activeImageIdx ? 'border-[var(--color-primary)]' : 'border-transparent'
                    }`}
                  >
                    <img src={img.url} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="bg-[var(--color-surface)] p-6 rounded-2xl border border-[var(--color-border)] space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone="blue">{item.category}</Badge>
              <Badge tone="slate">{CONDITION_LABELS[item.condition] || item.condition}</Badge>
              {item.isFree ? <Badge tone="teal">Free to Borrow</Badge> : null}
            </div>

            <h1 className="text-2xl sm:text-3xl font-bold text-[var(--color-fg)]">{item.title}</h1>

            <p className="text-sm sm:text-base text-[var(--color-fg-muted)] leading-relaxed">
              {item.description || 'No description provided.'}
            </p>

            {item.handlingNotes && (
              <div className="p-4 rounded-xl bg-[var(--color-bg)] border border-[var(--color-border)] flex items-start gap-2.5">
                <Info className="w-4 h-4 text-[var(--color-primary)] mt-0.5 flex-shrink-0" aria-hidden="true" />
                <div>
                  <h2 className="text-xs font-bold uppercase tracking-wider text-[var(--color-fg)]">
                    Care &amp; Handling Instructions
                  </h2>
                  <p className="text-xs sm:text-sm text-[var(--color-fg-muted)] mt-0.5">{item.handlingNotes}</p>
                </div>
              </div>
            )}

            <div className="pt-4 border-t border-[var(--color-surface-muted)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-[var(--color-primary-soft)] text-[var(--color-primary)] flex items-center justify-center font-bold">
                  {item.owner?.name?.charAt(0) || 'O'}
                </div>
                <div>
                  <div className="text-sm font-bold text-[var(--color-fg)] flex items-center gap-1.5">
                    {item.owner?.name || 'Community Owner'}
                    <UserCheck className="w-3.5 h-3.5 text-[var(--color-secondary)]" aria-hidden="true" />
                  </div>
                  <div className="text-xs text-[var(--color-fg-muted)] flex items-center gap-2">
                    <span className="inline-flex items-center gap-1 font-semibold text-amber-700">
                      <Star className="w-3.5 h-3.5 fill-amber-400 stroke-amber-500" aria-hidden="true" />
                      {Number(item.owner?.rating || 5).toFixed(1)}
                    </span>
                    <span>({item.owner?.ratingCount || 0} reviews)</span>
                  </div>
                </div>
              </div>

              <div className="text-xs text-[var(--color-fg-muted)] flex items-center gap-1.5">
                <MapPin className="w-4 h-4 text-[var(--color-fg-subtle)]" aria-hidden="true" />
                <span>Pickup area: {item.address}</span>
              </div>
            </div>
          </div>

          {/* Reserved Date Windows */}
          <div className="bg-[var(--color-surface)] p-6 rounded-2xl border border-[var(--color-border)] space-y-3">
            <h2 className="text-base font-bold text-[var(--color-fg)] flex items-center gap-2">
              <Calendar className="w-4 h-4 text-[var(--color-primary)]" aria-hidden="true" />
              Confirmed Unavailable Windows
            </h2>
            {!item.bookings || item.bookings.length === 0 ? (
              <p className="text-sm text-[var(--color-fg-muted)]">
                No confirmed bookings yet — all upcoming dates are currently open.
              </p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {item.bookings.map((b, i) => (
                  <Badge key={i} tone="amber" className="font-mono-data">
                    {formatShortDate(b.startDate)} → {formatShortDate(b.endDate)}
                  </Badge>
                ))}
              </div>
            )}
          </div>

          {/* Reviews */}
          {item.reviews && item.reviews.length > 0 && (
            <div className="bg-[var(--color-surface)] p-6 rounded-2xl border border-[var(--color-border)] space-y-4">
              <h2 className="text-base font-bold text-[var(--color-fg)]">Recent Member Feedback</h2>
              <div className="space-y-3">
                {item.reviews.map((rev) => (
                  <div key={rev.id} className="p-3.5 rounded-xl bg-[var(--color-bg)] border border-[var(--color-border)]">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-[var(--color-fg)]">{rev.reviewerName}</span>
                      <span className="font-mono-data text-amber-700 font-semibold">★ {rev.rating}/5</span>
                    </div>
                    {rev.comment && <p className="text-xs text-[var(--color-fg-muted)] mt-1">{rev.comment}</p>}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right: Booking Request Form */}
        <aside className="lg:col-span-5 lg:sticky lg:top-24">
          <div className="bg-[var(--color-surface)] p-6 rounded-2xl border border-[var(--color-border)] shadow-sm space-y-5">
            <div className="flex items-baseline justify-between border-b border-[var(--color-surface-muted)] pb-4">
              <div>
                {item.isFree ? (
                  <span className="text-2xl font-bold text-[var(--color-secondary)]">Free</span>
                ) : (
                  <div className="flex items-baseline gap-1">
                    <span className="text-2xl font-bold text-[var(--color-fg)] font-mono-data">
                      {formatCurrency(item.dailyRate)}
                    </span>
                    <span className="text-xs text-[var(--color-fg-muted)]">/ day</span>
                  </div>
                )}
              </div>
              <span className="text-xs text-[var(--color-fg-muted)] font-mono-data">
                Refundable deposit: {formatCurrency(item.securityDeposit)}
              </span>
            </div>

            {isOwner ? (
              <div className="space-y-3">
                <p className="text-sm text-[var(--color-fg-muted)]">
                  This is your listing. You can manage incoming borrow requests or update item details from your dashboard.
                </p>
                <div className="flex gap-2">
                  <Link to={`/items/${item.id}/edit`} className="flex-1">
                    <Button variant="secondary" className="w-full">Edit Listing</Button>
                  </Link>
                  <Link to="/dashboard?tab=incoming" className="flex-1">
                    <Button className="w-full">View Requests</Button>
                  </Link>
                </div>
              </div>
            ) : (
              <form className="space-y-4" onSubmit={handleBookingSubmit}>
                {formError && (
                  <div
                    role="alert"
                    className="flex items-start gap-2 p-3 bg-[var(--color-danger-soft)] border border-red-200 text-[var(--color-danger)] text-xs rounded-xl"
                  >
                    <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{formError}</span>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <Input
                    id="borrow-start"
                    label="Pickup Date"
                    type="date"
                    required
                    min={todayMin}
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                  />
                  <Input
                    id="borrow-end"
                    label="Return Date"
                    type="date"
                    required
                    min={startDate || todayMin}
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                  />
                </div>

                <div className="space-y-1.5">
                  <span className="block text-xs font-semibold uppercase tracking-wider text-[var(--color-fg-muted)]">
                    Handover Method
                  </span>
                  <div className="grid grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={() => setFulfillmentType('SELF_PICKUP')}
                      aria-pressed={fulfillmentType === 'SELF_PICKUP'}
                      className={`p-3 rounded-xl border text-left ui-transition ${
                        fulfillmentType === 'SELF_PICKUP'
                          ? 'border-[var(--color-primary)] bg-[var(--color-primary-soft)]/60'
                          : 'border-[var(--color-border)] bg-[var(--color-bg)]'
                      }`}
                    >
                      <div className="text-xs font-bold text-[var(--color-fg)]">Self Pickup</div>
                      <div className="text-[11px] text-[var(--color-fg-muted)]">Meet owner · ₹0</div>
                    </button>

                    <button
                      type="button"
                      onClick={() => setFulfillmentType('DELIVERY')}
                      aria-pressed={fulfillmentType === 'DELIVERY'}
                      className={`p-3 rounded-xl border text-left ui-transition ${
                        fulfillmentType === 'DELIVERY'
                          ? 'border-[var(--color-primary)] bg-[var(--color-primary-soft)]/60'
                          : 'border-[var(--color-border)] bg-[var(--color-bg)]'
                      }`}
                    >
                      <div className="text-xs font-bold text-[var(--color-fg)] flex items-center gap-1">
                        <Truck className="w-3.5 h-3.5" aria-hidden="true" />
                        Partner Delivery
                      </div>
                      <div className="text-[11px] text-[var(--color-fg-muted)]">Doorstep · ₹40</div>
                    </button>
                  </div>
                </div>

                {fulfillmentType === 'DELIVERY' && (
                  <Input
                    id="borrow-delivery-address"
                    label="Dropoff Address"
                    type="text"
                    required
                    value={deliveryAddress}
                    onChange={(e) => setDeliveryAddress(e.target.value)}
                    placeholder="Hostel block, room, or apartment"
                  />
                )}

                <div className="space-y-1.5">
                  <label
                    htmlFor="borrow-notes"
                    className="block text-xs font-semibold uppercase tracking-wider text-[var(--color-fg-muted)]"
                  >
                    Note to Owner (Optional)
                  </label>
                  <textarea
                    id="borrow-notes"
                    rows={2}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Preferred pickup time or intended use..."
                    className="w-full px-3.5 py-2 text-sm bg-[var(--color-bg)] border border-[var(--color-border)] rounded-xl focus:bg-[var(--color-surface)] focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]"
                  />
                </div>

                {dateComputation && !dateComputation.invalid && (
                  <div className="p-4 rounded-xl bg-[var(--color-bg)] border border-[var(--color-border)] space-y-2 text-xs">
                    {dateComputation.overlap ? (
                      <p className="font-semibold text-[var(--color-danger)]">
                        Those dates overlap an existing booking. Please choose open dates.
                      </p>
                    ) : (
                      <>
                        <div className="flex justify-between text-[var(--color-fg-muted)]">
                          <span>
                            Rental ({dateComputation.days} {dateComputation.days === 1 ? 'day' : 'days'})
                          </span>
                          <span className="font-mono-data">{formatCurrency(dateComputation.rentalSubtotal)}</span>
                        </div>
                        {dateComputation.deliveryFee > 0 && (
                          <div className="flex justify-between text-[var(--color-fg-muted)]">
                            <span>Delivery coordination</span>
                            <span className="font-mono-data">{formatCurrency(dateComputation.deliveryFee)}</span>
                          </div>
                        )}
                        <div className="flex justify-between font-bold text-sm text-[var(--color-fg)] pt-2 border-t border-[var(--color-border)]">
                          <span>Estimated Total</span>
                          <span className="font-mono-data">{formatCurrency(dateComputation.total)}</span>
                        </div>
                        {item.securityDeposit > 0 && (
                          <p className="text-[11px] text-[var(--color-fg-subtle)]">
                            Refundable deposit ({formatCurrency(item.securityDeposit)}) held separately at handover.
                          </p>
                        )}
                      </>
                    )}
                  </div>
                )}

                <Button
                  type="submit"
                  disabled={submitting || dateComputation?.overlap || !item.isAvailable}
                  className="w-full py-3"
                >
                  {!isAuthenticated
                    ? 'Sign in to request item'
                    : submitting
                    ? 'Submitting request...'
                    : 'Request to Borrow'}
                </Button>

                <p className="text-[11px] text-center text-[var(--color-fg-subtle)] flex items-center justify-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5 text-[var(--color-secondary)]" aria-hidden="true" />
                  Protected by 6 digit OTP handover &amp; condition logging
                </p>
              </form>
            )}
          </div>
        </aside>
      </div>

      {/* Report Modal */}
      <Modal
        open={reportOpen}
        onClose={() => setReportOpen(false)}
        title="Report this listing"
        subtitle="Help keep ShareSphere safe. Moderation reviews every report."
      >
        <form onSubmit={handleReportSubmit} className="space-y-4">
          <Select
            id="report-reason"
            label="Reason"
            value={reportReason}
            onChange={(e) => setReportReason(e.target.value)}
          >
            {REPORT_REASONS.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </Select>

          <div className="space-y-1.5">
            <label
              htmlFor="report-desc"
              className="block text-xs font-semibold uppercase tracking-wider text-[var(--color-fg-muted)]"
            >
              Details
            </label>
            <textarea
              id="report-desc"
              rows={3}
              required
              value={reportDesc}
              onChange={(e) => setReportDesc(e.target.value)}
              placeholder="Explain what is inaccurate, unsafe, or against platform rules..."
              className="w-full px-3.5 py-2.5 text-sm bg-[var(--color-bg)] border border-[var(--color-border)] rounded-xl focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]"
            />
          </div>

          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setReportOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="danger" disabled={reporting}>
              {reporting ? 'Submitting...' : 'Submit Report'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
