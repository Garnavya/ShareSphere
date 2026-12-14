const store = require('../data/store');
const BookingService = require('../services/bookingService');

exports.requestBooking = async (req, res, next) => {
  try {
    const { itemId, startDate, endDate, fulfillmentType, deliveryAddress, notes } = req.body;

    if (!itemId || !startDate || !endDate) {
      return res.status(400).json({ success: false, message: 'Item ID, start date, and end date are required.' });
    }

    const booking = await BookingService.createBooking({
      itemId,
      borrowerId: req.user.id,
      startDate,
      endDate,
      fulfillmentType,
      deliveryAddress,
      notes
    });

    res.status(201).json({
      success: true,
      message: 'Borrow request submitted successfully and awaiting lender approval.',
      booking
    });
  } catch (error) {
    next(error);
  }
};

exports.respondToBooking = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { action } = req.body;

    const result = await BookingService.respondToBooking({
      bookingId: id,
      actorId: req.user.id,
      action
    });

    res.status(200).json({
      success: true,
      message: action === 'ACCEPT'
        ? 'Booking request accepted. Handover OTP generated.'
        : 'Booking request rejected.',
      ...result
    });
  } catch (error) {
    next(error);
  }
};

exports.cancelBooking = (req, res, next) => {
  try {
    const { id } = req.params;
    const booking = BookingService.cancelBooking({
      bookingId: id,
      actorId: req.user.id
    });

    res.status(200).json({
      success: true,
      message: 'Booking cancelled successfully.',
      booking
    });
  } catch (error) {
    next(error);
  }
};

exports.requestReturn = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { returnMethod, pickupAddress } = req.body;

    const result = await BookingService.requestReturn({
      bookingId: id,
      actorId: req.user.id,
      returnMethod,
      pickupAddress
    });

    res.status(200).json({
      success: true,
      message: 'Return initiated. Share the return OTP upon handover.',
      ...result
    });
  } catch (error) {
    next(error);
  }
};

exports.verifyHandoverOtp = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { otp, stage, conditionNotes, conditionImageUrl } = req.body;

    const booking = await BookingService.verifyHandoverOtp({
      bookingId: id,
      actorId: req.user.id,
      actorRole: req.user.role,
      otp,
      stage,
      conditionNotes,
      conditionImageUrl
    });

    res.status(200).json({
      success: true,
      message: stage === 'PICKUP'
        ? 'Pickup verified successfully. Booking is now ACTIVE.'
        : 'Return verified successfully. Booking is now COMPLETED.',
      booking
    });
  } catch (error) {
    next(error);
  }
};

exports.getMyBorrowings = (req, res, next) => {
  try {
    const bookings = store.bookings
      .filter((b) => b.borrowerId === req.user.id)
      .slice()
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .map((booking) => BookingService.enrichBooking(booking));

    res.status(200).json({ success: true, count: bookings.length, bookings });
  } catch (error) {
    next(error);
  }
};

exports.getIncomingRequests = (req, res, next) => {
  try {
    const myItemIds = new Set(
      store.items.filter((item) => item.ownerId === req.user.id).map((item) => item.id)
    );

    const bookings = store.bookings
      .filter((b) => myItemIds.has(b.itemId))
      .slice()
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .map((booking) => BookingService.enrichBooking(booking));

    res.status(200).json({ success: true, count: bookings.length, bookings });
  } catch (error) {
    next(error);
  }
};

exports.getBookingById = (req, res, next) => {
  try {
    const { id } = req.params;
    const booking = store.bookings.find((b) => b.id === id);
    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found.' });
    }

    const item = store.items.find((entry) => entry.id === booking.itemId);
    const isPartner = store.deliveries.some((d) => d.bookingId === id && d.partnerId === req.user.id);
    if (
      booking.borrowerId !== req.user.id &&
      item?.ownerId !== req.user.id &&
      !isPartner &&
      req.user.role !== 'ADMIN'
    ) {
      return res.status(403).json({ success: false, message: 'You do not have access to this booking.' });
    }

    res.status(200).json({
      success: true,
      booking: BookingService.enrichBooking(booking)
    });
  } catch (error) {
    next(error);
  }
};
