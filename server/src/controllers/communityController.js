const store = require('../data/store');

function recalculateUserRating(userId) {
  const user = store.users.find((u) => u.id === userId);
  if (!user) return;
  const userReviews = store.reviews.filter((r) => r.revieweeId === userId);
  if (userReviews.length === 0) return;

  const avg = userReviews.reduce((sum, r) => sum + Number(r.rating), 0) / userReviews.length;
  user.rating = Number(avg.toFixed(2));
  user.ratingCount = userReviews.length;
}

exports.createReview = (req, res, next) => {
  try {
    const { id: bookingId } = req.params;
    const { rating, communicationRating, conditionRating, timelinessRating, comment } = req.body;

    const booking = store.bookings.find((b) => b.id === bookingId);
    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found.' });
    }

    if (booking.status !== 'COMPLETED') {
      return res.status(400).json({ success: false, message: 'Reviews can only be submitted after booking completion.' });
    }

    const item = store.items.find((i) => i.id === booking.itemId);
    const lenderId = item?.ownerId || booking.lenderId;
    const isBorrower = booking.borrowerId === req.user.id;
    const isLender = lenderId === req.user.id;

    if (!isBorrower && !isLender) {
      return res.status(403).json({ success: false, message: 'Only booking participants can submit a review.' });
    }

    const existing = store.reviews.find(
      (r) => r.bookingId === bookingId && r.reviewerId === req.user.id
    );
    if (existing) {
      return res.status(409).json({ success: false, message: 'You have already reviewed this booking.' });
    }

    const score = Number(rating);
    if (Number.isNaN(score) || score < 1 || score > 5) {
      return res.status(400).json({ success: false, message: 'Overall rating must be between 1 and 5.' });
    }

    const revieweeId = isBorrower ? lenderId : booking.borrowerId;
    const review = {
      id: store.generateId(),
      bookingId,
      reviewerId: req.user.id,
      revieweeId,
      rating: score,
      communicationRating: Number(communicationRating || score),
      conditionRating: Number(conditionRating || score),
      timelinessRating: Number(timelinessRating || score),
      comment: comment ? String(comment).trim() : '',
      createdAt: new Date().toISOString()
    };

    store.reviews.push(review);
    recalculateUserRating(revieweeId);

    store.addNotification({
      userId: revieweeId,
      title: 'New review received',
      message: `${req.user.name} left a ${score}-star review for "${item?.title || 'a completed booking'}".`,
      type: 'REVIEW',
      link: '/dashboard'
    });

    res.status(201).json({
      success: true,
      message: 'Review submitted successfully.',
      review
    });
  } catch (error) {
    next(error);
  }
};

exports.createReport = (req, res, next) => {
  try {
    const { itemId, bookingId, reportedUserId, reason, description } = req.body;

    if (!reason || !description) {
      return res.status(400).json({ success: false, message: 'Reason and description are required.' });
    }

    const nowIso = new Date().toISOString();
    const report = {
      id: store.generateId(),
      reporterId: req.user.id,
      reportedUserId: reportedUserId || null,
      itemId: itemId || null,
      bookingId: bookingId || null,
      reason: String(reason).trim(),
      description: String(description).trim(),
      status: 'OPEN',
      adminNote: '',
      resolvedBy: null,
      createdAt: nowIso,
      updatedAt: nowIso
    };

    store.reports.unshift(report);

    store.users
      .filter((u) => u.role === 'ADMIN')
      .forEach((admin) => {
        store.addNotification({
          userId: admin.id,
          title: 'New safety/dispute report',
          message: `${req.user.name} submitted a report (${report.reason}).`,
          type: 'REPORT',
          link: '/admin?tab=reports'
        });
      });

    res.status(201).json({
      success: true,
      message: 'Report submitted. Our moderation team will review it shortly.',
      report
    });
  } catch (error) {
    next(error);
  }
};
