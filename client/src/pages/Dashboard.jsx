import React, { useState, useEffect, useContext, useCallback } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import api from '../services/api';
import { AuthContext } from '../context/AuthContext';
import { useAlert } from '../context/AlertContext';
import {
  Package,
  Inbox,
  ListChecks,
  PlusCircle,
  KeyRound,
  RotateCcw,
  Star,
  PauseCircle,
  PlayCircle,
  Trash2,
  Edit3,
  Check,
  X
} from 'lucide-react';
import {
  Button,
  Badge,
  StatusBadge,
  EmptyState,
  Modal,
  Input,
  Select
} from '../components/common/UI';
import {
  BOOKING_STATUS_META,
  FALLBACK_ITEM_IMAGE,
  formatCurrency,
  formatShortDate
} from '../utils/constants';

export default function Dashboard() {
  const { user } = useContext(AuthContext);
  const alert = useAlert();
  const [searchParams, setSearchParams] = useSearchParams();
  const activeTab = searchParams.get('tab') || 'borrowings';

  const [borrowings, setBorrowings] = useState([]);
  const [incoming, setIncoming] = useState([]);
  const [myItems, setMyItems] = useState([]);
  const [loading, setLoading] = useState(true);

  // OTP Modal state (Verify Pickup / Return)
  const [otpModal, setOtpModal] = useState({ open: false, booking: null, stage: 'PICKUP' });
  const [otpValue, setOtpValue] = useState('');
  const [conditionNotes, setConditionNotes] = useState('');
  const [otpSubmitting, setOtpSubmitting] = useState(false);

  // Generated OTP preview modal (after ACCEPT or REQUEST_RETURN)
  const [otpPreview, setOtpPreview] = useState({ open: false, title: '', code: '', note: '' });

  // Return Request modal
  const [returnModal, setReturnModal] = useState({ open: false, booking: null });
  const [returnMethod, setReturnMethod] = useState('SELF_RETURN');
  const [returnAddress, setReturnAddress] = useState('');

  // Review Modal
  const [reviewModal, setReviewModal] = useState({ open: false, booking: null });
  const [reviewRating, setReviewRating] = useState('5');
  const [reviewComment, setReviewComment] = useState('');

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [bRes, iRes, mRes] = await Promise.all([
        api.get('/bookings/my-borrowings'),
        api.get('/bookings/incoming'),
        api.get('/items/mine')
      ]);
      setBorrowings(bRes.data.bookings || []);
      setIncoming(iRes.data.bookings || []);
      setMyItems(mRes.data.items || []);
    } catch (err) {
      alert.error(err.response?.data?.message || 'Failed to load dashboard data.');
    } finally {
      setLoading(false);
    }
  }, [alert]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const setTab = (tab) => {
    setSearchParams({ tab }, { replace: true });
  };

  const handleRespond = async (bookingId, action) => {
    try {
      const res = await api.patch(`/bookings/${bookingId}/respond`, { action });
      if (action === 'ACCEPT' && res.data.pickupOtpPreview) {
        setOtpPreview({
          open: true,
          title: 'Booking accepted · Handover OTP ready',
          code: res.data.pickupOtpPreview,
          note: 'Share or verify this 6 digit code during pickup to activate the rental.'
        });
      } else {
        alert.info('Borrow request declined.');
      }
      loadAll();
    } catch (err) {
      alert.error(err.response?.data?.message || 'Could not update booking.');
    }
  };

  const handleCancelBooking = async (bookingId) => {
    try {
      await api.patch(`/bookings/${bookingId}/cancel`);
      alert.info('Booking request cancelled.');
      loadAll();
    } catch (err) {
      alert.error(err.response?.data?.message || 'Unable to cancel booking.');
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    if (!otpModal.booking) return;
    setOtpSubmitting(true);
    try {
      await api.post(`/bookings/${otpModal.booking.id}/verify-otp`, {
        otp: otpValue.trim(),
        stage: otpModal.stage,
        conditionNotes: conditionNotes.trim()
      });
      alert.success(
        otpModal.stage === 'PICKUP'
          ? 'Pickup verified! Rental is now ACTIVE.'
          : 'Return verified! Booking marked COMPLETED.'
      );
      setOtpModal({ open: false, booking: null, stage: 'PICKUP' });
      setOtpValue('');
      setConditionNotes('');
      loadAll();
    } catch (err) {
      alert.error(err.response?.data?.message || 'OTP verification failed.');
    } finally {
      setOtpSubmitting(false);
    }
  };

  const handleRequestReturn = async (e) => {
    e.preventDefault();
    if (!returnModal.booking) return;
    try {
      const res = await api.post(`/bookings/${returnModal.booking.id}/request-return`, {
        returnMethod,
        pickupAddress: returnMethod === 'DELIVERY' ? returnAddress : undefined
      });
      setReturnModal({ open: false, booking: null });
      if (res.data.returnOtpPreview) {
        setOtpPreview({
          open: true,
          title: 'Return initiated · Return OTP ready',
          code: res.data.returnOtpPreview,
          note: 'Give this 6 digit return code to the owner or delivery partner upon handback.'
        });
      }
      loadAll();
    } catch (err) {
      alert.error(err.response?.data?.message || 'Could not initiate return.');
    }
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!reviewModal.booking) return;
    try {
      await api.post(`/bookings/${reviewModal.booking.id}/reviews`, {
        rating: Number(reviewRating),
        comment: reviewComment.trim()
      });
      alert.success('Thank you! Your review has been posted.');
      setReviewModal({ open: false, booking: null });
      setReviewComment('');
      loadAll();
    } catch (err) {
      alert.error(err.response?.data?.message || 'Could not submit review.');
    }
  };

  const handleToggleItemAvailability = async (item) => {
    try {
      await api.patch(`/items/${item.id}`, { isAvailable: !item.isAvailable });
      alert.success(item.isAvailable ? 'Listing paused.' : 'Listing is active again.');
      loadAll();
    } catch (err) {
      alert.error(err.response?.data?.message || 'Could not update listing.');
    }
  };

  const handleDeleteItem = async (itemId) => {
    try {
      await api.delete(`/items/${itemId}`);
      alert.info('Listing removed.');
      loadAll();
    } catch (err) {
      alert.error(err.response?.data?.message || 'Cannot delete listing.');
    }
  };

  const pendingIncomingCount = incoming.filter((b) => b.status === 'PENDING').length;

  return (
    <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 min-w-0">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[var(--color-fg)]">
            Welcome back, {user?.name?.split(' ')[0]}
          </h1>
          <p className="text-sm text-[var(--color-fg-muted)] mt-1">
            Manage everything you borrow, lend, and verify from one place.
          </p>
        </div>

        <Link to="/create-listing">
          <Button>
            <PlusCircle className="w-4 h-4" aria-hidden="true" />
            List an Item
          </Button>
        </Link>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-[var(--color-surface)] p-4 rounded-2xl border border-[var(--color-border)]">
          <p className="text-xs font-semibold text-[var(--color-fg-muted)]">My Borrowings</p>
          <p className="text-2xl font-bold text-[var(--color-fg)] font-mono-data mt-1">{borrowings.length}</p>
        </div>
        <div className="bg-[var(--color-surface)] p-4 rounded-2xl border border-[var(--color-border)]">
          <p className="text-xs font-semibold text-[var(--color-fg-muted)]">Pending Requests</p>
          <p className="text-2xl font-bold text-[var(--color-accent)] font-mono-data mt-1">{pendingIncomingCount}</p>
        </div>
        <div className="bg-[var(--color-surface)] p-4 rounded-2xl border border-[var(--color-border)]">
          <p className="text-xs font-semibold text-[var(--color-fg-muted)]">Active Listings</p>
          <p className="text-2xl font-bold text-[var(--color-primary)] font-mono-data mt-1">
            {myItems.filter((i) => i.isAvailable).length}
          </p>
        </div>
        <div className="bg-[var(--color-surface)] p-4 rounded-2xl border border-[var(--color-border)]">
          <p className="text-xs font-semibold text-[var(--color-fg-muted)]">Member Rating</p>
          <p className="text-2xl font-bold text-[var(--color-secondary)] font-mono-data mt-1">
            {Number(user?.rating || 5).toFixed(1)} ★
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-[var(--color-border)] pb-3" role="tablist">
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'borrowings'}
          onClick={() => setTab('borrowings')}
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold ui-transition ${
            activeTab === 'borrowings'
              ? 'bg-[var(--color-primary)] text-white'
              : 'bg-[var(--color-surface)] text-[var(--color-fg-muted)] border border-[var(--color-border)]'
          }`}
        >
          <Package className="w-4 h-4" aria-hidden="true" />
          My Borrowings ({borrowings.length})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'incoming'}
          onClick={() => setTab('incoming')}
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold ui-transition ${
            activeTab === 'incoming'
              ? 'bg-[var(--color-primary)] text-white'
              : 'bg-[var(--color-surface)] text-[var(--color-fg-muted)] border border-[var(--color-border)]'
          }`}
        >
          <Inbox className="w-4 h-4" aria-hidden="true" />
          Incoming Lending ({incoming.length})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'listings'}
          onClick={() => setTab('listings')}
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold ui-transition ${
            activeTab === 'listings'
              ? 'bg-[var(--color-primary)] text-white'
              : 'bg-[var(--color-surface)] text-[var(--color-fg-muted)] border border-[var(--color-border)]'
          }`}
        >
          <ListChecks className="w-4 h-4" aria-hidden="true" />
          My Listings ({myItems.length})
        </button>
      </div>

      {loading ? (
        <div className="space-y-4" aria-busy="true">
          <div className="h-28 rounded-2xl bg-[var(--color-surface-muted)]" />
          <div className="h-28 rounded-2xl bg-[var(--color-surface-muted)]" />
        </div>
      ) : activeTab === 'borrowings' ? (
        borrowings.length === 0 ? (
          <EmptyState
            icon={Package}
            title="No borrow requests yet"
            description="Browse community items nearby and submit your first borrow request."
            action={
              <Link to="/catalog">
                <Button>Explore Catalog</Button>
              </Link>
            }
          />
        ) : (
          <div className="space-y-4">
            {borrowings.map((b) => {
              const hasReviewed = b.reviews?.some((r) => r.reviewerId === user?.id);
              return (
                <div
                  key={b.id}
                  className="bg-[var(--color-surface)] p-5 rounded-2xl border border-[var(--color-border)] flex flex-col md:flex-row md:items-center justify-between gap-4"
                >
                  <div className="flex items-start gap-4">
                    <img
                      src={b.item?.images?.[0]?.url || FALLBACK_ITEM_IMAGE}
                      alt={b.item?.title || 'Item'}
                      className="w-20 h-20 rounded-xl object-cover bg-[var(--color-surface-muted)] flex-shrink-0"
                    />
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <StatusBadge status={b.status} metaMap={BOOKING_STATUS_META} />
                        <Badge tone="slate">{b.fulfillmentType === 'DELIVERY' ? 'Delivery' : 'Self Pickup'}</Badge>
                      </div>
                      <Link
                        to={`/items/${b.itemId}`}
                        className="text-base font-bold text-[var(--color-fg)] hover:text-[var(--color-primary)] block"
                      >
                        {b.item?.title || 'Item'}
                      </Link>
                      <p className="text-xs text-[var(--color-fg-muted)] font-mono-data">
                        {formatShortDate(b.startDate)} → {formatShortDate(b.endDate)} · Total{' '}
                        {formatCurrency(b.totalAmount)}
                      </p>
                      <p className="text-xs text-[var(--color-fg-subtle)]">
                        Owner: {b.item?.owner?.name || 'Member'}
                        {b.item?.owner?.phone ? ` · ${b.item.owner.phone}` : ''}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {['PENDING', 'AWAITING_HANDOVER'].includes(b.status) && (
                      <Button variant="secondary" size="sm" onClick={() => handleCancelBooking(b.id)}>
                        Cancel Request
                      </Button>
                    )}
                    {b.status === 'ACTIVE' && (
                      <Button
                        size="sm"
                        onClick={() => {
                          setReturnAddress(b.deliveryAddress || user?.address || '');
                          setReturnModal({ open: true, booking: b });
                        }}
                      >
                        <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                        Request Return
                      </Button>
                    )}
                    {b.status === 'COMPLETED' && !hasReviewed && (
                      <Button
                        variant="teal"
                        size="sm"
                        onClick={() => setReviewModal({ open: true, booking: b })}
                      >
                        <Star className="w-3.5 h-3.5" aria-hidden="true" />
                        Leave Review
                      </Button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )
      ) : activeTab === 'incoming' ? (
        incoming.length === 0 ? (
          <EmptyState
            icon={Inbox}
            title="No incoming lending requests"
            description="When neighbors request to borrow your items, their dates and details appear here for approval."
          />
        ) : (
          <div className="space-y-4">
            {incoming.map((b) => {
              const hasReviewed = b.reviews?.some((r) => r.reviewerId === user?.id);
              return (
                <div
                  key={b.id}
                  className="bg-[var(--color-surface)] p-5 rounded-2xl border border-[var(--color-border)] flex flex-col md:flex-row md:items-center justify-between gap-4"
                >
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <StatusBadge status={b.status} metaMap={BOOKING_STATUS_META} />
                      <Badge tone="slate">{b.fulfillmentType === 'DELIVERY' ? 'Delivery' : 'Self Pickup'}</Badge>
                    </div>
                    <h2 className="text-base font-bold text-[var(--color-fg)]">{b.item?.title}</h2>
                    <p className="text-xs text-[var(--color-fg-muted)]">
                      Requested by <span className="font-semibold text-[var(--color-fg)]">{b.borrower?.name}</span>{' '}
                      (★ {Number(b.borrower?.rating || 5).toFixed(1)})
                    </p>
                    <p className="text-xs text-[var(--color-fg-muted)] font-mono-data">
                      {formatShortDate(b.startDate)} → {formatShortDate(b.endDate)} · {b.totalDays} day(s) ·{' '}
                      {formatCurrency(b.totalAmount)}
                    </p>
                    {b.notes && <p className="text-xs text-[var(--color-fg-subtle)]">Note: &ldquo;{b.notes}&rdquo;</p>}
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {b.status === 'PENDING' && (
                      <>
                        <Button size="sm" onClick={() => handleRespond(b.id, 'ACCEPT')}>
                          <Check className="w-3.5 h-3.5" aria-hidden="true" />
                          Accept
                        </Button>
                        <Button variant="danger" size="sm" onClick={() => handleRespond(b.id, 'REJECT')}>
                          <X className="w-3.5 h-3.5" aria-hidden="true" />
                          Decline
                        </Button>
                      </>
                    )}
                    {b.status === 'AWAITING_HANDOVER' && (
                      <Button
                        size="sm"
                        onClick={() => setOtpModal({ open: true, booking: b, stage: 'PICKUP' })}
                      >
                        <KeyRound className="w-3.5 h-3.5" aria-hidden="true" />
                        Verify Pickup OTP
                      </Button>
                    )}
                    {['RETURN_REQUESTED', 'RETURN_IN_PROGRESS'].includes(b.status) && (
                      <Button
                        variant="teal"
                        size="sm"
                        onClick={() => setOtpModal({ open: true, booking: b, stage: 'RETURN' })}
                      >
                        <KeyRound className="w-3.5 h-3.5" aria-hidden="true" />
                        Confirm Return OTP
                      </Button>
                    )}
                    {b.status === 'COMPLETED' && !hasReviewed && (
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => setReviewModal({ open: true, booking: b })}
                      >
                        <Star className="w-3.5 h-3.5" aria-hidden="true" />
                        Rate Borrower
                      </Button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )
      ) : myItems.length === 0 ? (
        <EmptyState
          icon={ListChecks}
          title="You haven't listed any items yet"
          description="Share a tool, textbook, camera, or outdoor item sitting unused."
          action={
            <Link to="/create-listing">
              <Button>Create your first listing</Button>
            </Link>
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {myItems.map((item) => (
            <div
              key={item.id}
              className="bg-[var(--color-surface)] rounded-2xl border border-[var(--color-border)] overflow-hidden flex flex-col"
            >
              <img
                src={item.images?.[0]?.url || FALLBACK_ITEM_IMAGE}
                alt={item.title}
                className="h-40 w-full object-cover bg-[var(--color-surface-muted)]"
              />
              <div className="p-4 space-y-3 flex-1 flex flex-col">
                <div className="flex items-center justify-between gap-2">
                  <Badge tone={item.isAvailable ? 'emerald' : 'amber'}>
                    {item.isAvailable ? 'Active' : 'Paused'}
                  </Badge>
                  <span className="text-xs font-bold font-mono-data text-[var(--color-fg)]">
                    {item.isFree ? 'FREE' : `${formatCurrency(item.dailyRate)}/day`}
                  </span>
                </div>
                <Link to={`/items/${item.id}`} className="font-bold text-sm text-[var(--color-fg)] hover:underline">
                  {item.title}
                </Link>
                <div className="pt-2 mt-auto flex flex-wrap gap-2 border-t border-[var(--color-surface-muted)]">
                  <Link to={`/items/${item.id}/edit`}>
                    <Button variant="secondary" size="sm">
                      <Edit3 className="w-3.5 h-3.5" aria-hidden="true" />
                      Edit
                    </Button>
                  </Link>
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => handleToggleItemAvailability(item)}
                  >
                    {item.isAvailable ? (
                      <>
                        <PauseCircle className="w-3.5 h-3.5" aria-hidden="true" />
                        Pause
                      </>
                    ) : (
                      <>
                        <PlayCircle className="w-3.5 h-3.5" aria-hidden="true" />
                        Resume
                      </>
                    )}
                  </Button>
                  <Button variant="ghost" size="sm" onClick={() => handleDeleteItem(item.id)}>
                    <Trash2 className="w-3.5 h-3.5 text-[var(--color-danger)]" aria-hidden="true" />
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Verify Handover OTP Modal */}
      <Modal
        open={otpModal.open}
        onClose={() => setOtpModal({ open: false, booking: null, stage: 'PICKUP' })}
        title={otpModal.stage === 'PICKUP' ? 'Verify Pickup Handover' : 'Verify Return Handover'}
        subtitle={otpModal.booking?.item?.title}
      >
        <form onSubmit={handleVerifyOtp} className="space-y-4">
          <Input
            id="verify-otp-code"
            label="6 Digit Handover OTP"
            required
            maxLength={6}
            inputMode="numeric"
            value={otpValue}
            onChange={(e) => setOtpValue(e.target.value)}
            placeholder="e.g. 482910"
            className="font-mono-data tracking-widest text-center text-lg"
          />
          <Input
            id="verify-condition-notes"
            label="Condition Notes (Optional)"
            value={conditionNotes}
            onChange={(e) => setConditionNotes(e.target.value)}
            placeholder="e.g. All accessories checked and clean"
          />
          <div className="flex justify-end gap-2">
            <Button
              variant="secondary"
              onClick={() => setOtpModal({ open: false, booking: null, stage: 'PICKUP' })}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={otpSubmitting}>
              {otpSubmitting ? 'Verifying...' : 'Confirm Handover'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Generated OTP Display Modal */}
      <Modal
        open={otpPreview.open}
        onClose={() => setOtpPreview({ open: false, title: '', code: '', note: '' })}
        title={otpPreview.title}
      >
        <div className="space-y-4 text-center">
          <div className="py-5 px-6 rounded-2xl bg-[var(--color-primary-soft)] border border-[var(--color-primary)]/20">
            <p className="text-xs font-semibold uppercase tracking-wider text-[var(--color-primary)]">
              One Time Handover Code
            </p>
            <p className="text-4xl font-bold tracking-[0.25em] text-[var(--color-fg)] font-mono-data mt-2">
              {otpPreview.code}
            </p>
          </div>
          <p className="text-xs text-[var(--color-fg-muted)]">{otpPreview.note}</p>
          <Button
            className="w-full"
            onClick={() => setOtpPreview({ open: false, title: '', code: '', note: '' })}
          >
            Done
          </Button>
        </div>
      </Modal>

      {/* Request Return Modal */}
      <Modal
        open={returnModal.open}
        onClose={() => setReturnModal({ open: false, booking: null })}
        title="Initiate Item Return"
        subtitle={returnModal.booking?.item?.title}
      >
        <form onSubmit={handleRequestReturn} className="space-y-4">
          <Select
            id="return-method"
            label="Return Method"
            value={returnMethod}
            onChange={(e) => setReturnMethod(e.target.value)}
          >
            <option value="SELF_RETURN">Self Return (meet owner)</option>
            <option value="DELIVERY">Request Delivery Partner Pickup</option>
          </Select>

          {returnMethod === 'DELIVERY' && (
            <Input
              id="return-pickup-addr"
              label="Pickup Address"
              required
              value={returnAddress}
              onChange={(e) => setReturnAddress(e.target.value)}
            />
          )}

          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setReturnModal({ open: false, booking: null })}>
              Cancel
            </Button>
            <Button type="submit">Generate Return OTP</Button>
          </div>
        </form>
      </Modal>

      {/* Review Modal */}
      <Modal
        open={reviewModal.open}
        onClose={() => setReviewModal({ open: false, booking: null })}
        title="Leave Community Feedback"
        subtitle={reviewModal.booking?.item?.title}
      >
        <form onSubmit={handleReviewSubmit} className="space-y-4">
          <Select
            id="review-rating"
            label="Overall Rating"
            value={reviewRating}
            onChange={(e) => setReviewRating(e.target.value)}
          >
            <option value="5">5 — Excellent</option>
            <option value="4">4 — Good</option>
            <option value="3">3 — Satisfactory</option>
            <option value="2">2 — Needs Improvement</option>
            <option value="1">1 — Poor</option>
          </Select>
          <div className="space-y-1.5">
            <label
              htmlFor="review-comment"
              className="block text-xs font-semibold uppercase tracking-wider text-[var(--color-fg-muted)]"
            >
              Comment
            </label>
            <textarea
              id="review-comment"
              rows={3}
              value={reviewComment}
              onChange={(e) => setReviewComment(e.target.value)}
              placeholder="Share how communication, condition, and timing went..."
              className="w-full px-3.5 py-2.5 text-sm bg-[var(--color-bg)] border border-[var(--color-border)] rounded-xl"
            />
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setReviewModal({ open: false, booking: null })}>
              Cancel
            </Button>
            <Button type="submit">Submit Review</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
