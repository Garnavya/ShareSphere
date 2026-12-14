import React, { useState, useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import api from '../services/api';
import { UserPlus, User, Mail, Lock, Phone, MapPin, AlertCircle } from 'lucide-react';
import { Button, Input, Select } from '../components/common/UI';

export default function Register() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    phone: '',
    address: '',
    role: 'USER'
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (formData.password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    setLoading(true);

    try {
      const response = await api.post('/auth/register', formData);
      login(response.data.token, response.data.user);
      navigate(response.data.user?.role === 'DELIVERY_PARTNER' ? '/delivery' : '/catalog');
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed. Please check your inputs.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex-1 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-6 bg-[var(--color-surface)] p-7 sm:p-8 rounded-2xl border border-[var(--color-border)] shadow-sm">
        <div className="text-center">
          <div className="inline-flex p-3 rounded-2xl bg-[var(--color-primary-soft)] text-[var(--color-primary)] mb-3">
            <UserPlus className="w-6 h-6" aria-hidden="true" />
          </div>
          <h1 className="text-2xl font-bold text-[var(--color-fg)]">Create an Account</h1>
          <p className="mt-1 text-sm text-[var(--color-fg-muted)]">
            Join the ShareSphere campus and neighborhood network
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

        <form className="space-y-4" onSubmit={handleSubmit}>
          <Input
            id="reg-name"
            label="Full Name"
            type="text"
            name="name"
            autoComplete="name"
            required
            icon={User}
            value={formData.name}
            onChange={handleChange}
            placeholder="Ananya Gupta"
          />

          <Input
            id="reg-email"
            label="Email Address"
            type="email"
            name="email"
            autoComplete="email"
            required
            icon={Mail}
            value={formData.email}
            onChange={handleChange}
            placeholder="you@domain.com"
          />

          <Input
            id="reg-password"
            label="Password"
            type="password"
            name="password"
            autoComplete="new-password"
            required
            minLength={6}
            icon={Lock}
            value={formData.password}
            onChange={handleChange}
            placeholder="At least 6 characters"
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Input
              id="reg-phone"
              label="Phone Number"
              type="tel"
              name="phone"
              autoComplete="tel"
              icon={Phone}
              value={formData.phone}
              onChange={handleChange}
              placeholder="+91 9876543210"
            />

            <Select
              id="reg-role"
              label="Account Type"
              name="role"
              value={formData.role}
              onChange={handleChange}
            >
              <option value="USER">Borrower / Lender</option>
              <option value="DELIVERY_PARTNER">Delivery Partner</option>
            </Select>
          </div>

          {formData.role === 'DELIVERY_PARTNER' && (
            <p className="text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-xl p-3">
              Delivery partner profiles require admin approval before claiming delivery tasks.
            </p>
          )}

          <Input
            id="reg-address"
            label="Campus or Neighborhood Address"
            type="text"
            name="address"
            autoComplete="street-address"
            icon={MapPin}
            value={formData.address}
            onChange={handleChange}
            placeholder="e.g. Hostel Block 3, North Campus"
          />

          <Button type="submit" disabled={loading} className="w-full py-3">
            {loading ? 'Creating Account...' : 'Complete Registration'}
          </Button>
        </form>

        <p className="text-center text-xs text-[var(--color-fg-muted)]">
          Already registered?{' '}
          <Link to="/login" className="font-semibold text-[var(--color-primary)] hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
