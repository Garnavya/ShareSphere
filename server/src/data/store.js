const crypto = require('crypto');
const bcrypt = require('bcryptjs');

const DEMO_PASSWORD_HASH = bcrypt.hashSync('Password123!', 10);

function createInitialData() {
  const now = Date.now();

  const users = [
    {
      id: 'user-admin-1',
      name: 'System Admin',
      email: 'admin@sharesphere.local',
      passwordHash: DEMO_PASSWORD_HASH,
      phone: null,
      role: 'ADMIN',
      partnerStatus: 'NONE',
      rating: 5.0,
      ratingCount: 0,
      avatarUrl: null,
      address: 'Central Campus Administration Block',
      isActive: true,
      createdAt: new Date(now - 4000).toISOString()
    },
    {
      id: 'user-priya-1',
      name: 'Priya Sharma',
      email: 'priya@sharesphere.local',
      passwordHash: DEMO_PASSWORD_HASH,
      phone: '+919876543210',
      role: 'USER',
      partnerStatus: 'NONE',
      rating: 4.9,
      ratingCount: 14,
      avatarUrl: null,
      address: 'Hostel Block 3, North Campus',
      isActive: true,
      createdAt: new Date(now - 3000).toISOString()
    },
    {
      id: 'user-arjun-1',
      name: 'Arjun Verma',
      email: 'arjun@sharesphere.local',
      passwordHash: DEMO_PASSWORD_HASH,
      phone: '+919876543211',
      role: 'USER',
      partnerStatus: 'NONE',
      rating: 4.8,
      ratingCount: 8,
      avatarUrl: null,
      address: 'Sector 15, Green Park Apartments',
      isActive: true,
      createdAt: new Date(now - 2000).toISOString()
    },
    {
      id: 'user-rohan-1',
      name: 'Rohan Mehta',
      email: 'rohan@sharesphere.local',
      passwordHash: DEMO_PASSWORD_HASH,
      phone: '+919876543212',
      role: 'DELIVERY_PARTNER',
      partnerStatus: 'APPROVED',
      rating: 5.0,
      ratingCount: 22,
      avatarUrl: null,
      address: 'Campus Student Center',
      isActive: true,
      createdAt: new Date(now - 1000).toISOString()
    }
  ];

  const items = [
    {
      id: 'item-drill-1',
      title: 'Bosch Professional Cordless Drill (18V)',
      description: 'Heavy duty drill machine with two lithium batteries, charging dock, and standard bit set. Perfect for DIY furniture and wall mounting.',
      category: 'Power Tools',
      condition: 'LIKE_NEW',
      dailyRate: 150.0,
      securityDeposit: 500.0,
      isFree: false,
      isAvailable: true,
      isRemoved: false,
      address: 'Hostel Block 3, North Campus',
      handlingNotes: 'Please recharge both batteries before returning.',
      ownerId: 'user-priya-1',
      images: [
        {
          id: 'img-drill-1',
          url: 'https://images.unsplash.com/photo-1504148455328-c376907d081c?auto=format&fit=crop&w=800&q=80',
          isPrimary: true
        }
      ],
      createdAt: new Date(now - 3000).toISOString()
    },
    {
      id: 'item-camera-2',
      title: 'Sony Alpha A6400 Mirrorless Camera + 16-50mm Lens',
      description: '4K video capable camera with fast autofocus. Includes memory card, 2 batteries, and camera bag.',
      category: 'Electronics & Photography',
      condition: 'BRAND_NEW',
      dailyRate: 600.0,
      securityDeposit: 2000.0,
      isFree: false,
      isAvailable: true,
      isRemoved: false,
      address: 'Hostel Block 3, North Campus',
      handlingNotes: 'Keep lens cap on when packed in the padded bag.',
      ownerId: 'user-priya-1',
      images: [
        {
          id: 'img-camera-2',
          url: 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=800&q=80',
          isPrimary: true
        }
      ],
      createdAt: new Date(now - 2000).toISOString()
    },
    {
      id: 'item-book-3',
      title: 'Database System Concepts (Silberschatz, 7th Edition)',
      description: 'Essential textbook for CS course. Clean copy with no markings.',
      category: 'Academic Books',
      condition: 'GOOD',
      dailyRate: 0.0,
      securityDeposit: 100.0,
      isFree: true,
      isAvailable: true,
      isRemoved: false,
      address: 'Hostel Block 3, North Campus',
      handlingNotes: 'No pen or highlighter marks inside.',
      ownerId: 'user-priya-1',
      images: [
        {
          id: 'img-book-3',
          url: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=800&q=80',
          isPrimary: true
        }
      ],
      createdAt: new Date(now - 1000).toISOString()
    },
    {
      id: 'item-tent-4',
      title: 'Quechua 4-Person Waterproof Dome Camping Tent',
      description: 'Easy-pitch two-room camping tent with rainfly, fiberglass poles, and compact carry bag for weekend treks.',
      category: 'Camping & Outdoor',
      condition: 'LIKE_NEW',
      dailyRate: 280.0,
      securityDeposit: 800.0,
      isFree: false,
      isAvailable: true,
      isRemoved: false,
      address: 'Sector 15, Green Park Apartments',
      handlingNotes: 'Air dry before folding if used in rain.',
      ownerId: 'user-arjun-1',
      images: [
        {
          id: 'img-tent-4',
          url: 'https://images.unsplash.com/photo-1504280390367-361c6d9f38f4?auto=format&fit=crop&w=800&q=80',
          isPrimary: true
        }
      ],
      createdAt: new Date(now - 900).toISOString()
    },
    {
      id: 'item-speaker-5',
      title: 'JBL Portable Bluetooth Party Speaker (120W)',
      description: 'High-clarity portable wireless speaker with 12-hour battery and AUX/mic input for hostel events and club nights.',
      category: 'Event & Party',
      condition: 'LIKE_NEW',
      dailyRate: 350.0,
      securityDeposit: 1000.0,
      isFree: false,
      isAvailable: true,
      isRemoved: false,
      address: 'Sector 15, Green Park Apartments',
      handlingNotes: 'Keep below 80% volume indoors after 10 PM.',
      ownerId: 'user-arjun-1',
      images: [
        {
          id: 'img-speaker-5',
          url: 'https://images.unsplash.com/photo-1545454675-3531b543be5d?auto=format&fit=crop&w=800&q=80',
          isPrimary: true
        }
      ],
      createdAt: new Date(now - 800).toISOString()
    },
    {
      id: 'item-badminton-6',
      title: 'Yonex Astrox Badminton Set (2 Rackets + Tube)',
      description: 'Pair of lightweight graphite rackets with fresh grip tape and feather shuttlecocks for evening court matches.',
      category: 'Sports Equipment',
      condition: 'GOOD',
      dailyRate: 0.0,
      securityDeposit: 200.0,
      isFree: true,
      isAvailable: true,
      isRemoved: false,
      address: 'Sector 15, Green Park Apartments',
      handlingNotes: 'Return rackets inside the zip cover.',
      ownerId: 'user-arjun-1',
      images: [
        {
          id: 'img-badminton-6',
          url: 'https://images.unsplash.com/photo-1626224583764-f87db24ac4ea?auto=format&fit=crop&w=800&q=80',
          isPrimary: true
        }
      ],
      createdAt: new Date(now - 700).toISOString()
    },
    {
      id: 'item-guitar-7',
      title: 'Yamaha F310 Acoustic Guitar + Padded Gig Bag',
      description: 'Full-size spruce-top acoustic guitar with tuner, capo, and extra set of picks. Great for fests and practice.',
      category: 'Other',
      condition: 'LIKE_NEW',
      dailyRate: 120.0,
      securityDeposit: 600.0,
      isFree: false,
      isAvailable: true,
      isRemoved: false,
      address: 'Sector 15, Green Park Apartments',
      handlingNotes: 'Keep away from direct sunlight or damp balconies.',
      ownerId: 'user-arjun-1',
      images: [
        {
          id: 'img-guitar-7',
          url: 'https://images.unsplash.com/photo-1510915361894-db8b60106cb1?auto=format&fit=crop&w=800&q=80',
          isPrimary: true
        }
      ],
      createdAt: new Date(now - 600).toISOString()
    },
    {
      id: 'item-headphones-8',
      title: 'Sony WH-1000XM5 Noise-Canceling Headphones',
      description: 'Active noise-canceling wireless headphones with hard travel case and USB-C charging cable for exams and travel.',
      category: 'Electronics & Photography',
      condition: 'BRAND_NEW',
      dailyRate: 200.0,
      securityDeposit: 1200.0,
      isFree: false,
      isAvailable: true,
      isRemoved: false,
      address: 'Hostel Block 3, North Campus',
      handlingNotes: 'Wipe ear cushions gently and return in the case.',
      ownerId: 'user-priya-1',
      images: [
        {
          id: 'img-headphones-8',
          url: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=80',
          isPrimary: true
        }
      ],
      createdAt: new Date(now - 500).toISOString()
    },
    {
      id: 'item-coffee-9',
      title: 'Compact Espresso & Pour-Over Coffee Maker',
      description: 'Countertop coffee brewer with reusable stainless filter and glass carafe—ideal for project sprints and study nights.',
      category: 'Household Items',
      condition: 'GOOD',
      dailyRate: 90.0,
      securityDeposit: 300.0,
      isFree: false,
      isAvailable: true,
      isRemoved: false,
      address: 'Sector 15, Green Park Apartments',
      handlingNotes: 'Rinse the filter basket and carafe after use.',
      ownerId: 'user-arjun-1',
      images: [
        {
          id: 'img-coffee-9',
          url: 'https://images.unsplash.com/photo-1607709882918-328d4f708575?auto=format&fit=crop&w=800&q=80',
          isPrimary: true
        }
      ],
      createdAt: new Date(now - 400).toISOString()
    },
    {
      id: 'item-backpack-10',
      title: 'Wildcraft 55L Trekking Rucksack & Rain Cover',
      description: 'Ergonomic internal-frame hiking backpack with waist support, hydration sleeve, and waterproof cover.',
      category: 'Camping & Outdoor',
      condition: 'LIKE_NEW',
      dailyRate: 110.0,
      securityDeposit: 400.0,
      isFree: false,
      isAvailable: true,
      isRemoved: false,
      address: 'Hostel Block 3, North Campus',
      handlingNotes: 'Shake out dust and pack the rain cover in the bottom zip.',
      ownerId: 'user-priya-1',
      images: [
        {
          id: 'img-backpack-10',
          url: 'https://images.unsplash.com/photo-1523469202498-5aca1ea1184b?auto=format&fit=crop&w=800&q=80',
          isPrimary: true
        }
      ],
      createdAt: new Date(now - 300).toISOString()
    },
    {
      id: 'item-books-11',
      title: 'Algorithms & Operating Systems Reference Bundle (3 Books)',
      description: 'CLRS Introduction to Algorithms, Operating System Concepts, and Computer Networking textbooks for semester prep.',
      category: 'Academic Books',
      condition: 'GOOD',
      dailyRate: 0.0,
      securityDeposit: 150.0,
      isFree: true,
      isAvailable: true,
      isRemoved: false,
      address: 'Sector 15, Green Park Apartments',
      handlingNotes: 'Use sticky tabs instead of folding page corners.',
      ownerId: 'user-arjun-1',
      images: [
        {
          id: 'img-books-11',
          url: 'https://images.unsplash.com/photo-1497633762265-9d179a990aa6?auto=format&fit=crop&w=800&q=80',
          isPrimary: true
        }
      ],
      createdAt: new Date(now - 200).toISOString()
    },
    {
      id: 'item-soldering-12',
      title: 'Temperature-Controlled Soldering Station & Multimeter',
      description: '60W soldering iron kit with stand, solder wire, desoldering pump, and digital multimeter for robotics and ECE labs.',
      category: 'Power Tools',
      condition: 'LIKE_NEW',
      dailyRate: 100.0,
      securityDeposit: 400.0,
      isFree: false,
      isAvailable: true,
      isRemoved: false,
      address: 'Sector 15, Green Park Apartments',
      handlingNotes: 'Allow iron tip to cool completely before packing.',
      ownerId: 'user-arjun-1',
      images: [
        {
          id: 'img-soldering-12',
          url: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=800&q=80',
          isPrimary: true
        }
      ],
      createdAt: new Date(now - 100).toISOString()
    }
  ];

  return {
    users,
    items,
    bookings: [],
    deliveries: [],
    notifications: [],
    reviews: [],
    reports: [],
    auditLogs: []
  };
}

const store = {
  ...createInitialData(),
  generateId() {
    return crypto.randomUUID();
  },
  addNotification({ userId, title, message, type = 'INFO', link = '/dashboard' }) {
    if (!userId) return null;
    const entry = {
      id: this.generateId(),
      userId,
      title,
      message,
      type,
      link,
      readAt: null,
      createdAt: new Date().toISOString()
    };
    this.notifications.unshift(entry);
    return entry;
  },
  addAuditLog({ actorUserId, action, entityType, entityId, metadata = {} }) {
    const entry = {
      id: this.generateId(),
      actorUserId,
      action,
      entityType,
      entityId,
      metadata,
      createdAt: new Date().toISOString()
    };
    this.auditLogs.unshift(entry);
    return entry;
  },
  reset() {
    const fresh = createInitialData();
    this.users = fresh.users;
    this.items = fresh.items;
    this.bookings = fresh.bookings;
    this.deliveries = fresh.deliveries;
    this.notifications = fresh.notifications;
    this.reviews = fresh.reviews;
    this.reports = fresh.reports;
    this.auditLogs = fresh.auditLogs;
  }
};

module.exports = store;
