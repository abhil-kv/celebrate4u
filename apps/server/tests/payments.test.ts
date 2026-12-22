import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import mongoose, { Types } from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import request from 'supertest';
import type { Express } from 'express';
import crypto from 'node:crypto';

import { createApp } from '../src/app.js';
import { env } from '../src/lib/env.js';
import { User } from '../src/models/User.js';
import { Session } from '../src/models/Session.js';
import { Draft } from '../src/models/Draft.js';
import { Order } from '../src/models/Order.js';
import { signedInAgent as signIn } from './helpers/auth.js';

let mongod: MongoMemoryServer;
let app: Express;

function signedInAgent(email: string) {
  return signIn(app, email);
}

function sampleDraft(userId: Types.ObjectId) {
  return {
    _id: new Types.ObjectId(),
    userId,
    eventType: 'wedding' as const,
    templateId: 'wedding-01',
    templateNo: 1,
    metadata: {
      schemaVersion: 1,
      meta: {
        draftId: 'sample-draft',
        eventType: 'wedding',
        templateId: 'wedding-01',
        templateNo: 1,
        title: 'Asha & Rahul Wedding',
        hosts: ['Asha', 'Rahul'],
        language: 'en',
      },
      sections: [],
      music: { enabled: false },
      theme: { palette: 'royal-ruby', fonts: { heading: 'serif', body: 'sans' } },
      privacy: {},
      rsvp: { enabled: false },
    },
  };
}

beforeAll(async () => {
  mongod = await MongoMemoryServer.create();
  await mongoose.connect(mongod.getUri());
  await Promise.all([User.init(), Session.init(), Draft.init(), Order.init()]);
  app = createApp({ dev: false, auth: { authRateLimitMax: 1000 } });
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongod.stop();
});

beforeEach(async () => {
  await Promise.all([
    User.deleteMany({}),
    Session.deleteMany({}),
    Draft.deleteMany({}),
    Order.deleteMany({}),
  ]);
});

