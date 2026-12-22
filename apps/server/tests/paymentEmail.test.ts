import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import type { Express } from 'express';
import type { InvitationMetadata } from '@lets-celebrate/shared';

// Brevo is mocked: tests never contact the provider.
const sent: { to: string; subject: string; htmlContent: string; textContent?: string }[] =
  [];
const mail = vi.hoisted(() => ({ fail: false }));
vi.mock('../src/services/email/email.service.js', async (importOriginal) => {
  const actual =
    await importOriginal<typeof import('../src/services/email/email.service.js')>();
  return {
    ...actual,
    sendEmail: async (o: {
      to: string;
      subject: string;
      htmlContent: string;
      textContent?: string;
    }) => {
      if (mail.fail) throw new actual.EmailDeliveryError('mock failure', 500, 'mock');
      sent.push(o);
    },
  };
});

import { createApp } from '../src/app.js';
import { Asset } from '../src/models/Asset.js';
import { Draft } from '../src/models/Draft.js';
import { Invitation } from '../src/models/Invitation.js';
import { Order } from '../src/models/Order.js';
import { Session } from '../src/models/Session.js';
import { User } from '../src/models/User.js';
import { paymentSuccessTemplate } from '../src/services/email/templates/payment-success.template.js';
import { signedInAgent as signIn } from './helpers/auth.js';

let mongod: MongoMemoryServer;
let app: Express;

type Signed = Awaited<ReturnType<typeof signIn>>;

/** A draft with everything the submit checklist blocks on already filled in. */
async function readyDraft(s: Signed, title = 'Asha & Dev'): Promise<string> {
  const created = await s.agent
    .post('/api/drafts')
    .set('x-csrf-token', s.token)
    .send({ eventType: 'wedding', templateId: 'wedding-01' });
  expect(created.status).toBe(201);
  const draftId = created.body.draftId as string;

  const current = (await s.agent.get(`/api/drafts/${draftId}`)).body.draft
    .metadata as InvitationMetadata;
  const m = structuredClone(current);
  m.meta.title = title;
  m.eventData.hosts = [{ name: 'Asha Verma' }, { name: 'Dev Malhotra' }];
  m.eventData.date = '2099-02-14';
  m.eventData.venue = { name: 'Lakeview Banquet', address: '12 Lake Road, Pune' };
  for (const section of m.sections) {
    for (const el of section.elements) {
      if (el.image) el.image.alt = 'A photo of the couple';
    }
  }
  const saved = await s.agent
    .put(`/api/drafts/${draftId}`)
    .set('x-csrf-token', s.token)
    .send({ metadata: m });
  expect(saved.status).toBe(200);
  return draftId;
}

async function pay(s: Signed, draftId: string) {
  const checkout = await s.agent
    .post('/api/payments/checkout')
    .set('x-csrf-token', s.token)
    .send({ draftId });
  expect(checkout.status).toBe(200);
  return s.agent.post('/api/payments/verify').set('x-csrf-token', s.token).send({
    razorpay_order_id: checkout.body.orderId,
    razorpay_payment_id: 'pay_mock_1',
    razorpay_signature: 'mock_signature',
    draftId,
  });
}

beforeAll(async () => {
  mongod = await MongoMemoryServer.create();
  await mongoose.connect(mongod.getUri());
  await Promise.all([
    User.init(),
    Session.init(),
    Draft.init(),
    Order.init(),
    Invitation.init(),
    Asset.init(),
  ]);
  app = createApp({ dev: false, auth: { authRateLimitMax: 1000 } });
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongod.stop();
});

beforeEach(async () => {
  sent.length = 0;
  mail.fail = false;
  await Promise.all([
    User.deleteMany({}),
    Session.deleteMany({}),
    Draft.deleteMany({}),
    Order.deleteMany({}),
    Invitation.deleteMany({}),
    Asset.deleteMany({}),
  ]);
});

describe('paymentSuccessTemplate', () => {
  it('renders the thank-you message with the event and website link', () => {
    const { htmlContent, textContent } = paymentSuccessTemplate({
      brand: 'Chaaril',
      eventName: 'Asha & Dev',
      url: 'https://example.com/i/abc123',
    });
    for (const out of [htmlContent, textContent]) {
      expect(out).toContain('Thank you for choosing');
      expect(out).toContain('Chaaril');
      expect(out).toContain('Your payment was successful');
      expect(out).toContain('https://example.com/i/abc123');
      expect(out).toContain('With love');
    }
    expect(htmlContent).toContain('Asha &amp; Dev');
    expect(textContent).toContain('Asha & Dev');
  });

  it('lists a light and dark invite link for every supported language', () => {
    const { htmlContent, textContent } = paymentSuccessTemplate({
      brand: 'Chaaril',
      eventName: 'Asha & Dev',
      url: 'http://localhost:3000/i/bIaTjxkBuppa',
    });
    for (const lang of ['en', 'hi', 'de', 'es', 'it', 'ar']) {
      for (const theme of ['light', 'dark']) {
        const link = `http://localhost:3000/i/bIaTjxkBuppa?lang=${lang}&theme=${theme}`;
        expect(textContent).toContain(link);
        expect(htmlContent).toContain(link.replace(/&/g, '&amp;'));
      }
    }
    // The original plain link is still present.
    expect(textContent).toContain('Your Website: http://localhost:3000/i/bIaTjxkBuppa\n');
  });

  it('escapes HTML in the event name', () => {
    const { htmlContent } = paymentSuccessTemplate({
      brand: 'Chaaril',
      eventName: '<script>alert(1)</script>',
      url: 'https://example.com/i/x',
    });
    expect(htmlContent).not.toContain('<script>');
    expect(htmlContent).toContain('&lt;script&gt;');
  });
});

describe('POST /api/payments/verify email', () => {
  it('emails the user their website link after a successful payment', async () => {
    const s = await signIn(app, 'asha@example.com');
    const draftId = await readyDraft(s);

    const res = await pay(s, draftId);

    expect(res.status).toBe(200);
    expect(res.body.url).toMatch(/\/i\//);
    expect(sent).toHaveLength(1);
    expect(sent[0].to).toBe('asha@example.com');
    expect(sent[0].htmlContent).toContain('Asha &amp; Dev');
    expect(sent[0].htmlContent).toContain(res.body.url);
  });

  it('does not send a second email when the payment is verified again', async () => {
    const s = await signIn(app, 'asha@example.com');
    const draftId = await readyDraft(s);
    const first = await pay(s, draftId);
    expect(first.status).toBe(200);

    const order = await Order.findOne({ draftId });
    const again = await s.agent
      .post('/api/payments/verify')
      .set('x-csrf-token', s.token)
      .send({
        razorpay_order_id: order?.razorpayOrderId,
        razorpay_payment_id: 'pay_mock_1',
        razorpay_signature: 'mock_signature',
      });

    expect(again.status).toBe(200);
    expect(sent).toHaveLength(1);
  });

  it('still succeeds when the email provider fails', async () => {
    mail.fail = true;
    const s = await signIn(app, 'asha@example.com');
    const draftId = await readyDraft(s);

    const res = await pay(s, draftId);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.url).toBeDefined();
  });

  it('sends no email when the invitation could not be published yet', async () => {
    const s = await signIn(app, 'asha@example.com');
    const created = await s.agent
      .post('/api/drafts')
      .set('x-csrf-token', s.token)
      .send({ eventType: 'wedding', templateId: 'wedding-01' });

    const res = await pay(s, created.body.draftId as string);

    expect(res.status).toBe(200);
    expect(res.body.url).toBeUndefined();
    expect(sent).toHaveLength(0);
  });
});
