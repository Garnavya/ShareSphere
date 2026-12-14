const store = require('../data/store');
const BookingService = require('../services/bookingService');

function formatOwnerSummary(ownerId, includeDetails = false) {
  const owner = store.users.find((u) => u.id === ownerId);
  if (!owner) return null;

  const base = {
    id: owner.id,
    name: owner.name,
    rating: owner.rating,
    ratingCount: owner.ratingCount,
    avatarUrl: owner.avatarUrl
  };

  if (includeDetails) {
    return {
      ...base,
      address: owner.address
    };
  }

  return base;
}

exports.getItems = (req, res, next) => {
  try {
    const { category, search, isFree, condition, maxPrice, sort } = req.query;

    let items = store.items.filter((item) => item.isAvailable && !item.isRemoved);

    if (category) {
      items = items.filter((item) => item.category === category);
    }

    if (isFree === 'true') {
      items = items.filter((item) => item.isFree === true);
    } else if (isFree === 'false') {
      items = items.filter((item) => item.isFree === false);
    }

    if (condition) {
      items = items.filter((item) => item.condition === condition);
    }

    if (maxPrice !== undefined && maxPrice !== '') {
      const cap = Number(maxPrice);
      if (!Number.isNaN(cap) && cap >= 0) {
        items = items.filter((item) => (item.isFree ? 0 : item.dailyRate) <= cap);
      }
    }

    if (search) {
      const term = String(search).toLowerCase();
      items = items.filter(
        (item) =>
          item.title.toLowerCase().includes(term) ||
          (item.description && item.description.toLowerCase().includes(term)) ||
          (item.address && item.address.toLowerCase().includes(term))
      );
    }

    const withOwner = items.map((item) => ({
      ...item,
      owner: formatOwnerSummary(item.ownerId)
    }));

    const sorted = withOwner.slice().sort((a, b) => {
      if (sort === 'price_asc') {
        return (a.isFree ? 0 : a.dailyRate) - (b.isFree ? 0 : b.dailyRate);
      }
      if (sort === 'price_desc') {
        return (b.isFree ? 0 : b.dailyRate) - (a.isFree ? 0 : a.dailyRate);
      }
      if (sort === 'rating') {
        return (b.owner?.rating || 0) - (a.owner?.rating || 0);
      }
      return new Date(b.createdAt) - new Date(a.createdAt);
    });

    res.status(200).json({ success: true, count: sorted.length, items: sorted });
  } catch (error) {
    next(error);
  }
};

exports.getMyItems = (req, res, next) => {
  try {
    const items = store.items
      .filter((item) => item.ownerId === req.user.id && !item.isRemoved)
      .slice()
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    res.status(200).json({ success: true, count: items.length, items });
  } catch (error) {
    next(error);
  }
};

exports.getItemById = (req, res, next) => {
  try {
    const { id } = req.params;
    const item = store.items.find((entry) => entry.id === id && !entry.isRemoved);

    if (!item) {
      return res.status(404).json({ success: false, message: 'Item not found.' });
    }

    const activeStatuses = BookingService.getActiveBookingStatuses();
    const bookings = store.bookings
      .filter((b) => b.itemId === id && activeStatuses.has(b.status))
      .map((b) => ({ startDate: b.startDate, endDate: b.endDate }));

    const itemBookingIds = new Set(
      store.bookings.filter((b) => b.itemId === id).map((b) => b.id)
    );
    const reviews = store.reviews
      .filter((r) => itemBookingIds.has(r.bookingId) && r.revieweeId === item.ownerId)
      .map((r) => {
        const reviewer = store.users.find((u) => u.id === r.reviewerId);
        return {
          ...r,
          reviewerName: reviewer?.name || 'Community Member'
        };
      });

    res.status(200).json({
      success: true,
      item: {
        ...item,
        owner: formatOwnerSummary(item.ownerId, true),
        bookings,
        reviews
      }
    });
  } catch (error) {
    next(error);
  }
};

