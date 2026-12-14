const store = require('../data/store');
const OtpService = require('../services/otpService');

const ALLOWED_TRANSITIONS = {
  ASSIGNED: new Set(['PICKED_UP', 'FAILED']),
  PICKED_UP: new Set(['IN_TRANSIT', 'FAILED']),
  IN_TRANSIT: new Set(['DELIVERED', 'FAILED'])
};

function enrichTask(task) {
  const booking = store.bookings.find((b) => b.id === task.bookingId);
  const item = booking ? store.items.find((i) => i.id === booking.itemId) : null;
  const borrower = booking ? store.users.find((u) => u.id === booking.borrowerId) : null;
  const lender = item ? store.users.find((u) => u.id === item.ownerId) : null;
  const partner = task.partnerId ? store.users.find((u) => u.id === task.partnerId) : null;

  return {
    ...task,
    itemTitle: item?.title || 'Shared Item',
    itemImage: item?.images?.[0]?.url || null,
    borrowerName: borrower?.name || null,
    borrowerPhone: borrower?.phone || null,
    lenderName: lender?.name || null,
    lenderPhone: lender?.phone || null,
    partnerName: partner?.name || null,
    bookingStatus: booking?.status || null
  };
}

exports.getAvailableTasks = (req, res, next) => {
  try {
    const tasks = store.deliveries
      .filter((t) => t.status === 'AVAILABLE')
      .slice()
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .map(enrichTask);

    res.status(200).json({ success: true, count: tasks.length, tasks });
  } catch (error) {
    next(error);
  }
};

exports.getMyTasks = (req, res, next) => {
  try {
    const tasks = store.deliveries
      .filter((t) => t.partnerId === req.user.id)
      .slice()
      .sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt))
      .map(enrichTask);

    res.status(200).json({ success: true, count: tasks.length, tasks });
  } catch (error) {
    next(error);
  }
};

exports.acceptTask = (req, res, next) => {
  try {
    const partner = store.users.find((u) => u.id === req.user.id);
    if (!partner || partner.partnerStatus !== 'APPROVED') {
      return res.status(403).json({
        success: false,
        message: 'Your delivery partner profile must be approved by an admin before claiming tasks.'
      });
    }

    const { id } = req.params;
    const task = store.deliveries.find((t) => t.id === id);
    if (!task) {
      return res.status(404).json({ success: false, message: 'Delivery task not found.' });
    }

    if (task.status !== 'AVAILABLE' || task.partnerId) {
      return res.status(409).json({ success: false, message: 'This delivery task has already been claimed.' });
    }

    const nowIso = new Date().toISOString();
    task.partnerId = req.user.id;
    task.status = 'ASSIGNED';
    task.updatedAt = nowIso;

    const booking = store.bookings.find((b) => b.id === task.bookingId);
    const item = booking ? store.items.find((i) => i.id === booking.itemId) : null;
    if (booking) {
      if (task.taskType === 'RETURN' && booking.status === 'RETURN_REQUESTED') {
        booking.status = 'RETURN_IN_PROGRESS';
        booking.updatedAt = nowIso;
      }
      store.addNotification({
        userId: booking.borrowerId,
        title: 'Delivery partner assigned',
        message: `${partner.name} accepted the ${task.taskType.toLowerCase()} delivery for "${item?.title || 'your item'}".`,
        type: 'DELIVERY_ASSIGNED',
        link: '/dashboard?tab=borrowings'
      });
      if (item) {
        store.addNotification({
          userId: item.ownerId,
          title: 'Delivery partner assigned',
          message: `${partner.name} will handle the ${task.taskType.toLowerCase()} delivery for "${item.title}".`,
          type: 'DELIVERY_ASSIGNED',
          link: '/dashboard?tab=incoming'
        });
      }
    }

    res.status(200).json({
      success: true,
      message: 'Delivery task accepted.',
      task: enrichTask(task)
    });
  } catch (error) {
    next(error);
  }
};

exports.updateTaskStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status, otp, proofImageUrl, notes } = req.body;

    const task = store.deliveries.find((t) => t.id === id);
    if (!task) {
      return res.status(404).json({ success: false, message: 'Delivery task not found.' });
    }

    if (task.partnerId !== req.user.id) {
      return res.status(403).json({ success: false, message: 'You can only update tasks assigned to you.' });
    }

    const allowedNext = ALLOWED_TRANSITIONS[task.status];
    if (!allowedNext || !allowedNext.has(status)) {
      return res.status(400).json({
        success: false,
        message: `Invalid delivery transition from ${task.status} to ${status}.`
      });
    }

    const booking = store.bookings.find((b) => b.id === task.bookingId);
    const item = booking ? store.items.find((i) => i.id === booking.itemId) : null;
    const nowIso = new Date().toISOString();

    if (status === 'DELIVERED') {
      if (!booking) {
        return res.status(404).json({ success: false, message: 'Linked booking not found.' });
      }
      if (task.taskType === 'OUTBOUND') {
        const isValid = await OtpService.verifyOtp(otp, booking.pickupOtp);
        if (!isValid) {
          return res.status(400).json({ success: false, message: 'Valid handover OTP from recipient is required to confirm drop-off.' });
        }
        booking.status = 'ACTIVE';
        booking.pickupOtp = null;
        booking.updatedAt = nowIso;
        booking.handoverEvents.push({
          id: store.generateId(),
          eventType: 'DELIVERY_DROPOFF_CONFIRMED',
          actorId: req.user.id,
          createdAt: nowIso
        });
      } else if (task.taskType === 'RETURN') {
        const isValid = await OtpService.verifyOtp(otp, booking.returnOtp);
        if (!isValid) {
          return res.status(400).json({ success: false, message: 'Valid return OTP is required to confirm return drop-off.' });
        }
        booking.status = 'COMPLETED';
        booking.returnOtp = null;
        booking.updatedAt = nowIso;
        booking.handoverEvents.push({
          id: store.generateId(),
          eventType: 'RETURN_DELIVERY_CONFIRMED',
          actorId: req.user.id,
          createdAt: nowIso
        });
      }
      task.dropoffConfirmedAt = nowIso;
    }

    if (status === 'PICKED_UP') {
      task.pickupConfirmedAt = nowIso;
    }

    task.status = status;
    if (proofImageUrl !== undefined) task.proofImageUrl = proofImageUrl;
    if (notes !== undefined) task.notes = String(notes).trim();
    task.updatedAt = nowIso;

    if (booking) {
      const targetUsers = [booking.borrowerId, item?.ownerId].filter(Boolean);
      targetUsers.forEach((uid) => {
        store.addNotification({
          userId: uid,
          title: `Delivery ${status.toLowerCase().replace('_', ' ')}`,
          message: `Task (${task.taskType}) for "${item?.title || 'item'}" is now ${status.replace('_', ' ')}.`,
          type: 'DELIVERY_UPDATE',
          link: '/dashboard'
        });
      });
    }

    res.status(200).json({
      success: true,
      message: `Delivery task updated to ${status}.`,
      task: enrichTask(task)
    });
  } catch (error) {
    next(error);
  }
};
