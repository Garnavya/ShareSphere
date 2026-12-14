const store = require('../data/store');

exports.getAnalytics = (req, res, next) => {
  try {
    const metrics = {
      totalUsers: store.users.length,
      activeUsers: store.users.filter((u) => u.isActive).length,
      pendingPartners: store.users.filter((u) => u.role === 'DELIVERY_PARTNER' && u.partnerStatus === 'PENDING').length,
      activeListings: store.items.filter((i) => i.isAvailable && !i.isRemoved).length,
      totalListings: store.items.filter((i) => !i.isRemoved).length,
      pendingRequests: store.bookings.filter((b) => b.status === 'PENDING').length,
      activeBookings: store.bookings.filter((b) =>
        ['AWAITING_HANDOVER', 'ACTIVE', 'RETURN_REQUESTED', 'RETURN_IN_PROGRESS'].includes(b.status)
      ).length,
      completedBookings: store.bookings.filter((b) => b.status === 'COMPLETED').length,
      openDeliveries: store.deliveries.filter((d) => !['DELIVERED', 'CANCELLED', 'FAILED'].includes(d.status)).length,
      openReports: store.reports.filter((r) => ['OPEN', 'INVESTIGATING'].includes(r.status)).length
    };

    res.status(200).json({ success: true, metrics });
  } catch (error) {
    next(error);
  }
};

exports.getUsers = (req, res, next) => {
  try {
    const users = store.users.map(({ passwordHash, ...safeUser }) => safeUser);
    res.status(200).json({ success: true, count: users.length, users });
  } catch (error) {
    next(error);
  }
};

exports.updateUserStatus = (req, res, next) => {
  try {
    const { id } = req.params;
    const { isActive, partnerStatus } = req.body;

    const user = store.users.find((u) => u.id === id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }

    if (user.id === req.user.id && isActive === false) {
      return res.status(400).json({ success: false, message: 'Admins cannot suspend their own account.' });
    }

    if (typeof isActive === 'boolean') {
      user.isActive = isActive;
    }
    if (partnerStatus && ['NONE', 'PENDING', 'APPROVED', 'REJECTED'].includes(partnerStatus)) {
      user.partnerStatus = partnerStatus;
      store.addNotification({
        userId: user.id,
        title: `Partner application ${partnerStatus.toLowerCase()}`,
        message:
          partnerStatus === 'APPROVED'
            ? 'Your delivery partner profile is approved. You can now claim delivery tasks.'
            : `Your delivery partner verification status is now ${partnerStatus}.`,
        type: 'PARTNER_STATUS',
        link: '/delivery'
      });
    }

    store.addAuditLog({
      actorUserId: req.user.id,
      action: 'UPDATE_USER_STATUS',
      entityType: 'USER',
      entityId: user.id,
      metadata: { isActive: user.isActive, partnerStatus: user.partnerStatus }
    });

    const { passwordHash, ...safeUser } = user;
    res.status(200).json({ success: true, user: safeUser });
  } catch (error) {
    next(error);
  }
};

exports.getListings = (req, res, next) => {
  try {
    const listings = store.items.map((item) => {
      const owner = store.users.find((u) => u.id === item.ownerId);
      return {
        ...item,
        ownerName: owner?.name || 'Unknown'
      };
    });
    res.status(200).json({ success: true, count: listings.length, listings });
  } catch (error) {
    next(error);
  }
};

exports.moderateListing = (req, res, next) => {
  try {
    const { id } = req.params;
    const { isAvailable, isRemoved, reason } = req.body;

    const item = store.items.find((i) => i.id === id);
    if (!item) {
      return res.status(404).json({ success: false, message: 'Listing not found.' });
    }

    if (typeof isAvailable === 'boolean') item.isAvailable = isAvailable;
    if (typeof isRemoved === 'boolean') {
      item.isRemoved = isRemoved;
      if (isRemoved) item.isAvailable = false;
    }

    store.addAuditLog({
      actorUserId: req.user.id,
      action: 'MODERATE_LISTING',
      entityType: 'ITEM',
      entityId: item.id,
      metadata: { isAvailable: item.isAvailable, isRemoved: item.isRemoved, reason: reason || '' }
    });

    store.addNotification({
      userId: item.ownerId,
      title: 'Listing moderation update',
      message: item.isRemoved
        ? `Your listing "${item.title}" was removed by moderation.${reason ? ` Note: ${reason}` : ''}`
        : `Visibility updated for "${item.title}".`,
      type: 'MODERATION',
      link: '/dashboard?tab=listings'
    });

    res.status(200).json({ success: true, item });
  } catch (error) {
    next(error);
  }
};

exports.getReports = (req, res, next) => {
  try {
    const reports = store.reports.map((report) => {
      const reporter = store.users.find((u) => u.id === report.reporterId);
      const item = report.itemId ? store.items.find((i) => i.id === report.itemId) : null;
      return {
        ...report,
        reporterName: reporter?.name || 'Unknown',
        itemTitle: item?.title || null
      };
    });
    res.status(200).json({ success: true, count: reports.length, reports });
  } catch (error) {
    next(error);
  }
};

exports.updateReport = (req, res, next) => {
  try {
    const { id } = req.params;
    const { status, adminNote } = req.body;

    const report = store.reports.find((r) => r.id === id);
    if (!report) {
      return res.status(404).json({ success: false, message: 'Report not found.' });
    }

    if (status && ['OPEN', 'INVESTIGATING', 'RESOLVED', 'DISMISSED'].includes(status)) {
      report.status = status;
    }
    if (adminNote !== undefined) {
      report.adminNote = String(adminNote).trim();
    }
    report.resolvedBy = req.user.id;
    report.updatedAt = new Date().toISOString();

    store.addAuditLog({
      actorUserId: req.user.id,
      action: 'UPDATE_REPORT',
      entityType: 'REPORT',
      entityId: report.id,
      metadata: { status: report.status, adminNote: report.adminNote }
    });

    store.addNotification({
      userId: report.reporterId,
      title: 'Report status updated',
      message: `Your report (${report.reason}) is now marked ${report.status}.`,
      type: 'REPORT_UPDATE',
      link: '/dashboard'
    });

    res.status(200).json({ success: true, report });
  } catch (error) {
    next(error);
  }
};

exports.getAuditLogs = (req, res, next) => {
  try {
    const logs = store.auditLogs.map((log) => {
      const actor = store.users.find((u) => u.id === log.actorUserId);
      return {
        ...log,
        actorName: actor?.name || 'System'
      };
    });
    res.status(200).json({ success: true, count: logs.length, logs });
  } catch (error) {
    next(error);
  }
};