exports.createItem = (req, res, next) => {
  try {
    const {
      title,
      description,
      category,
      condition,
      dailyRate,
      securityDeposit,
      isFree,
      address,
      handlingNotes,
      imageUrls
    } = req.body;

    if (!title || !category || !address) {
      return res.status(400).json({ success: false, message: 'Title, category, and address are required.' });
    }

    const parsedDailyRate = isFree ? 0 : Number(dailyRate || 0);
    const parsedDeposit = Number(securityDeposit || 0);
    if (parsedDailyRate < 0 || parsedDeposit < 0 || Number.isNaN(parsedDailyRate) || Number.isNaN(parsedDeposit)) {
      return res.status(400).json({ success: false, message: 'Daily rate and security deposit cannot be negative.' });
    }

    const images = Array.isArray(imageUrls) && imageUrls.length > 0
      ? imageUrls
          .map((u) => String(u).trim())
          .filter(Boolean)
          .map((url, idx) => ({
            id: store.generateId(),
            url,
            isPrimary: idx === 0
          }))
      : [];

    const item = {
      id: store.generateId(),
      title: String(title).trim(),
      description: description ? String(description).trim() : '',
      category: String(category).trim(),
      condition: condition || 'GOOD',
      dailyRate: parsedDailyRate,
      securityDeposit: parsedDeposit,
      isFree: Boolean(isFree),
      isAvailable: true,
      isRemoved: false,
      address: String(address).trim(),
      handlingNotes: handlingNotes ? String(handlingNotes).trim() : '',
      ownerId: req.user.id,
      images,
      createdAt: new Date().toISOString()
    };

    store.items.push(item);

    res.status(201).json({
      success: true,
      message: 'Item listing created successfully',
      item
    });
  } catch (error) {
    next(error);
  }
};

exports.updateItem = (req, res, next) => {
  try {
    const { id } = req.params;
    const item = store.items.find((entry) => entry.id === id && !entry.isRemoved);

    if (!item) {
      return res.status(404).json({ success: false, message: 'Item not found.' });
    }

    if (item.ownerId !== req.user.id && req.user.role !== 'ADMIN') {
      return res.status(403).json({ success: false, message: 'Only the item owner can update this listing.' });
    }

    const {
      title,
      description,
      category,
      condition,
      dailyRate,
      securityDeposit,
      isFree,
      isAvailable,
      address,
      handlingNotes,
      imageUrls
    } = req.body;

    if (title !== undefined && String(title).trim()) item.title = String(title).trim();
    if (description !== undefined) item.description = String(description).trim();
    if (category !== undefined && String(category).trim()) item.category = String(category).trim();
    if (condition !== undefined) item.condition = condition;
    if (isFree !== undefined) item.isFree = Boolean(isFree);
    if (dailyRate !== undefined) {
      const rate = Number(dailyRate);
      if (Number.isNaN(rate) || rate < 0) {
        return res.status(400).json({ success: false, message: 'Daily rate must be zero or positive.' });
      }
      item.dailyRate = item.isFree ? 0 : rate;
    } else if (item.isFree) {
      item.dailyRate = 0;
    }
    if (securityDeposit !== undefined) {
      const dep = Number(securityDeposit);
      if (Number.isNaN(dep) || dep < 0) {
        return res.status(400).json({ success: false, message: 'Security deposit must be zero or positive.' });
      }
      item.securityDeposit = dep;
    }
    if (isAvailable !== undefined) item.isAvailable = Boolean(isAvailable);
    if (address !== undefined && String(address).trim()) item.address = String(address).trim();
    if (handlingNotes !== undefined) item.handlingNotes = String(handlingNotes).trim();
    if (Array.isArray(imageUrls)) {
      item.images = imageUrls
        .map((u) => String(u).trim())
        .filter(Boolean)
        .map((url, idx) => ({
          id: store.generateId(),
          url,
          isPrimary: idx === 0
        }));
    }

    res.status(200).json({
      success: true,
      message: 'Listing updated successfully.',
      item
    });
  } catch (error) {
    next(error);
  }
};

exports.deleteItem = (req, res, next) => {
  try {
    const { id } = req.params;
    const item = store.items.find((entry) => entry.id === id && !entry.isRemoved);

    if (!item) {
      return res.status(404).json({ success: false, message: 'Item not found.' });
    }

    if (item.ownerId !== req.user.id && req.user.role !== 'ADMIN') {
      return res.status(403).json({ success: false, message: 'Only the item owner or an admin can remove this listing.' });
    }

    const activeStatuses = BookingService.getActiveBookingStatuses();
    const hasOngoing = store.bookings.some((b) => b.itemId === id && activeStatuses.has(b.status));
    if (hasOngoing) {
      return res.status(409).json({
        success: false,
        message: 'Cannot remove listing while an active or awaiting booking exists. Pause visibility instead.'
      });
    }

    item.isAvailable = false;
    item.isRemoved = true;

    res.status(200).json({
      success: true,
      message: 'Listing removed successfully.'
    });
  } catch (error) {
    next(error);
  }
};
