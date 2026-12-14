import React, { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import api from '../services/api';
import { useAlert } from '../context/AlertContext';
import { ShieldCheck, Users, Package, Flag, ScrollText } from 'lucide-react';
import { Button, Badge, EmptyState } from '../components/common/UI';
import { formatShortDate } from '../utils/constants';

export default function AdminDashboard() {
  const alert = useAlert();
  const [searchParams, setSearchParams] = useSearchParams();
  const activeTab = searchParams.get('tab') || 'users';

  const [metrics, setMetrics] = useState(null);
  const [users, setUsers] = useState([]);
  const [listings, setListings] = useState([]);
  const [reports, setReports] = useState([]);
  const [auditLogs, setAuditLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [mRes, uRes, lRes, rRes, aRes] = await Promise.all([
        api.get('/admin/analytics'),
        api.get('/admin/users'),
        api.get('/admin/listings'),
        api.get('/admin/reports'),
        api.get('/admin/audit-logs')
      ]);
      setMetrics(mRes.data.metrics);
      setUsers(uRes.data.users || []);
      setListings(lRes.data.listings || []);
      setReports(rRes.data.reports || []);
      setAuditLogs(aRes.data.logs || []);
    } catch (err) {
      alert.error(err.response?.data?.message || 'Unable to load admin console.');
    } finally {
      setLoading(false);
    }
  }, [alert]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const setTab = (tab) => setSearchParams({ tab }, { replace: true });

  const handleUserUpdate = async (userId, payload) => {
    try {
      await api.patch(`/admin/users/${userId}/status`, payload);
      alert.success('Account status updated.');
      loadAll();
    } catch (err) {
      alert.error(err.response?.data?.message || 'Failed to update user.');
    }
  };

  const handleListingModerate = async (itemId, payload) => {
    try {
      await api.patch(`/admin/listings/${itemId}/moderate`, payload);
      alert.success('Listing moderation updated.');
      loadAll();
    } catch (err) {
      alert.error(err.response?.data?.message || 'Failed to update listing.');
    }
  };

  const handleReportResolve = async (reportId, status) => {
    try {
      await api.patch(`/admin/reports/${reportId}`, {
        status,
        adminNote: `Marked ${status} by moderation console.`
      });
      alert.success(`Report marked ${status}.`);
      loadAll();
    } catch (err) {
      alert.error(err.response?.data?.message || 'Failed to update report.');
    }
  };

  return (
    <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 min-w-0">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-[var(--color-fg)] flex items-center gap-2.5">
          <ShieldCheck className="w-7 h-7 text-[var(--color-primary)]" aria-hidden="true" />
          Admin Governance Console
        </h1>
        <p className="text-sm text-[var(--color-fg-muted)] mt-1">
          Verify delivery partners, moderate listings, resolve community reports, and review audit logs.
        </p>
      </div>

      {metrics && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-[var(--color-surface)] p-4 rounded-2xl border border-[var(--color-border)]">
            <p className="text-xs font-semibold text-[var(--color-fg-muted)]">Registered Users</p>
            <p className="text-2xl font-bold font-mono-data mt-1">{metrics.totalUsers}</p>
          </div>
          <div className="bg-[var(--color-surface)] p-4 rounded-2xl border border-[var(--color-border)]">
            <p className="text-xs font-semibold text-[var(--color-fg-muted)]">Active Listings</p>
            <p className="text-2xl font-bold font-mono-data text-[var(--color-primary)] mt-1">
              {metrics.activeListings}
            </p>
          </div>
          <div className="bg-[var(--color-surface)] p-4 rounded-2xl border border-[var(--color-border)]">
            <p className="text-xs font-semibold text-[var(--color-fg-muted)]">Active Bookings</p>
            <p className="text-2xl font-bold font-mono-data text-[var(--color-secondary)] mt-1">
              {metrics.activeBookings}
            </p>
          </div>
          <div className="bg-[var(--color-surface)] p-4 rounded-2xl border border-[var(--color-border)]">
            <p className="text-xs font-semibold text-[var(--color-fg-muted)]">Open Reports</p>
            <p className="text-2xl font-bold font-mono-data text-[var(--color-accent)] mt-1">
              {metrics.openReports}
            </p>
          </div>
        </div>
      )}

      <div className="flex flex-wrap gap-2 border-b border-[var(--color-border)] pb-3">
        {[
          { key: 'users', label: `Users (${users.length})`, icon: Users },
          { key: 'listings', label: `Listings (${listings.length})`, icon: Package },
          { key: 'reports', label: `Reports (${reports.length})`, icon: Flag },
          { key: 'audit', label: `Audit Log (${auditLogs.length})`, icon: ScrollText }
        ].map((t) => {
          const Icon = t.icon;
          const active = activeTab === t.key;
          return (
            <button
              key={t.key}
              type="button"
              onClick={() => setTab(t.key)}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold ui-transition ${
                active
                  ? 'bg-[var(--color-primary)] text-white'
                  : 'bg-[var(--color-surface)] text-[var(--color-fg-muted)] border border-[var(--color-border)]'
              }`}
            >
              <Icon className="w-4 h-4" aria-hidden="true" />
              {t.label}
            </button>
          );
        })}
      </div>

      {loading ? (
        <div className="h-48 rounded-2xl bg-[var(--color-surface-muted)]" aria-busy="true" />
      ) : activeTab === 'users' ? (
        <div className="bg-[var(--color-surface)] rounded-2xl border border-[var(--color-border)] overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-[var(--color-bg)] border-b border-[var(--color-border)] text-xs uppercase text-[var(--color-fg-muted)]">
              <tr>
                <th className="px-4 py-3">Member</th>
                <th className="px-4 py-3">Role</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--color-surface-muted)]">
              {users.map((u) => (
                <tr key={u.id}>
                  <td className="px-4 py-3">
                    <div className="font-semibold text-[var(--color-fg)]">{u.name}</div>
                    <div className="text-xs text-[var(--color-fg-subtle)]">{u.email}</div>
                  </td>
                  <td className="px-4 py-3">
                    <Badge tone={u.role === 'ADMIN' ? 'blue' : u.role === 'DELIVERY_PARTNER' ? 'amber' : 'slate'}>
                      {u.role}
                    </Badge>
                    {u.role === 'DELIVERY_PARTNER' && (
                      <span className="ml-2 text-xs text-[var(--color-fg-muted)]">({u.partnerStatus})</span>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <Badge tone={u.isActive ? 'emerald' : 'red'}>
                      {u.isActive ? 'Active' : 'Suspended'}
                    </Badge>
                  </td>
                  <td className="px-4 py-3 text-right space-x-2">
                    {u.role === 'DELIVERY_PARTNER' && u.partnerStatus !== 'APPROVED' && (
                      <Button
                        size="sm"
                        variant="teal"
                        onClick={() => handleUserUpdate(u.id, { partnerStatus: 'APPROVED' })}
                      >
                        Approve Partner
                      </Button>
                    )}
                    {u.role !== 'ADMIN' && (
                      <Button
                        size="sm"
                        variant={u.isActive ? 'danger' : 'secondary'}
                        onClick={() => handleUserUpdate(u.id, { isActive: !u.isActive })}
                      >
                        {u.isActive ? 'Suspend' : 'Reactivate'}
                      </Button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : activeTab === 'listings' ? (
        <div className="space-y-3">
          {listings.map((item) => (
            <div
              key={item.id}
              className="bg-[var(--color-surface)] p-4 rounded-2xl border border-[var(--color-border)] flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            >
              <div>
                <div className="flex items-center gap-2">
                  <Badge tone={item.isRemoved ? 'red' : item.isAvailable ? 'emerald' : 'amber'}>
                    {item.isRemoved ? 'Removed' : item.isAvailable ? 'Active' : 'Paused'}
                  </Badge>
                  <span className="text-xs text-[var(--color-fg-muted)]">{item.category}</span>
                </div>
                <h2 className="font-bold text-sm text-[var(--color-fg)] mt-1">{item.title}</h2>
                <p className="text-xs text-[var(--color-fg-subtle)]">Owner: {item.ownerName}</p>
              </div>
              <div className="flex gap-2">
                {!item.isRemoved && (
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => handleListingModerate(item.id, { isAvailable: !item.isAvailable })}
                  >
                    {item.isAvailable ? 'Pause' : 'Restore'}
                  </Button>
                )}
                {!item.isRemoved && (
                  <Button
                    size="sm"
                    variant="danger"
                    onClick={() => handleListingModerate(item.id, { isRemoved: true, reason: 'Admin moderation' })}
                  >
                    Remove
                  </Button>
                )}
              </div>
            </div>
          ))}
        </div>
      ) : activeTab === 'reports' ? (
        reports.length === 0 ? (
          <EmptyState
            icon={Flag}
            title="No reports filed"
            description="Community reports on listings or bookings will appear here for moderation."
          />
        ) : (
          <div className="space-y-3">
            {reports.map((r) => (
              <div
                key={r.id}
                className="bg-[var(--color-surface)] p-5 rounded-2xl border border-[var(--color-border)] flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <Badge tone={r.status === 'RESOLVED' ? 'emerald' : 'amber'}>{r.status}</Badge>
                    <span className="text-xs font-bold text-[var(--color-fg)]">{r.reason}</span>
                  </div>
                  <p className="text-sm text-[var(--color-fg-muted)]">{r.description}</p>
                  <p className="text-xs text-[var(--color-fg-subtle)]">
                    Filed by {r.reporterName} {r.itemTitle ? `· Item: ${r.itemTitle}` : ''} ·{' '}
                    {formatShortDate(r.createdAt)}
                  </p>
                </div>
                {r.status !== 'RESOLVED' && (
                  <div className="flex gap-2">
                    <Button size="sm" variant="teal" onClick={() => handleReportResolve(r.id, 'RESOLVED')}>
                      Mark Resolved
                    </Button>
                    <Button size="sm" variant="secondary" onClick={() => handleReportResolve(r.id, 'DISMISSED')}>
                      Dismiss
                    </Button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )
      ) : auditLogs.length === 0 ? (
        <EmptyState
          icon={ScrollText}
          title="No audit events recorded yet"
          description="Sensitive moderation and account status actions are logged automatically."
        />
      ) : (
        <div className="bg-[var(--color-surface)] rounded-2xl border border-[var(--color-border)] overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[var(--color-bg)] border-b border-[var(--color-border)] uppercase text-[var(--color-fg-muted)]">
              <tr>
                <th className="px-4 py-3">Timestamp</th>
                <th className="px-4 py-3">Actor</th>
                <th className="px-4 py-3">Action</th>
                <th className="px-4 py-3">Target</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--color-surface-muted)]">
              {auditLogs.map((log) => (
                <tr key={log.id}>
                  <td className="px-4 py-3 font-mono-data">{formatShortDate(log.createdAt)}</td>
                  <td className="px-4 py-3 font-semibold">{log.actorName}</td>
                  <td className="px-4 py-3 font-mono-data">{log.action}</td>
                  <td className="px-4 py-3 font-mono-data">
                    {log.entityType} ({log.entityId})
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
