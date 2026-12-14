import React, { useState, useEffect, useContext } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import api from '../services/api';
import { AuthContext } from '../context/AuthContext';
import { useAlert } from '../context/AlertContext';
import { ArrowLeft, ImagePlus, AlertCircle } from 'lucide-react';
import { Button, Input, Select } from '../components/common/UI';
import { ITEM_CATEGORIES, ITEM_CONDITIONS, FALLBACK_ITEM_IMAGE } from '../utils/constants';

export default function ListingForm() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const { user } = useContext(AuthContext);
  const alert = useAlert();

  const [form, setForm] = useState({
    title: '',
    description: '',
    category: ITEM_CATEGORIES[0],
    condition: 'LIKE_NEW',
    isFree: false,
    dailyRate: '150',
    securityDeposit: '500',
    address: user?.address || '',
    handlingNotes: '',
    imageUrl: ''
  });
  const [loading, setLoading] = useState(isEdit);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isEdit) return;
    let active = true;
    api
      .get(`/items/${id}`)
      .then((res) => {
        if (!active) return;
        const item = res.data.item;
        setForm({
          title: item.title || '',
          description: item.description || '',
          category: item.category || ITEM_CATEGORIES[0],
          condition: item.condition || 'GOOD',
          isFree: Boolean(item.isFree),
          dailyRate: String(item.dailyRate ?? 0),
          securityDeposit: String(item.securityDeposit ?? 0),
          address: item.address || '',
          handlingNotes: item.handlingNotes || '',
          imageUrl: item.images?.[0]?.url || ''
        });
      })
      .catch((err) => {
        if (active) setError(err.response?.data?.message || 'Unable to load listing.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id, isEdit]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    const payload = {
      title: form.title.trim(),
      description: form.description.trim(),
      category: form.category,
      condition: form.condition,
      isFree: form.isFree,
      dailyRate: form.isFree ? 0 : Number(form.dailyRate || 0),
      securityDeposit: Number(form.securityDeposit || 0),
      address: form.address.trim(),
      handlingNotes: form.handlingNotes.trim(),
      imageUrls: form.imageUrl.trim() ? [form.imageUrl.trim()] : []
    };

    try {
      if (isEdit) {
        await api.patch(`/items/${id}`, payload);
        alert.success('Listing updated.');
        navigate('/dashboard?tab=listings');
      } else {
        const res = await api.post('/items', payload);
        alert.success('Item listed and now live in the catalog.');
        navigate(`/items/${res.data.item.id}`);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Could not save listing.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-12" aria-busy="true">
        <div className="h-80 rounded-2xl bg-[var(--color-surface-muted)]" />
      </div>
    );
  }

  return (
    <div className="w-full max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6 min-w-0">
      <Link
        to="/dashboard?tab=listings"
        className="inline-flex items-center gap-2 text-sm font-semibold text-[var(--color-fg-muted)] hover:text-[var(--color-primary)]"
      >
        <ArrowLeft className="w-4 h-4" aria-hidden="true" />
        Back to Dashboard
      </Link>

      <div className="bg-[var(--color-surface)] p-6 sm:p-8 rounded-2xl border border-[var(--color-border)] space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-[var(--color-fg)]">
            {isEdit ? 'Edit Listing' : 'List an Item to Share'}
          </h1>
          <p className="text-sm text-[var(--color-fg-muted)] mt-1">
            Provide clear condition details, pickup area, and lending terms so borrowers know what to expect.
          </p>
        </div>

        {error && (
          <div
            role="alert"
            className="flex items-start gap-2.5 p-3.5 bg-[var(--color-danger-soft)] border border-red-200 text-[var(--color-danger)] text-sm rounded-xl"
          >
            <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" aria-hidden="true" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <Input
            id="item-title"
            label="Item Title"
            name="title"
            required
            value={form.title}
            onChange={handleChange}
            placeholder="e.g. Bosch 18V Cordless Drill Kit"
          />

          <div className="space-y-1.5">
            <label
              htmlFor="item-desc"
              className="block text-xs font-semibold uppercase tracking-wider text-[var(--color-fg-muted)]"
            >
              Description
            </label>
            <textarea
              id="item-desc"
              name="description"
              rows={3}
              required
              value={form.description}
              onChange={handleChange}
              placeholder="Include accessories, specs, and what is included..."
              className="w-full px-3.5 py-2.5 text-sm bg-[var(--color-bg)] border border-[var(--color-border)] rounded-xl focus:bg-[var(--color-surface)] focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Select
              id="item-category"
              label="Category"
              name="category"
              value={form.category}
              onChange={handleChange}
            >
              {ITEM_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </Select>

            <Select
              id="item-condition"
              label="Condition"
              name="condition"
              value={form.condition}
              onChange={handleChange}
            >
              {ITEM_CONDITIONS.map((c) => (
                <option key={c.value} value={c.value}>
                  {c.label}
                </option>
              ))}
            </Select>
          </div>

          <div className="p-4 rounded-xl bg-[var(--color-bg)] border border-[var(--color-border)] space-y-4">
            <label className="inline-flex items-center gap-2.5 cursor-pointer select-none">
              <input
                type="checkbox"
                name="isFree"
                checked={form.isFree}
                onChange={handleChange}
                className="w-4 h-4 rounded border-[var(--color-border)] text-[var(--color-primary)]"
              />
              <span className="text-sm font-semibold text-[var(--color-fg)]">
                Lend for free (community goodwill)
              </span>
            </label>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                id="item-rate"
                label="Daily Rate (INR)"
                name="dailyRate"
                type="number"
                min="0"
                disabled={form.isFree}
                value={form.isFree ? '0' : form.dailyRate}
                onChange={handleChange}
              />
              <Input
                id="item-deposit"
                label="Refundable Deposit (INR)"
                name="securityDeposit"
                type="number"
                min="0"
                value={form.securityDeposit}
                onChange={handleChange}
              />
            </div>
          </div>

          <Input
            id="item-address"
            label="Pickup Neighborhood / Campus Area"
            name="address"
            required
            value={form.address}
            onChange={handleChange}
            placeholder="e.g. Hostel Block 3, North Campus"
          />

          <Input
            id="item-handling"
            label="Special Handling Instructions (Optional)"
            name="handlingNotes"
            value={form.handlingNotes}
            onChange={handleChange}
            placeholder="e.g. Recharge battery before returning"
          />

          <div className="space-y-3">
            <Input
              id="item-image"
              label="Photo URL (Optional)"
              name="imageUrl"
              type="url"
              icon={ImagePlus}
              value={form.imageUrl}
              onChange={handleChange}
              placeholder="https://images.unsplash.com/..."
              hint="Paste a direct HTTPS image link to display on the catalog card."
            />

            {form.imageUrl && (
              <div className="w-40 h-28 rounded-xl overflow-hidden border border-[var(--color-border)] bg-[var(--color-surface-muted)]">
                <img
                  src={form.imageUrl}
                  alt="Listing preview"
                  onError={(e) => {
                    e.currentTarget.src = FALLBACK_ITEM_IMAGE;
                  }}
                  className="w-full h-full object-cover"
                />
              </div>
            )}
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <Link to="/dashboard?tab=listings">
              <Button variant="secondary">Cancel</Button>
            </Link>
            <Button type="submit" disabled={submitting}>
              {submitting ? 'Saving...' : isEdit ? 'Save Changes' : 'Publish Listing'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
