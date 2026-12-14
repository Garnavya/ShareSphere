import React, { useState, useEffect, useContext, useCallback } from 'react';
import api from '../services/api';
import { AuthContext } from '../context/AuthContext';
import { useAlert } from '../context/AlertContext';
import { Truck, MapPin, KeyRound, CheckCircle2, Clock } from 'lucide-react';
import { Button, Badge, StatusBadge, EmptyState, Modal, Input } from '../components/common/UI';
import { DELIVERY_STATUS_META } from '../utils/constants';

export default function DeliveryPortal() {
  const { user } = useContext(AuthContext);
  const alert = useAlert();

  const [availableTasks, setAvailableTasks] = useState([]);
  const [myTasks, setMyTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('available');

  const [dropoffModal, setDropoffModal] = useState({ open: false, task: null });
  const [otp, setOtp] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const loadTasks = useCallback(async () => {
    setLoading(true);
    try {
      const [aRes, mRes] = await Promise.all([
        api.get('/deliveries/available'),
        api.get('/deliveries/mine')
      ]);
      setAvailableTasks(aRes.data.tasks || []);
      setMyTasks(mRes.data.tasks || []);
    } catch (err) {
      alert.error(err.response?.data?.message || 'Unable to load delivery tasks.');
    } finally {
      setLoading(false);
    }
  }, [alert]);

  useEffect(() => {
    loadTasks();
  }, [loadTasks]);

  const handleAcceptTask = async (taskId) => {
    try {
      await api.post(`/deliveries/${taskId}/accept`);
      alert.success('Delivery task assigned to you.');
      setTab('mine');
      loadTasks();
    } catch (err) {
      alert.error(err.response?.data?.message || 'Unable to claim task.');
    }
  };

  const handleAdvanceStatus = async (task, nextStatus) => {
    if (nextStatus === 'DELIVERED') {
      setDropoffModal({ open: true, task });
      return;
    }
    try {
      await api.patch(`/deliveries/${task.id}/status`, { status: nextStatus });
      alert.success(`Task marked ${nextStatus.replace('_', ' ')}.`);
      loadTasks();
    } catch (err) {
      alert.error(err.response?.data?.message || 'Could not update delivery status.');
    }
  };

  const handleConfirmDropoff = async (e) => {
    e.preventDefault();
    if (!dropoffModal.task) return;
    setSubmitting(true);
    try {
      await api.patch(`/deliveries/${dropoffModal.task.id}/status`, {
        status: 'DELIVERED',
        otp: otp.trim()
      });
      alert.success('Dropoff verified with OTP and task completed!');
      setDropoffModal({ open: false, task: null });
      setOtp('');
      loadTasks();
    } catch (err) {
      alert.error(err.response?.data?.message || 'Invalid OTP or dropoff error.');
    } finally {
      setSubmitting(false);
    }
  };

  const isApproved = user?.partnerStatus === 'APPROVED';

  return (
    <div className="w-full max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6 min-w-0">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[var(--color-fg)]">Delivery Partner Portal</h1>
          <p className="text-sm text-[var(--color-fg-muted)] mt-1">
            Claim campus pickup tasks, update transit status, and verify handovers with 6 digit codes.
          </p>
        </div>
        <Badge tone={isApproved ? 'emerald' : 'amber'}>
          Partner Status: {user?.partnerStatus || 'PENDING'}
        </Badge>
      </div>

      {!isApproved && (
        <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 text-sm flex items-start gap-3">
          <Clock className="w-5 h-5 mt-0.5 flex-shrink-0" aria-hidden="true" />
          <div>
            <p className="font-bold">Verification pending admin approval</p>
            <p className="text-xs mt-0.5">
              You can preview open delivery tasks now, and claiming tasks unlocks once an admin approves your partner profile.
            </p>
          </div>
        </div>
      )}

      <div className="flex gap-2">
        <Button
          variant={tab === 'available' ? 'primary' : 'secondary'}
          size="sm"
          onClick={() => setTab('available')}
        >
          Available Queue ({availableTasks.length})
        </Button>
        <Button
          variant={tab === 'mine' ? 'primary' : 'secondary'}
          size="sm"
          onClick={() => setTab('mine')}
        >
          My Assigned Tasks ({myTasks.length})
        </Button>
      </div>

      {loading ? (
        <div className="h-40 rounded-2xl bg-[var(--color-surface-muted)]" aria-busy="true" />
      ) : tab === 'available' ? (
        availableTasks.length === 0 ? (
          <EmptyState
            icon={Truck}
            title="No open delivery tasks right now"
            description="New tasks appear automatically when borrowers select Partner Delivery and an owner accepts."
          />
        ) : (
          <div className="space-y-4">
            {availableTasks.map((task) => (
              <div
                key={task.id}
                className="bg-[var(--color-surface)] p-5 rounded-2xl border border-[var(--color-border)] flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2">
                    <Badge tone={task.taskType === 'RETURN' ? 'amber' : 'blue'}>{task.taskType}</Badge>
                    <StatusBadge status={task.status} metaMap={DELIVERY_STATUS_META} />
                  </div>
                  <h2 className="text-base font-bold text-[var(--color-fg)]">{task.itemTitle}</h2>
                  <p className="text-xs text-[var(--color-fg-muted)] flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>
                      <strong>Pickup:</strong> {task.pickupAddress} → <strong>Dropoff:</strong> {task.dropoffAddress}
                    </span>
                  </p>
                </div>
                <Button disabled={!isApproved} onClick={() => handleAcceptTask(task.id)}>
                  Claim Task
                </Button>
              </div>
            ))}
          </div>
        )
      ) : myTasks.length === 0 ? (
        <EmptyState
          icon={CheckCircle2}
          title="No assigned tasks yet"
          description="Claim an open pickup from the Available Queue to start."
        />
      ) : (
        <div className="space-y-4">
          {myTasks.map((task) => (
            <div
              key={task.id}
              className="bg-[var(--color-surface)] p-5 rounded-2xl border border-[var(--color-border)] space-y-4"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <Badge tone={task.taskType === 'RETURN' ? 'amber' : 'blue'}>{task.taskType}</Badge>
                    <StatusBadge status={task.status} metaMap={DELIVERY_STATUS_META} />
                  </div>
                  <h2 className="text-base font-bold text-[var(--color-fg)]">{task.itemTitle}</h2>
                </div>

                <div className="flex flex-wrap gap-2">
                  {task.status === 'ASSIGNED' && (
                    <Button size="sm" onClick={() => handleAdvanceStatus(task, 'PICKED_UP')}>
                      Confirm Pickup
                    </Button>
                  )}
                  {task.status === 'PICKED_UP' && (
                    <Button size="sm" onClick={() => handleAdvanceStatus(task, 'IN_TRANSIT')}>
                      Mark In Transit
                    </Button>
                  )}
                  {task.status === 'IN_TRANSIT' && (
                    <Button variant="teal" size="sm" onClick={() => handleAdvanceStatus(task, 'DELIVERED')}>
                      <KeyRound className="w-3.5 h-3.5" aria-hidden="true" />
                      Verify Dropoff OTP
                    </Button>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs bg-[var(--color-bg)] p-3.5 rounded-xl border border-[var(--color-border)]">
                <div>
                  <span className="font-semibold text-[var(--color-fg)]">Pickup From:</span>{' '}
                  <span className="text-[var(--color-fg-muted)]">{task.pickupAddress}</span>
                  {task.lenderName && (
                    <div className="text-[var(--color-fg-subtle)] mt-0.5">
                      Owner: {task.lenderName} {task.lenderPhone ? `(${task.lenderPhone})` : ''}
                    </div>
                  )}
                </div>
                <div>
                  <span className="font-semibold text-[var(--color-fg)]">Deliver To:</span>{' '}
                  <span className="text-[var(--color-fg-muted)]">{task.dropoffAddress}</span>
                  {task.borrowerName && (
                    <div className="text-[var(--color-fg-subtle)] mt-0.5">
                      Borrower: {task.borrowerName} {task.borrowerPhone ? `(${task.borrowerPhone})` : ''}
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal
        open={dropoffModal.open}
        onClose={() => setDropoffModal({ open: false, task: null })}
        title="Confirm Dropoff with Recipient OTP"
        subtitle={dropoffModal.task?.itemTitle}
      >
        <form onSubmit={handleConfirmDropoff} className="space-y-4">
          <Input
            id="partner-dropoff-otp"
            label="6 Digit Handover OTP"
            required
            maxLength={6}
            inputMode="numeric"
            value={otp}
            onChange={(e) => setOtp(e.target.value)}
            placeholder="Ask recipient for 6 digit OTP"
            className="font-mono-data tracking-widest text-center text-lg"
          />
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setDropoffModal({ open: false, task: null })}>
              Cancel
            </Button>
            <Button type="submit" disabled={submitting}>
              {submitting ? 'Verifying...' : 'Complete Delivery'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
