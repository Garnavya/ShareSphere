import React, { useState, useContext, useEffect } from 'react';
import api from '../services/api';
import { AuthContext } from '../context/AuthContext';
import { useAlert } from '../context/AlertContext';
import { User, Phone, MapPin, Shield } from 'lucide-react';
import { Button, Input, Badge } from '../components/common/UI';

export default function Profile() {
  const { user, updateUserState } = useContext(AuthContext);
  const alert = useAlert();

  const [name, setName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [address, setAddress] = useState(user?.address || '');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!user) return;
    setName(user.name || '');
    setPhone(user.phone || '');
    setAddress(user.address || '');
  }, [user]);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await api.patch('/auth/me', { name, phone, address });
      updateUserState(res.data.user);
      alert.success('Profile updated.');
    } catch (err) {
      alert.error(err.response?.data?.message || 'Unable to update profile.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="w-full max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6 min-w-0">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-[var(--color-fg)]">My Profile</h1>
        <p className="text-sm text-[var(--color-fg-muted)] mt-1">
          Keep your pickup address and phone details current for handovers and deliveries.
        </p>
      </div>

      <div className="bg-[var(--color-surface)] p-6 sm:p-8 rounded-2xl border border-[var(--color-border)] space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-[var(--color-surface-muted)]">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-[var(--color-primary-soft)] text-[var(--color-primary)] flex items-center justify-center font-bold text-lg">
              {user?.name?.charAt(0) || 'U'}
            </div>
            <div>
              <div className="font-bold text-[var(--color-fg)]">{user?.name}</div>
              <div className="text-xs text-[var(--color-fg-muted)]">{user?.email}</div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Badge tone="blue">
              <Shield className="w-3 h-3" aria-hidden="true" />
              {user?.role}
            </Badge>
            <Badge tone="amber" className="font-mono-data">
              ★ {Number(user?.rating || 5).toFixed(1)} ({user?.ratingCount || 0})
            </Badge>
          </div>
        </div>

        <form onSubmit={handleSave} className="space-y-4">
          <Input
            id="profile-name"
            label="Full Name"
            required
            icon={User}
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          <Input
            id="profile-phone"
            label="Phone Number"
            type="tel"
            icon={Phone}
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+91 9876543210"
          />
          <Input
            id="profile-address"
            label="Default Pickup / Delivery Address"
            icon={MapPin}
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            placeholder="Hostel Block, Campus, or Neighborhood"
          />
          <div className="pt-2 flex justify-end">
            <Button type="submit" disabled={saving}>
              {saving ? 'Saving...' : 'Save Changes'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
