import React, { useContext, useState, useEffect, useCallback } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';
import api from '../../services/api';
import {
  Share2,
  LogOut,
  PlusCircle,
  Menu,
  X,
  Bell,
  Check,
  User as UserIcon
} from 'lucide-react';

export default function Navbar() {
  const { user, logout, isAuthenticated } = useContext(AuthContext);
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);

  const fetchNotifications = useCallback(async () => {
    if (!isAuthenticated) {
      setNotifications([]);
      setUnreadCount(0);
      return;
    }
    try {
      const res = await api.get('/notifications');
      setNotifications(res.data.notifications || []);
      setUnreadCount(res.data.unreadCount || 0);
    } catch {
      // Ignore silent background polling failure
    }
  }, [isAuthenticated]);

  useEffect(() => {
    fetchNotifications();
  }, [fetchNotifications]);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        setMobileOpen(false);
        setNotifOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const handleMarkAllRead = async () => {
    try {
      await api.patch('/notifications/read-all');
      setNotifications((prev) => prev.map((n) => ({ ...n, readAt: n.readAt || new Date().toISOString() })));
      setUnreadCount(0);
    } catch {
      // ignore
    }
  };

  const handleNotifClick = async (notif) => {
    if (!notif.readAt) {
      try {
        await api.patch(`/notifications/${notif.id}/read`);
        setUnreadCount((c) => Math.max(0, c - 1));
        setNotifications((prev) =>
          prev.map((n) => (n.id === notif.id ? { ...n, readAt: new Date().toISOString() } : n))
        );
      } catch {
        // ignore
      }
    }
    setNotifOpen(false);
    if (notif.link) navigate(notif.link);
  };

  const navLinkClass = ({ isActive }) =>
    `text-sm font-semibold px-3 py-1.5 rounded-lg ui-transition ${
      isActive
        ? 'text-[var(--color-primary)] bg-[var(--color-primary-soft)]'
        : 'text-[var(--color-fg-muted)] hover:text-[var(--color-fg)] hover:bg-[var(--color-surface-muted)]'
    }`;

  const mobileLinkClass = ({ isActive }) =>
    `flex items-center justify-between px-4 py-3 rounded-xl text-sm font-semibold ui-transition ${
      isActive
        ? 'text-[var(--color-primary)] bg-[var(--color-primary-soft)]'
        : 'text-[var(--color-fg)] hover:bg-[var(--color-surface-muted)]'
    }`;

  const handleLogout = () => {
    setMobileOpen(false);
    setNotifOpen(false);
    logout();
    navigate('/');
  };

  return (
    <>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[70] focus:px-4 focus:py-2 focus:bg-[var(--color-primary)] focus:text-white focus:rounded-xl focus:text-sm focus:font-semibold"
      >
        Skip to content
      </a>

      <header className="bg-[var(--color-surface)]/95 backdrop-blur-md border-b border-[var(--color-border)] sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Link
              to="/"
              onClick={() => setMobileOpen(false)}
              className="flex items-center gap-2.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary)] rounded-xl"
            >
              <div className="w-9 h-9 rounded-xl bg-[var(--color-primary)] flex items-center justify-center text-white shadow-sm">
                <Share2 className="w-5 h-5" aria-hidden="true" />
              </div>
              <span className="font-bold text-lg tracking-tight text-[var(--color-fg)]">
                Share<span className="text-[var(--color-primary)]">Sphere</span>
              </span>
            </Link>
          </div>

          <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-1">
            <NavLink to="/catalog" className={navLinkClass}>
              Explore Items
            </NavLink>
            <NavLink to="/how-it-works" className={navLinkClass}>
              How It Works
            </NavLink>
            {isAuthenticated && (
              <>
                <NavLink to="/dashboard" className={navLinkClass}>
                  Dashboard
                </NavLink>
                {user?.role === 'DELIVERY_PARTNER' && (
                  <NavLink to="/delivery" className={navLinkClass}>
                    Delivery Tasks
                  </NavLink>
                )}
                {user?.role === 'ADMIN' && (
                  <NavLink to="/admin" className={navLinkClass}>
                    Admin Console
                  </NavLink>
                )}
              </>
            )}
          </nav>

          <div className="flex items-center gap-2">
            {isAuthenticated ? (
              <>
                <Link
                  to="/create-listing"
                  className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-semibold text-white bg-[var(--color-primary)] hover:bg-[var(--color-primary-hover)] rounded-xl shadow-sm ui-transition ui-press"
                >
                  <PlusCircle className="w-4 h-4" aria-hidden="true" />
                  List an Item
                </Link>

                {/* Notifications Bell */}
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => {
                      setNotifOpen((o) => !o);
                      if (!notifOpen) fetchNotifications();
                    }}
                    aria-label={`Notifications${unreadCount > 0 ? `, ${unreadCount} unread` : ''}`}
                    aria-expanded={notifOpen}
                    className="relative p-2.5 rounded-xl text-[var(--color-fg-muted)] hover:bg-[var(--color-surface-muted)] ui-transition"
                  >
                    <Bell className="w-5 h-5" aria-hidden="true" />
                    {unreadCount > 0 && (
                      <span className="absolute top-1.5 right-1.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[var(--color-accent)] text-white text-[10px] font-bold flex items-center justify-center font-mono-data">
                        {unreadCount > 9 ? '9+' : unreadCount}
                      </span>
                    )}
                  </button>

                  {notifOpen && (
                    <div
                      role="region"
                      aria-label="Recent notifications"
                      className="absolute right-0 mt-2 w-80 sm:w-96 bg-[var(--color-surface)] border border-[var(--color-border)] rounded-2xl shadow-xl overflow-hidden z-50"
                    >
                      <div className="flex items-center justify-between px-4 py-3 border-b border-[var(--color-border)]">
                        <span className="text-sm font-bold text-[var(--color-fg)]">Notifications</span>
                        {unreadCount > 0 && (
                          <button
                            type="button"
                            onClick={handleMarkAllRead}
                            className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--color-primary)] hover:underline"
                          >
                            <Check className="w-3.5 h-3.5" aria-hidden="true" />
                            Mark all read
                          </button>
                        )}
                      </div>
                      <div className="max-h-80 overflow-y-auto divide-y divide-[var(--color-surface-muted)]">
                        {notifications.length === 0 ? (
                          <p className="p-6 text-center text-xs text-[var(--color-fg-muted)]">
                            No notifications yet. Activity from bookings and handovers appears here.
                          </p>
                        ) : (
                          notifications.slice(0, 10).map((n) => (
                            <button
                              key={n.id}
                              type="button"
                              onClick={() => handleNotifClick(n)}
                              className={`w-full text-left px-4 py-3 hover:bg-[var(--color-surface-muted)] ui-transition ${
                                !n.readAt ? 'bg-[var(--color-primary-soft)]/40' : ''
                              }`}
                            >
                              <div className="flex items-center justify-between gap-2">
                                <span className="text-xs font-bold text-[var(--color-fg)]">{n.title}</span>
                                {!n.readAt && (
                                  <span className="w-2 h-2 rounded-full bg-[var(--color-primary)] flex-shrink-0" />
                                )}
                              </div>
                              <p className="text-xs text-[var(--color-fg-muted)] mt-0.5 line-clamp-2">
                                {n.message}
                              </p>
                            </button>
                          ))
                        )}
                      </div>
                    </div>
                  )}
                </div>

                <Link
                  to="/profile"
                  aria-label="My profile"
                  className="hidden md:inline-flex items-center gap-2 px-3 py-2 text-sm font-semibold text-[var(--color-fg)] hover:bg-[var(--color-surface-muted)] rounded-xl ui-transition"
                >
                  <UserIcon className="w-4 h-4 text-[var(--color-fg-muted)]" aria-hidden="true" />
                  <span className="max-w-[110px] truncate">{user?.name?.split(' ')[0]}</span>
                </Link>

                <button
                  type="button"
                  onClick={handleLogout}
                  aria-label="Log out"
                  className="hidden md:inline-flex items-center gap-1.5 px-3 py-2 text-sm font-semibold text-[var(--color-fg-muted)] hover:text-[var(--color-danger)] rounded-xl hover:bg-[var(--color-danger-soft)] ui-transition"
                >
                  <LogOut className="w-4 h-4" aria-hidden="true" />
                  Logout
                </button>
              </>
            ) : (
              <div className="hidden md:flex items-center gap-2">
                <Link
                  to="/login"
                  className="px-4 py-2 text-sm font-semibold text-[var(--color-fg)] hover:text-[var(--color-primary)] rounded-xl hover:bg-[var(--color-surface-muted)] ui-transition"
                >
                  Log In
                </Link>
                <Link
                  to="/register"
                  className="px-4 py-2 text-sm font-semibold text-white bg-[var(--color-primary)] hover:bg-[var(--color-primary-hover)] rounded-xl shadow-sm ui-transition ui-press"
                >
                  Get Started
                </Link>
              </div>
            )}

            {/* Mobile menu toggle */}
            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileOpen}
              aria-controls="mobile-nav-drawer"
              className="md:hidden p-2.5 rounded-xl text-[var(--color-fg)] hover:bg-[var(--color-surface-muted)] ui-transition"
            >
              {mobileOpen ? <X className="w-5 h-5" aria-hidden="true" /> : <Menu className="w-5 h-5" aria-hidden="true" />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div
          id="mobile-nav-drawer"
          className="md:hidden fixed inset-0 top-16 z-40 bg-[var(--color-surface)]/95 backdrop-blur-md border-t border-[var(--color-border)] overflow-y-auto p-4 flex flex-col justify-between"
        >
          <nav aria-label="Mobile navigation" className="space-y-1.5">
            <NavLink to="/catalog" onClick={() => setMobileOpen(false)} className={mobileLinkClass}>
              Explore Items
            </NavLink>
            <NavLink to="/how-it-works" onClick={() => setMobileOpen(false)} className={mobileLinkClass}>
              How It Works
            </NavLink>
            <NavLink to="/safety" onClick={() => setMobileOpen(false)} className={mobileLinkClass}>
              Safety Guidelines
            </NavLink>

            {isAuthenticated && (
              <>
                <div className="my-3 border-t border-[var(--color-border)]" />
                <NavLink to="/dashboard" onClick={() => setMobileOpen(false)} className={mobileLinkClass}>
                  Dashboard
                </NavLink>
                <NavLink to="/create-listing" onClick={() => setMobileOpen(false)} className={mobileLinkClass}>
                  List an Item
                </NavLink>
                <NavLink to="/profile" onClick={() => setMobileOpen(false)} className={mobileLinkClass}>
                  My Profile ({user?.name})
                </NavLink>
                {user?.role === 'DELIVERY_PARTNER' && (
                  <NavLink to="/delivery" onClick={() => setMobileOpen(false)} className={mobileLinkClass}>
                    Delivery Tasks
                  </NavLink>
                )}
                {user?.role === 'ADMIN' && (
                  <NavLink to="/admin" onClick={() => setMobileOpen(false)} className={mobileLinkClass}>
                    Admin Console
                  </NavLink>
                )}
              </>
            )}
          </nav>

          <div className="pt-6 border-t border-[var(--color-border)] space-y-2">
            {isAuthenticated ? (
              <button
                type="button"
                onClick={handleLogout}
                className="w-full flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-semibold text-[var(--color-danger)] bg-[var(--color-danger-soft)]"
              >
                <LogOut className="w-4 h-4" aria-hidden="true" />
                Log Out
              </button>
            ) : (
              <div className="grid grid-cols-2 gap-3">
                <Link
                  to="/login"
                  onClick={() => setMobileOpen(false)}
                  className="py-3 text-center rounded-xl text-sm font-semibold border border-[var(--color-border)] text-[var(--color-fg)]"
                >
                  Log In
                </Link>
                <Link
                  to="/register"
                  onClick={() => setMobileOpen(false)}
                  className="py-3 text-center rounded-xl text-sm font-semibold bg-[var(--color-primary)] text-white"
                >
                  Get Started
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
