export const ITEM_CATEGORIES = [
  'Power Tools',
  'Electronics & Photography',
  'Academic Books',
  'Camping & Outdoor',
  'Event & Party',
  'Sports Equipment',
  'Household Items',
  'Other'
];

export const ITEM_CONDITIONS = [
  { value: 'BRAND_NEW', label: 'Brand New' },
  { value: 'LIKE_NEW', label: 'Like New' },
  { value: 'GOOD', label: 'Good' },
  { value: 'FAIR', label: 'Fair' }
];

export const CONDITION_LABELS = Object.fromEntries(
  ITEM_CONDITIONS.map((c) => [c.value, c.label])
);

export const BOOKING_STATUS_META = {
  PENDING: { label: 'Pending Approval', tone: 'amber' },
  CONFIRMED: { label: 'Confirmed', tone: 'blue' },
  AWAITING_HANDOVER: { label: 'Awaiting Pickup OTP', tone: 'amber' },
  ACTIVE: { label: 'Active Loan', tone: 'teal' },
  RETURN_REQUESTED: { label: 'Return Requested', tone: 'blue' },
  RETURN_IN_PROGRESS: { label: 'Return In Transit', tone: 'blue' },
  RETURNED: { label: 'Returned', tone: 'teal' },
  COMPLETED: { label: 'Completed', tone: 'emerald' },
  REJECTED: { label: 'Declined', tone: 'red' },
  CANCELLED: { label: 'Cancelled', tone: 'slate' },
  OVERDUE: { label: 'Overdue', tone: 'red' },
  DISPUTED: { label: 'Disputed', tone: 'red' }
};

export const DELIVERY_STATUS_META = {
  AVAILABLE: { label: 'Available', tone: 'blue' },
  ASSIGNED: { label: 'Assigned', tone: 'amber' },
  PICKED_UP: { label: 'Picked Up', tone: 'teal' },
  IN_TRANSIT: { label: 'In Transit', tone: 'teal' },
  DELIVERED: { label: 'Delivered', tone: 'emerald' },
  FAILED: { label: 'Failed', tone: 'red' },
  CANCELLED: { label: 'Cancelled', tone: 'slate' }
};

export const FALLBACK_ITEM_IMAGE =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="800" height="500" viewBox="0 0 800 500"><rect width="800" height="500" fill="#edf2f6"/><rect x="330" y="185" width="140" height="100" rx="14" fill="#d4dde7"/><circle cx="372" cy="222" r="14" fill="#9fb0c2"/><path d="M348 268l36-32 24 20 18-14 26 26H348z" fill="#64748b"/><text x="400" y="325" text-anchor="middle" font-family="sans-serif" font-size="16" fill="#475569">No item photo</text></svg>'
  );

export function formatCurrency(amount) {
  const num = Number(amount || 0);
  return `₹${num.toLocaleString('en-IN', { maximumFractionDigits: 0 })}`;
}

export function formatShortDate(isoString) {
  if (!isoString) return '—';
  return new Date(isoString).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  });
}
