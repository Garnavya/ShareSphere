const store = require('../data/store');
const OtpService = require('./otpService');

const ACTIVE_BOOKING_STATUSES = new Set([
  'CONFIRMED',
  'AWAITING_HANDOVER',
  'ACTIVE',
  'RETURN_REQUESTED',
  'RETURN_IN_PROGRESS'
]);

const DELIVERY_FEE_FLAT = 40.0;

function createHttpError(message, statusCode) {
  const err = new Error(message);
  err.statusCode = statusCode;
  return err;
}

class BookingService {
  static getActiveBookingStatuses() {
    return ACTIVE_BOOKING_STATUSES;
  }

  static hasOverlappingBooking(itemId, startDate, endDate, excludeBookingId = null) {
    const start = new Date(startDate);
    const end = new Date(endDate);
    return store.bookings.find((b) => {
      if (b.id === excludeBookingId) return false;
      if (b.itemId !== itemId || !ACTIVE_BOOKING_STATUSES.has(b.status)) {
        return false;
      }
      const existingStart = new Date(b.startDate);
      const existingEnd = new Date(b.endDate);
      return existingStart < end && existingEnd > start;
    });
  }

  static sanitizeBooking(booking) {
    if (!booking) return null;
    const { pickupOtp, returnOtp, ...safeBooking } = booking;
    return safeBooking;
  }

  static enrichBooking(booking) {
    const item = store.items.find((entry) => entry.id === booking.itemId);
    const owner = item ? store.users.find((u) => u.id === item.ownerId) : null;
    const borrower = store.users.find((u) => u.id === booking.borrowerId);
    const deliveries = store.deliveries.filter((d) => d.bookingId === booking.id);
    const reviews = store.reviews.filter((r) => r.bookingId === booking.id);

    return {
      ...this.sanitizeBooking(booking),
      item: item
        ? {
            id: item.id,
            title: item.title,
            category: item.category,
            condition: item.condition,
            dailyRate: item.dailyRate,
            securityDeposit: item.securityDeposit,
            isFree: item.isFree,
            address: item.address,
            images: item.images,
            ownerId: item.ownerId,
            owner: owner
              ? {
                  id: owner.id,
                  name: owner.name,
                  phone: owner.phone,
                  rating: owner.rating,
                  address: owner.address
                }
              : null
          }
        : null,
      borrower: borrower
        ? {
            id: borrower.id,
            name: borrower.name,
            phone: borrower.phone,
            rating: borrower.rating,
            address: borrower.address
          }
        : null,
      deliveries,
      reviews
    };
  }

  static async createBooking({ itemId, borrowerId, startDate, endDate, fulfillmentType, deliveryAddress, notes }) {
    const start = new Date(startDate);
    const end = new Date(endDate);

    if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
      throw createHttpError('Valid startDate and endDate are required.', 400);
    }

    const startOfToday = new Date();
    startOfToday.setUTCHours(0, 0, 0, 0);
    if (start < startOfToday) {
      throw createHttpError('Start date cannot be in the past.', 400);
    }

    if (start >= end) {
      throw createHttpError('End date must be strictly after start date.', 400);
    }

    const item = store.items.find((entry) => entry.id === itemId && !entry.isRemoved);
    if (!item || !item.isAvailable) {
      throw createHttpError('Item is currently not available for borrowing.', 404);
    }

    if (item.ownerId === borrowerId) {
      throw createHttpError('You cannot borrow your own item.', 400);
    }

    const mode = fulfillmentType === 'DELIVERY' ? 'DELIVERY' : 'SELF_PICKUP';
    const borrower = store.users.find((u) => u.id === borrowerId);
    const resolvedDeliveryAddress = mode === 'DELIVERY'
      ? (deliveryAddress?.trim() || borrower?.address || '')
      : null;

    if (mode === 'DELIVERY' && !resolvedDeliveryAddress) {
      throw createHttpError('A delivery address is required for delivery fulfillment.', 400);
    }

    if (this.hasOverlappingBooking(itemId, start, end)) {
      throw createHttpError('Requested dates overlap with an existing confirmed booking.', 409);
    }

    const diffTime = Math.abs(end - start);
    const diffDays = Math.max(1, Math.ceil(diffTime / (1000 * 60 * 60 * 24)));
    const dailyRate = item.isFree ? 0 : Number(item.dailyRate);
    const deliveryFee = mode === 'DELIVERY' ? DELIVERY_FEE_FLAT : 0;
    const totalAmount = diffDays * dailyRate + deliveryFee;

