import React, { useState, useContext } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import api from '../services/api';
import { LogIn, Lock, Mail, AlertCircle, Sparkles, Eye, EyeOff } from 'lucide-react';
import { Button, Input } from '../components/common/UI';

const DEMO_ACCOUNTS = [
  { label: 'Priya (Lender)', email: 'priya@sharesphere.local', role: 'Owner of seeded items' },
  { label: 'Arjun (Borrower)', email: 'arjun@sharesphere.local', role: 'Standard member' },
  { label: 'Rohan (Partner)', email: 'rohan@sharesphere.local', role: 'Delivery Partner' },
  { label: 'System Admin', email: 'admin@sharesphere.local', role: 'Governance Console' }
];

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useContext(AuthContext);
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.from || '/dashboard';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await api.post('/auth/login', { email, password });
      login(response.data.token, response.data.user);
      if (response.data.user?.role === 'ADMIN' && !location.state?.from) {
        navigate('/admin');
      } else if (response.data.user?.role === 'DELIVERY_PARTNER' && !location.state?.from) {
        navigate('/delivery');
      } else {
        navigate(redirectTo);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid email or password. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleQuickFill = (userEmail) => {
    setEmail(userEmail);
    setPassword('Password123!');
    setError('');
  };

  return (
    <div className="flex-1 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-6 bg-[var(--color-surface)] p-7 sm:p-8 rounded-2xl border border-[var(--color-border)] shadow-sm">
        <div className="text-center">
          <div className="inline-flex p-3 rounded-2xl bg-[var(--color-primary-soft)] text-[var(--color-primary)] mb-3">
            <LogIn className="w-6 h-6" aria-hidden="true" />
          </div>
          <h1 className="text-2xl font-bold text-[var(--color-fg)]">Sign in to ShareSphere</h1>
          <p className="mt-1 text-sm text-[var(--color-fg-muted)]">
            Access your borrowed items, listings, and delivery tasks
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
            id="login-email"
            label="Email Address"
            type="email"
            name="email"
            autoComplete="email"
            required
            icon={Mail}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@domain.com"
          />

          <div className="relative">
            <Input
              id="login-password"
              label="Password"
              type={showPassword ? 'text' : 'password'}
              name="password"
              autoComplete="current-password"
              required
              icon={Lock}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              className="pr-10"
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              className="absolute right-2.5 top-[31px] p-1.5 rounded-lg text-[var(--color-fg-muted)] hover:bg-[var(--color-surface-muted)]"
            >
              {showPassword ? (
                <EyeOff className="w-4 h-4" aria-hidden="true" />
              ) : (
                <Eye className="w-4 h-4" aria-hidden="true" />
              )}
            </button>
          </div>

          <Button type="submit" disabled={loading} className="w-full py-3">
            {loading ? 'Signing in...' : 'Sign In'}
          </Button>
        </form>

        {/* Demo Credentials Section */}
        <div className="pt-5 border-t border-[var(--color-border)]">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-[var(--color-fg-muted)] uppercase tracking-wider mb-3">
            <Sparkles className="w-3.5 h-3.5 text-[var(--color-accent)]" aria-hidden="true" />
            <span>Quick Fill Demo Accounts</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
            {DEMO_ACCOUNTS.map((acct) => (
              <button
                key={acct.email}
                type="button"
                onClick={() => handleQuickFill(acct.email)}
                className="p-2.5 text-left rounded-xl bg-[var(--color-bg)] hover:bg-[var(--color-primary-soft)] border border-[var(--color-border)] hover:border-[var(--color-primary)] ui-transition"
              >
                <div className="font-semibold text-[var(--color-fg)]">{acct.label}</div>
                <div className="text-[var(--color-fg-subtle)] truncate">{acct.role}</div>
              </button>
            ))}
          </div>
        </div>

        <p className="text-center text-xs text-[var(--color-fg-muted)]">
          New to ShareSphere?{' '}
          <Link to="/register" className="font-semibold text-[var(--color-primary)] hover:underline">
            Register an account
          </Link>
        </p>
      </div>
    </div>
  );
}
