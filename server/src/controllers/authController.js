const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const store = require('../data/store');

function signToken(user) {
  return jwt.sign(
    { userId: user.id, role: user.role },
    process.env.JWT_SECRET || 'supersecret_jwt_key_for_development_only',
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
}

function formatUserResponse(user) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    phone: user.phone,
    role: user.role,
    partnerStatus: user.partnerStatus || 'NONE',
    rating: user.rating,
    ratingCount: user.ratingCount,
    avatarUrl: user.avatarUrl,
    address: user.address,
    isActive: user.isActive,
    createdAt: user.createdAt
  };
}

exports.register = async (req, res, next) => {
  try {
    const { name, email, password, phone, role, address } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ success: false, message: 'Name, email, and password are required.' });
    }

    if (String(password).length < 6) {
      return res.status(400).json({ success: false, message: 'Password must be at least 6 characters long.' });
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    const existingUser = store.users.find((u) => u.email.toLowerCase() === normalizedEmail);
    if (existingUser) {
      return res.status(400).json({ success: false, message: 'An account with this email already exists.' });
    }

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);
    const assignedRole = role === 'DELIVERY_PARTNER' ? 'DELIVERY_PARTNER' : 'USER';

    const newUser = {
      id: store.generateId(),
      name: String(name).trim(),
      email: normalizedEmail,
      passwordHash,
      phone: phone ? String(phone).trim() : null,
      role: assignedRole,
      partnerStatus: assignedRole === 'DELIVERY_PARTNER' ? 'PENDING' : 'NONE',
      rating: 5.0,
      ratingCount: 0,
      avatarUrl: null,
      address: address ? String(address).trim() : null,
      isActive: true,
      createdAt: new Date().toISOString()
    };

    store.users.push(newUser);

    if (assignedRole === 'DELIVERY_PARTNER') {
      store.users
        .filter((u) => u.role === 'ADMIN')
        .forEach((admin) => {
          store.addNotification({
            userId: admin.id,
            title: 'Delivery partner verification needed',
            message: `${newUser.name} registered as a delivery partner and is awaiting approval.`,
            type: 'ADMIN_ACTION',
            link: '/admin?tab=users'
          });
        });
    }

    const token = signToken(newUser);

    res.status(201).json({
      success: true,
      message: 'Registration successful',
      token,
      user: formatUserResponse(newUser)
    });
  } catch (error) {
    next(error);
  }
};

exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Email and password are required.' });
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    const user = store.users.find((u) => u.email.toLowerCase() === normalizedEmail);
    if (!user || !user.isActive) {
      return res.status(401).json({ success: false, message: 'Invalid credentials or inactive account.' });
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid credentials.' });
    }

    const token = signToken(user);

    res.status(200).json({
      success: true,
      message: 'Login successful',
      token,
      user: formatUserResponse(user)
    });
  } catch (error) {
    next(error);
  }
};

exports.getMe = (req, res, next) => {
  try {
    const user = store.users.find((u) => u.id === req.user.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }

    res.status(200).json({
      success: true,
      user: formatUserResponse(user)
    });
  } catch (error) {
    next(error);
  }
};

exports.updateMe = (req, res, next) => {
  try {
    const user = store.users.find((u) => u.id === req.user.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }

    const { name, phone, address, avatarUrl } = req.body;
    if (name !== undefined && String(name).trim()) {
      user.name = String(name).trim();
    }
    if (phone !== undefined) {
      user.phone = phone ? String(phone).trim() : null;
    }
    if (address !== undefined) {
      user.address = address ? String(address).trim() : null;
    }
    if (avatarUrl !== undefined) {
      user.avatarUrl = avatarUrl ? String(avatarUrl).trim() : null;
    }

    res.status(200).json({
      success: true,
      message: 'Profile updated successfully.',
      user: formatUserResponse(user)
    });
  } catch (error) {
    next(error);
  }
};