    const nowIso = new Date().toISOString();
    const newBooking = {
      id: store.generateId(),
      itemId,
      lenderId: item.ownerId,
      borrowerId,
      startDate: start.toISOString(),
      endDate: end.toISOString(),
      totalDays: diffDays,
      dailyRate,
      deliveryFee,
      securityDeposit: Number(item.securityDeposit || 0),
      totalAmount,
      status: 'PENDING',
      fulfillmentType: mode,
      deliveryAddress: resolvedDeliveryAddress,
      notes: notes?.trim() || '',
      pickupOtp: null,
      returnOtp: null,
      preConditionNotes: '',
      preConditionImageUrl: '',
      postConditionNotes: '',
      postConditionImageUrl: '',
      handoverEvents: [],
      createdAt: nowIso,
      updatedAt: nowIso
    };

    store.bookings.push(newBooking);

    store.addNotification({
      userId: item.ownerId,
      title: 'New borrow request',
      message: `${borrower?.name || 'A member'} requested "${item.title}" for ${diffDays} day(s).`,
      type: 'BOOKING_REQUEST',
      link: '/dashboard?tab=incoming'
    });

    return {
      ...this.sanitizeBooking(newBooking),
      item: {
        id: item.id,
        title: item.title,
        dailyRate: item.dailyRate,
        isFree: item.isFree,
        address: item.address
      }
    };
  }

  static async respondToBooking({ bookingId, actorId, action }) {
    const booking = store.bookings.find((b) => b.id === bookingId);
    if (!booking) {
      throw createHttpError('Booking not found.', 404);
    }

    const item = store.items.find((entry) => entry.id === booking.itemId);
    if (!item || item.ownerId !== actorId) {
      throw createHttpError('Only the item owner can respond to this booking request.', 403);
    }

    if (booking.status !== 'PENDING') {
      throw createHttpError(`Cannot ${action} a booking that is ${booking.status}.`, 400);
    }

    if (action === 'ACCEPT') {
      if (this.hasOverlappingBooking(booking.itemId, booking.startDate, booking.endDate, booking.id)) {
        throw createHttpError('Cannot accept: dates now overlap with another confirmed booking.', 409);
      }

      const { rawOtp, hashedOtp } = await OtpService.generateOtp();
      booking.status = 'AWAITING_HANDOVER';
      booking.pickupOtp = hashedOtp;
      booking.updatedAt = new Date().toISOString();
      booking.handoverEvents.push({
        id: store.generateId(),
        eventType: 'BOOKING_ACCEPTED',
        actorId,
        createdAt: booking.updatedAt
      });

      let deliveryTask = null;
      if (booking.fulfillmentType === 'DELIVERY') {
        deliveryTask = {
          id: store.generateId(),
          bookingId: booking.id,
          partnerId: null,
          taskType: 'OUTBOUND',
          pickupAddress: item.address,
          dropoffAddress: booking.deliveryAddress,
          status: 'AVAILABLE',
          pickupConfirmedAt: null,
          dropoffConfirmedAt: null,
          proofImageUrl: null,
          notes: booking.notes || '',
          createdAt: booking.updatedAt,
          updatedAt: booking.updatedAt
        };
        store.deliveries.push(deliveryTask);
      }

      store.addNotification({
        userId: booking.borrowerId,
        title: 'Borrow request accepted',
        message: `Your request for "${item.title}" was accepted. Pickup OTP: ${rawOtp}`,
        type: 'BOOKING_ACCEPTED',
        link: '/dashboard?tab=borrowings'
      });

      return {
        booking: this.enrichBooking(booking),
        pickupOtpPreview: rawOtp,
        deliveryTask
      };
    }

    if (action === 'REJECT') {
      booking.status = 'REJECTED';
      booking.updatedAt = new Date().toISOString();
      booking.handoverEvents.push({
        id: store.generateId(),
        eventType: 'BOOKING_REJECTED',
        actorId,
        createdAt: booking.updatedAt
      });

      store.addNotification({
        userId: booking.borrowerId,
        title: 'Borrow request declined',
        message: `Your request for "${item.title}" was declined by the owner.`,
        type: 'BOOKING_REJECTED',
        link: '/dashboard?tab=borrowings'
      });

      return { booking: this.enrichBooking(booking) };
    }

    throw createHttpError("Invalid action. Use 'ACCEPT' or 'REJECT'.", 400);
  }

  static cancelBooking({ bookingId, actorId }) {
    const booking = store.bookings.find((b) => b.id === bookingId);
    if (!booking) {
      throw createHttpError('Booking not found.', 404);
    }

    if (booking.borrowerId !== actorId) {
      throw createHttpError('Only the borrower can cancel this booking request.', 403);
    }

    if (!['PENDING', 'AWAITING_HANDOVER'].includes(booking.status)) {
      throw createHttpError(`Cannot cancel a booking that is ${booking.status}.`, 400);
    }

    const nowIso = new Date().toISOString();
    booking.status = 'CANCELLED';
    booking.pickupOtp = null;
    booking.updatedAt = nowIso;
    booking.handoverEvents.push({
      id: store.generateId(),
      eventType: 'BOOKING_CANCELLED',
      actorId,
      createdAt: nowIso
    });

    store.deliveries
      .filter((d) => d.bookingId === booking.id && d.taskType === 'OUTBOUND' && !['DELIVERED', 'FAILED'].includes(d.status))
      .forEach((d) => {
        d.status = 'CANCELLED';
        d.updatedAt = nowIso;
      });

    const item = store.items.find((entry) => entry.id === booking.itemId);
    if (item) {
      store.addNotification({
        userId: item.ownerId,
        title: 'Booking cancelled',
        message: `The borrow request for "${item.title}" was cancelled by the borrower.`,
        type: 'BOOKING_CANCELLED',
        link: '/dashboard?tab=incoming'
      });
    }

    return this.enrichBooking(booking);
  }

  static async verifyHandoverOtp({ bookingId, actorId, actorRole, otp, stage, conditionNotes, conditionImageUrl }) {
    const booking = store.bookings.find((b) => b.id === bookingId);
    if (!booking) {
      throw createHttpError('Booking not found.', 404);
    }

    const item = store.items.find((entry) => entry.id === booking.itemId);
    const assignedDelivery = store.deliveries.find(
      (d) =>
        d.bookingId === booking.id &&
        d.taskType === (stage === 'RETURN' ? 'RETURN' : 'OUTBOUND') &&
        d.partnerId === actorId
    );

    const isOwner = item && item.ownerId === actorId;
    const isBorrower = booking.borrowerId === actorId;
    const isAssignedPartner = Boolean(assignedDelivery) && actorRole === 'DELIVERY_PARTNER';

    if (stage === 'PICKUP') {
      if (!isOwner && !isAssignedPartner) {
        throw createHttpError('Only the item owner or assigned delivery partner can verify pickup OTP.', 403);
      }

      if (booking.status !== 'AWAITING_HANDOVER') {
        throw createHttpError('Booking is not awaiting handover.', 400);
      }

      const isValid = await OtpService.verifyOtp(otp, booking.pickupOtp);
      if (!isValid) {
        throw createHttpError('Invalid or expired Pickup OTP.', 400);
      }

      const nowIso = new Date().toISOString();
      booking.status = 'ACTIVE';
      booking.pickupOtp = null;
      if (conditionNotes) booking.preConditionNotes = String(conditionNotes).trim();
      if (conditionImageUrl) booking.preConditionImageUrl = String(conditionImageUrl).trim();
      booking.updatedAt = nowIso;
      booking.handoverEvents.push({
        id: store.generateId(),
        eventType: 'PICKUP_CONFIRMED',
        actorId,
        conditionNotes: booking.preConditionNotes,
        conditionImageUrl: booking.preConditionImageUrl,
        createdAt: nowIso
      });

      if (assignedDelivery && assignedDelivery.status !== 'DELIVERED') {
        assignedDelivery.status = 'DELIVERED';
        assignedDelivery.dropoffConfirmedAt = nowIso;
        assignedDelivery.updatedAt = nowIso;
      }

      store.addNotification({
        userId: booking.borrowerId,
        title: 'Handover confirmed',
        message: `"${item?.title || 'Item'}" pickup is confirmed. Your rental is now active.`,
        type: 'BOOKING_ACTIVE',
        link: '/dashboard?tab=borrowings'
      });

      return this.enrichBooking(booking);
    }

    if (stage === 'RETURN') {
      if (!isOwner && !isBorrower && !isAssignedPartner) {
        throw createHttpError('Not authorized to verify return for this booking.', 403);
      }
      if (!isOwner) {
        throw createHttpError('Only the item owner can verify the final return OTP and close the booking.', 403);
      }
      if (!['RETURN_REQUESTED', 'RETURN_IN_PROGRESS'].includes(booking.status)) {
        throw createHttpError('Booking is not awaiting return confirmation.', 400);
      }

      const isValid = await OtpService.verifyOtp(otp, booking.returnOtp);
      if (!isValid) {
        throw createHttpError('Invalid or expired Return OTP.', 400);
      }

      const nowIso = new Date().toISOString();
      booking.status = 'COMPLETED';
      booking.returnOtp = null;
      if (conditionNotes) booking.postConditionNotes = String(conditionNotes).trim();
      if (conditionImageUrl) booking.postConditionImageUrl = String(conditionImageUrl).trim();
      booking.updatedAt = nowIso;
      booking.handoverEvents.push({
        id: store.generateId(),
        eventType: 'RETURN_CONFIRMED',
        actorId,
        conditionNotes: booking.postConditionNotes,
        conditionImageUrl: booking.postConditionImageUrl,
        createdAt: nowIso
      });

      const returnDelivery = store.deliveries.find(
        (d) => d.bookingId === booking.id && d.taskType === 'RETURN' && d.status !== 'DELIVERED'
      );
      if (returnDelivery) {
        returnDelivery.status = 'DELIVERED';
        returnDelivery.dropoffConfirmedAt = nowIso;
        returnDelivery.updatedAt = nowIso;
      }

      store.addNotification({
        userId: booking.borrowerId,
        title: 'Return confirmed & completed',
        message: `Return for "${item?.title || 'Item'}" is complete. You can now leave a review.`,
        type: 'BOOKING_COMPLETED',
        link: '/dashboard?tab=borrowings'
      });

      return this.enrichBooking(booking);
    }

    throw createHttpError('Invalid handover stage requested.', 400);
  }

  static async requestReturn({ bookingId, actorId, returnMethod, pickupAddress }) {
    const booking = store.bookings.find((b) => b.id === bookingId);
    if (!booking) {
      throw createHttpError('Booking not found.', 404);
    }

    if (booking.borrowerId !== actorId) {
      throw createHttpError('Only the borrower can initiate a return.', 403);
    }

    if (booking.status !== 'ACTIVE') {
      throw createHttpError(`Cannot request return for a booking in ${booking.status} state.`, 400);
    }

    const item = store.items.find((entry) => entry.id === booking.itemId);
    const borrower = store.users.find((u) => u.id === booking.borrowerId);
    const method = returnMethod === 'DELIVERY' ? 'DELIVERY' : 'SELF_RETURN';
    const { rawOtp, hashedOtp } = await OtpService.generateOtp();
    const nowIso = new Date().toISOString();

    booking.status = 'RETURN_REQUESTED';
    booking.returnMethod = method;
    booking.returnOtp = hashedOtp;
    booking.updatedAt = nowIso;
    booking.handoverEvents.push({
      id: store.generateId(),
      eventType: 'RETURN_REQUESTED',
      actorId,
      createdAt: nowIso
    });

    let returnDeliveryTask = null;
    if (method === 'DELIVERY') {
      const origin = pickupAddress?.trim() || booking.deliveryAddress || borrower?.address;
      if (!origin) {
        throw createHttpError('Pickup address is required for return delivery.', 400);
      }
      returnDeliveryTask = {
        id: store.generateId(),
        bookingId: booking.id,
        partnerId: null,
        taskType: 'RETURN',
        pickupAddress: origin,
        dropoffAddress: item?.address || 'Owner address',
        status: 'AVAILABLE',
        pickupConfirmedAt: null,
        dropoffConfirmedAt: null,
        proofImageUrl: null,
        notes: 'Scheduled return pickup',
        createdAt: nowIso,
        updatedAt: nowIso
      };
      store.deliveries.push(returnDeliveryTask);
    }

    if (item) {
      store.addNotification({
        userId: item.ownerId,
        title: 'Return requested',
        message: `${borrower?.name || 'Borrower'} requested return (${method === 'DELIVERY' ? 'Delivery Partner' : 'Self Return'}) for "${item.title}".`,
        type: 'RETURN_REQUESTED',
        link: '/dashboard?tab=incoming'
      });
    }

    return {
      booking: this.enrichBooking(booking),
      returnOtpPreview: rawOtp,
      returnDeliveryTask
    };
  }
}

module.exports = BookingService;