describe('POST /api/payments/checkout', () => {
  it('requires authentication and CSRF', async () => {
    const anon = request.agent(app);
    const health = await anon.get('/api/health');
    const cookie = (health.headers['set-cookie'] as unknown as string[]).find((c) =>
      c.startsWith('csrf_token='),
    ) as string;
    const csrf = decodeURIComponent(cookie.split(';')[0].split('=')[1]);
    const unauth = await anon
      .post('/api/payments/checkout')
      .set('x-csrf-token', csrf)
      .send({ draftId: new Types.ObjectId().toHexString() });
    expect(unauth.status).toBe(401);

    const noCsrf = await request(app)
      .post('/api/payments/checkout')
      .send({ draftId: new Types.ObjectId().toHexString() });
    expect(noCsrf.status).toBe(403);
  });

  it('rejects invalid draft IDs with 400', async () => {
    const { agent, token } = await signedInAgent('a@example.com');
    const res = await agent
      .post('/api/payments/checkout')
      .set('x-csrf-token', token)
      .send({ draftId: 'invalid-id' });
    expect(res.status).toBe(400);
  });

  it('returns 404 if draft does not exist', async () => {
    const { agent, token } = await signedInAgent('a@example.com');
    const res = await agent
      .post('/api/payments/checkout')
      .set('x-csrf-token', token)
      .send({ draftId: new Types.ObjectId().toHexString() });
    expect(res.status).toBe(404);
  });

  it('returns 404 if draft belongs to another user', async () => {
    const { userId: otherUser } = await signedInAgent('other@example.com');
    const draft = await Draft.create(sampleDraft(new Types.ObjectId(otherUser)));

    const { agent, token } = await signedInAgent('user@example.com');
    const res = await agent
      .post('/api/payments/checkout')
      .set('x-csrf-token', token)
      .send({ draftId: draft._id.toHexString() });
    expect(res.status).toBe(404);
  });

  it('creates an order and returns checkout configuration', async () => {
    const { agent, token, userId } = await signedInAgent('a@example.com');
    const draft = await Draft.create(sampleDraft(new Types.ObjectId(userId)));

    const res = await agent
      .post('/api/payments/checkout')
      .set('x-csrf-token', token)
      .send({ draftId: draft._id.toHexString() });

    expect(res.status).toBe(200);
    expect(res.body.keyId).toBeDefined();
    expect(res.body.orderId).toBeDefined();
    expect(res.body.amount).toBe(env.PLAN_PRICE_PAISE);
    expect(res.body.currency).toBe('INR');
    expect(res.body.alreadyPaid).toBe(false);

    const savedOrder = await Order.findOne({ draftId: draft._id });
    expect(savedOrder).not.toBeNull();
    expect(savedOrder?.status).toBe('created');
    expect(savedOrder?.razorpayOrderId).toBe(res.body.orderId);
  });

  it('reuses an existing created order when called repeatedly', async () => {
    const { agent, token, userId } = await signedInAgent('a@example.com');
    const draft = await Draft.create(sampleDraft(new Types.ObjectId(userId)));

    const res1 = await agent
      .post('/api/payments/checkout')
      .set('x-csrf-token', token)
      .send({ draftId: draft._id.toHexString() });

    const res2 = await agent
      .post('/api/payments/checkout')
      .set('x-csrf-token', token)
      .send({ draftId: draft._id.toHexString() });

    expect(res1.body.orderId).toBe(res2.body.orderId);
    const count = await Order.countDocuments({ draftId: draft._id });
    expect(count).toBe(1);
  });

  it('returns alreadyPaid: true if draft is already marked as paid', async () => {
    const { agent, token, userId } = await signedInAgent('a@example.com');
    const draft = await Draft.create({
      ...sampleDraft(new Types.ObjectId(userId)),
      isPaid: true,
    });

    const res = await agent
      .post('/api/payments/checkout')
      .set('x-csrf-token', token)
      .send({ draftId: draft._id.toHexString() });

    expect(res.status).toBe(200);
    expect(res.body.alreadyPaid).toBe(true);
  });
});

