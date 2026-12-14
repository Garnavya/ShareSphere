const store = require('../data/store');

exports.getNotifications = (req, res, next) => {
  try {
    const notifications = store.notifications
      .filter((n) => n.userId === req.user.id)
      .slice()
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    const unreadCount = notifications.filter((n) => !n.readAt).length;

    res.status(200).json({
      success: true,
      unreadCount,
      notifications
    });
  } catch (error) {
    next(error);
  }
};

exports.markRead = (req, res, next) => {
  try {
    const { id } = req.params;
    const notif = store.notifications.find((n) => n.id === id && n.userId === req.user.id);
    if (!notif) {
      return res.status(404).json({ success: false, message: 'Notification not found.' });
    }
    if (!notif.readAt) {
      notif.readAt = new Date().toISOString();
    }
    res.status(200).json({ success: true, notification: notif });
  } catch (error) {
    next(error);
  }
};

exports.markAllRead = (req, res, next) => {
  try {
    const nowIso = new Date().toISOString();
    store.notifications
      .filter((n) => n.userId === req.user.id && !n.readAt)
      .forEach((n) => {
        n.readAt = nowIso;
      });
    res.status(200).json({ success: true, message: 'All notifications marked as read.' });
  } catch (error) {
    next(error);
  }
};
