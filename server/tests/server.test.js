const request = require('supertest');
const app = require('../src/app');
const store = require('../src/data/store');

async function loginAs(email, password = 'Password123!') {
  const res = await request(app).post('/api/v1/auth/login').send({ email, password });
  return res.body.token;
}

describe('ShareSphere REST API', () => {
  beforeEach(() => {
    store.reset();
  });

  it('GET /health returns status ok', async () => {
    const res = await request(app).get('/health');
    expect(res.statusCode).toBe(200);
    expect(res.body.status).toBe('ok');
    expect(res.body.timestamp).toBeDefined();
  });

  it('supports login with seeded demo account and fetching/updating /auth/me', async () => {
    const token = await loginAs('priya@sharesphere.local');
    expect(token).toBeDefined();

    const meRes = await request(app)
      .get('/api/v1/auth/me')
      .set('Authorization', `Bearer ${token}`);

    expect(meRes.statusCode).toBe(200);
    expect(meRes.body.user.name).toBe('Priya Sharma');

    const patchRes = await request(app)
      .patch('/api/v1/auth/me')
      .set('Authorization', `Bearer ${token}`)
      .send({ phone: '+919999888877' });

    expect(patchRes.statusCode).toBe(200);
    expect(patchRes.body.user.phone).toBe('+919999888877');
  });

  it('supports registering a new user, creating, updating, and removing an item', async () => {
    const regRes = await request(app)
      .post('/api/v1/auth/register')
      .send({
        name: 'Test User',
        email: 'testuser@sharesphere.local',
        password: 'Password123!',
        address: 'Hostel Block 5'
      });

    expect(regRes.statusCode).toBe(201);
    const token = regRes.body.token;
    expect(token).toBeDefined();

    const beforeRes = await request(app).get('/api/v1/items?category=Camping+%26+Outdoor');
    const beforeCount = beforeRes.body.count;

    const createItemRes = await request(app)
      .post('/api/v1/items')
      .set('Authorization', `Bearer ${token}`)
      .send({
        title: 'Camping Tent (4-Person)',
        description: 'Waterproof dome tent for weekend trips.',
        category: 'Camping & Outdoor',
        dailyRate: 250,
        securityDeposit: 500,
        address: 'Hostel Block 5'
      });

    expect(createItemRes.statusCode).toBe(201);
    const itemId = createItemRes.body.item.id;
    expect(createItemRes.body.item.title).toBe('Camping Tent (4-Person)');

    const listRes = await request(app).get('/api/v1/items?category=Camping+%26+Outdoor');
    expect(listRes.statusCode).toBe(200);
    expect(listRes.body.count).toBe(beforeCount + 1);
    expect(listRes.body.items.some((entry) => entry.id === itemId)).toBe(true);

    const mineRes = await request(app)
      .get('/api/v1/items/mine')
      .set('Authorization', `Bearer ${token}`);
    expect(mineRes.statusCode).toBe(200);
    expect(mineRes.body.count).toBe(1);

    const updateRes = await request(app)
      .patch(`/api/v1/items/${itemId}`)
      .set('Authorization', `Bearer ${token}`)
      .send({ dailyRate: 220, isAvailable: false });
    expect(updateRes.statusCode).toBe(200);
    expect(updateRes.body.item.dailyRate).toBe(220);
    expect(updateRes.body.item.isAvailable).toBe(false);

    const delRes = await request(app)
      .delete(`/api/v1/items/${itemId}`)
      .set('Authorization', `Bearer ${token}`);
    expect(delRes.statusCode).toBe(200);
  });

  it('handles booking request, owner approval with OTP, overlap conflict, OTP verification, return, and review', async () => {
    const borrowerToken = await loginAs('arjun@sharesphere.local');
    const lenderToken = await loginAs('priya@sharesphere.local');

    // 1. Request booking
    const bookingRes = await request(app)
      .post('/api/v1/bookings')
      .set('Authorization', `Bearer ${borrowerToken}`)
      .send({
        itemId: 'item-drill-1',
        startDate: '2026-12-20T10:00:00.000Z',
        endDate: '2026-12-22T10:00:00.000Z',
        fulfillmentType: 'SELF_PICKUP'
      });

    expect(bookingRes.statusCode).toBe(201);
    expect(bookingRes.body.booking.status).toBe('PENDING');
    expect(bookingRes.body.booking.totalDays).toBe(2);
    expect(bookingRes.body.booking.totalAmount).toBe(300);

    const bookingId = bookingRes.body.booking.id;

    // 2. Lender accepts booking -> generates OTP
    const respondRes = await request(app)
      .patch(`/api/v1/bookings/${bookingId}/respond`)
      .set('Authorization', `Bearer ${lenderToken}`)
      .send({ action: 'ACCEPT' });

    expect(respondRes.statusCode).toBe(200);
    expect(respondRes.body.booking.status).toBe('AWAITING_HANDOVER');
    expect(respondRes.body.pickupOtpPreview).toMatch(/^\d{6}$/);

    // 3. Overlapping booking request returns 409 Conflict
    const overlapRes = await request(app)
      .post('/api/v1/bookings')
      .set('Authorization', `Bearer ${borrowerToken}`)
      .send({
        itemId: 'item-drill-1',
        startDate: '2026-12-21T10:00:00.000Z',
        endDate: '2026-12-23T10:00:00.000Z'
      });

    expect(overlapRes.statusCode).toBe(409);

    // 3b. Unauthorized user (borrower) cannot verify pickup OTP
    const unauthOtpRes = await request(app)
      .post(`/api/v1/bookings/${bookingId}/verify-otp`)
      .set('Authorization', `Bearer ${borrowerToken}`)
      .send({ otp: respondRes.body.pickupOtpPreview, stage: 'PICKUP' });

    expect(unauthOtpRes.statusCode).toBe(403);

    // 4. Verify pickup OTP -> transitions to ACTIVE
    const verifyRes = await request(app)
      .post(`/api/v1/bookings/${bookingId}/verify-otp`)
      .set('Authorization', `Bearer ${lenderToken}`)
      .send({ otp: respondRes.body.pickupOtpPreview, stage: 'PICKUP', conditionNotes: 'All bits intact' });

    expect(verifyRes.statusCode).toBe(200);
    expect(verifyRes.body.booking.status).toBe('ACTIVE');

    // 5. Borrower checks my-borrowings & lender checks incoming
    const myRes = await request(app)
      .get('/api/v1/bookings/my-borrowings')
      .set('Authorization', `Bearer ${borrowerToken}`);

    expect(myRes.statusCode).toBe(200);
    expect(myRes.body.count).toBe(1);
    expect(myRes.body.bookings[0].status).toBe('ACTIVE');

    const incomingRes = await request(app)
      .get('/api/v1/bookings/incoming')
      .set('Authorization', `Bearer ${lenderToken}`);
    expect(incomingRes.statusCode).toBe(200);
    expect(incomingRes.body.count).toBe(1);

    // 6. Borrower initiates self-return -> generates Return OTP
    const returnReqRes = await request(app)
      .post(`/api/v1/bookings/${bookingId}/request-return`)
      .set('Authorization', `Bearer ${borrowerToken}`)
      .send({ returnMethod: 'SELF_RETURN' });

    expect(returnReqRes.statusCode).toBe(200);
    expect(returnReqRes.body.booking.status).toBe('RETURN_REQUESTED');
    expect(returnReqRes.body.returnOtpPreview).toMatch(/^\d{6}$/);

    // 7. Lender verifies Return OTP -> COMPLETED
    const verifyReturnRes = await request(app)
      .post(`/api/v1/bookings/${bookingId}/verify-otp`)
      .set('Authorization', `Bearer ${lenderToken}`)
      .send({ otp: returnReqRes.body.returnOtpPreview, stage: 'RETURN', conditionNotes: 'Returned clean' });

    expect(verifyReturnRes.statusCode).toBe(200);
    expect(verifyReturnRes.body.booking.status).toBe('COMPLETED');

    // 8. Borrower leaves review
    const reviewRes = await request(app)
      .post(`/api/v1/bookings/${bookingId}/reviews`)
      .set('Authorization', `Bearer ${borrowerToken}`)
      .send({ rating: 5, comment: 'Smooth pickup and great drill!' });

    expect(reviewRes.statusCode).toBe(201);
  });

  it('prevents accepting two competing PENDING requests with overlapping dates', async () => {
    const arjunToken = await loginAs('arjun@sharesphere.local');
    const lenderToken = await loginAs('priya@sharesphere.local');
    const regRes = await request(app)
      .post('/api/v1/auth/register')
      .send({ name: 'Second Borrower', email: 'b2@sharesphere.local', password: 'Password123!' });
    const b2Token = regRes.body.token;

    const req1 = await request(app)
      .post('/api/v1/bookings')
      .set('Authorization', `Bearer ${arjunToken}`)
      .send({ itemId: 'item-camera-2', startDate: '2026-12-24T10:00:00.000Z', endDate: '2026-12-26T10:00:00.000Z' });

    const req2 = await request(app)
      .post('/api/v1/bookings')
      .set('Authorization', `Bearer ${b2Token}`)
      .send({ itemId: 'item-camera-2', startDate: '2026-12-25T10:00:00.000Z', endDate: '2026-12-27T10:00:00.000Z' });

    expect(req1.statusCode).toBe(201);
    expect(req2.statusCode).toBe(201);

    const accept1 = await request(app)
      .patch(`/api/v1/bookings/${req1.body.booking.id}/respond`)
      .set('Authorization', `Bearer ${lenderToken}`)
      .send({ action: 'ACCEPT' });
    expect(accept1.statusCode).toBe(200);

    const accept2 = await request(app)
      .patch(`/api/v1/bookings/${req2.body.booking.id}/respond`)
      .set('Authorization', `Bearer ${lenderToken}`)
      .send({ action: 'ACCEPT' });
    expect(accept2.statusCode).toBe(409);
  });

  it('supports end-to-end delivery partner workflow and admin governance RBAC', async () => {
    const borrowerToken = await loginAs('arjun@sharesphere.local');
    const lenderToken = await loginAs('priya@sharesphere.local');
    const partnerToken = await loginAs('rohan@sharesphere.local');
    const adminToken = await loginAs('admin@sharesphere.local');

    // Non-admin blocked from /admin
    const nonAdminRes = await request(app)
      .get('/api/v1/admin/analytics')
      .set('Authorization', `Bearer ${borrowerToken}`);
    expect(nonAdminRes.statusCode).toBe(403);

    // Booking with DELIVERY fulfillment
    const bookingRes = await request(app)
      .post('/api/v1/bookings')
      .set('Authorization', `Bearer ${borrowerToken}`)
      .send({
        itemId: 'item-book-3',
        startDate: '2026-12-20T10:00:00.000Z',
        endDate: '2026-12-23T10:00:00.000Z',
        fulfillmentType: 'DELIVERY',
        deliveryAddress: 'Sector 15, Green Park Apartments'
      });

    expect(bookingRes.statusCode).toBe(201);
    expect(bookingRes.body.booking.deliveryFee).toBe(40);

    const acceptRes = await request(app)
      .patch(`/api/v1/bookings/${bookingRes.body.booking.id}/respond`)
      .set('Authorization', `Bearer ${lenderToken}`)
      .send({ action: 'ACCEPT' });

    expect(acceptRes.statusCode).toBe(200);
    const otp = acceptRes.body.pickupOtpPreview;
    const taskId = acceptRes.body.deliveryTask.id;

    // Partner claims & completes outbound delivery
    const availRes = await request(app)
      .get('/api/v1/deliveries/available')
      .set('Authorization', `Bearer ${partnerToken}`);
    expect(availRes.statusCode).toBe(200);
    expect(availRes.body.count).toBe(1);

    const claimRes = await request(app)
      .post(`/api/v1/deliveries/${taskId}/accept`)
      .set('Authorization', `Bearer ${partnerToken}`);
    expect(claimRes.statusCode).toBe(200);
    expect(claimRes.body.task.status).toBe('ASSIGNED');

    for (const nextStatus of ['PICKED_UP', 'IN_TRANSIT']) {
      const stepRes = await request(app)
        .patch(`/api/v1/deliveries/${taskId}/status`)
        .set('Authorization', `Bearer ${partnerToken}`)
        .send({ status: nextStatus });
      expect(stepRes.statusCode).toBe(200);
    }

    const deliveredRes = await request(app)
      .patch(`/api/v1/deliveries/${taskId}/status`)
      .set('Authorization', `Bearer ${partnerToken}`)
      .send({ status: 'DELIVERED', otp });
    expect(deliveredRes.statusCode).toBe(200);
    expect(deliveredRes.body.task.bookingStatus).toBe('ACTIVE');

    // Notifications & Admin analytics
    const notifRes = await request(app)
      .get('/api/v1/notifications')
      .set('Authorization', `Bearer ${borrowerToken}`);
    expect(notifRes.statusCode).toBe(200);
    expect(notifRes.body.unreadCount).toBeGreaterThan(0);

    const adminStats = await request(app)
      .get('/api/v1/admin/analytics')
      .set('Authorization', `Bearer ${adminToken}`);
    expect(adminStats.statusCode).toBe(200);
    expect(adminStats.body.metrics.activeBookings).toBe(1);
  });
});