describe('POST /api/payments/verify', () => {
  it('requires authentication and CSRF', async () => {
    const anon = request.agent(app);
    const health = await anon.get('/api/health');
    const cookie = (health.headers['set-cookie'] as unknown as string[]).find((c) =>
      c.startsWith('csrf_token='),
    ) as string;
    const csrf = decodeURIComponent(cookie.split(';')[0].split('=')[1]);
    const unauth = await anon
      .post('/api/payments/verify')
      .set('x-csrf-token', csrf)
      .send({
        razorpay_order_id: 'order_123',
        razorpay_payment_id: 'pay_123',
        razorpay_signature: 'sig_123',
      });
    expect(unauth.status).toBe(401);
  });

  it('returns 404 for unknown order ID', async () => {
    const { agent, token } = await signedInAgent('a@example.com');
    const res = await agent.post('/api/payments/verify').set('x-csrf-token', token).send({
      razorpay_order_id: 'order_unknown',
      razorpay_payment_id: 'pay_123',
      razorpay_signature: 'sig_123',
    });
    expect(res.status).toBe(404);
  });

  it('rejects invalid signature on a non-mock order', async () => {
    const { agent, token, userId } = await signedInAgent('a@example.com');
    const draft = await Draft.create(sampleDraft(new Types.ObjectId(userId)));
    const order = await Order.create({
      userId: new Types.ObjectId(userId),
      draftId: draft._id,
      razorpayOrderId: 'order_real_12345',
      amount: 49900,
      currency: 'INR',
      status: 'created',
    });

    const res = await agent.post('/api/payments/verify').set('x-csrf-token', token).send({
      razorpay_order_id: order.razorpayOrderId,
      razorpay_payment_id: 'pay_12345',
      razorpay_signature: 'invalid_signature_hex',
    });

    expect(res.status).toBe(400);
    const updatedOrder = await Order.findById(order._id);
    expect(updatedOrder?.status).toBe('failed');
  });

  it('verifies valid signature, marks order paid and updates draft.isPaid', async () => {
    const { agent, token, userId } = await signedInAgent('a@example.com');
    const draft = await Draft.create(sampleDraft(new Types.ObjectId(userId)));
    const razorpayOrderId = 'order_test_999';
    const razorpayPaymentId = 'pay_test_999';

    const validSignature = crypto
      .createHmac('sha256', env.RAZORPAY_KEY_SECRET)
      .update(`${razorpayOrderId}|${razorpayPaymentId}`)
      .digest('hex');

    const order = await Order.create({
      userId: new Types.ObjectId(userId),
      draftId: draft._id,
      razorpayOrderId,
      amount: 49900,
      currency: 'INR',
      status: 'created',
    });

    const res = await agent.post('/api/payments/verify').set('x-csrf-token', token).send({
      razorpay_order_id: razorpayOrderId,
      razorpay_payment_id: razorpayPaymentId,
      razorpay_signature: validSignature,
      draftId: draft._id.toHexString(),
    });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.status).toBe('paid');

    const updatedOrder = await Order.findById(order._id);
    expect(updatedOrder?.status).toBe('paid');
    expect(updatedOrder?.razorpayPaymentId).toBe(razorpayPaymentId);
    expect(updatedOrder?.paidAt).toBeDefined();

    const updatedDraft = await Draft.findById(draft._id);
    expect(updatedDraft?.isPaid).toBe(true);
  });

  it('is idempotent when verified multiple times', async () => {
    const { agent, token, userId } = await signedInAgent('a@example.com');
    const draft = await Draft.create(sampleDraft(new Types.ObjectId(userId)));
    const razorpayOrderId = 'order_mock_test_1';
    const razorpayPaymentId = 'pay_mock_test_1';

    await Order.create({
      userId: new Types.ObjectId(userId),
      draftId: draft._id,
      razorpayOrderId,
      amount: 49900,
      currency: 'INR',
      status: 'paid',
      razorpayPaymentId,
      paidAt: new Date(),
    });

    const res = await agent.post('/api/payments/verify').set('x-csrf-token', token).send({
      razorpay_order_id: razorpayOrderId,
      razorpay_payment_id: razorpayPaymentId,
      razorpay_signature: 'any_signature',
    });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.status).toBe('paid');
  });
});

describe('GET /api/payments/status/:draftId', () => {
  it('requires authentication', async () => {
    const res = await request(app).get(
      `/api/payments/status/${new Types.ObjectId().toHexString()}`,
    );
    expect(res.status).toBe(401);
  });

  it('returns isPaid: false when unpaid', async () => {
    const { agent, userId } = await signedInAgent('a@example.com');
    const draft = await Draft.create(sampleDraft(new Types.ObjectId(userId)));

    const res = await agent.get(`/api/payments/status/${draft._id.toHexString()}`);
    expect(res.status).toBe(200);
    expect(res.body.isPaid).toBe(false);
  });

  it('returns isPaid: true when order is paid', async () => {
    const { agent, userId } = await signedInAgent('a@example.com');
    const draft = await Draft.create(sampleDraft(new Types.ObjectId(userId)));
    await Order.create({
      userId: new Types.ObjectId(userId),
      draftId: draft._id,
      razorpayOrderId: 'order_status_test',
      razorpayPaymentId: 'pay_status_test',
      amount: 49900,
      currency: 'INR',
      status: 'paid',
      paidAt: new Date(),
    });

    const res = await agent.get(`/api/payments/status/${draft._id.toHexString()}`);
    expect(res.status).toBe(200);
    expect(res.body.isPaid).toBe(true);
    expect(res.body.amount).toBe(49900);
  });
});
