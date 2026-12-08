import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const SESSION_SECRET = process.env.ORDER_SIGNING_SECRET || crypto.randomBytes(32).toString('hex');

// Authoritative server-side catalog & configurable pricing mirror.
// Update configuredUnitPrice (NGN) and shippingFeeNGN when Mobilab finalizes pricing.
const SERVER_CATALOG: Record<
  string,
  {
    id: string;
    slug: string;
    name: string;
    configuredUnitPrice: number | null;
    inStock: boolean;
  }
> = {
  'hpv-e6-e7-rapid-test': {
    id: 'hpv-e6-e7-rapid-test',
    slug: 'hpv-test',
    name: 'HPV E6/E7 OncoProtein Rapid Test',
    configuredUnitPrice: null,
    inStock: true,
  },
  'hpv-e6-e7-twin-pack': {
    id: 'hpv-e6-e7-twin-pack',
    slug: 'hpv-test-twin-pack',
    name: 'HPV E6/E7 OncoProtein Rapid Test — Twin Pack',
    configuredUnitPrice: null,
    inStock: true,
  },
  'hpv-e6-e7-family-pack': {
    id: 'hpv-e6-e7-family-pack',
    slug: 'hpv-test-5-pack',
    name: 'HPV E6/E7 OncoProtein Rapid Test — Care Pack (5 Kits)',
    configuredUnitPrice: null,
    inStock: true,
  },
};

const SERVER_SHIPPING_FEE_NGN: number | null = null;

interface StoredOrder {
  reference: string;
  mode: 'paystack' | 'flutterwave' | 'demo';
  paymentStatus: 'verified_live' | 'demo_pending_pricing' | 'demo_verified';
  gateway: string;
  createdAt: string;
  customer: {
    fullName: string;
    phone: string;
    email: string;
    address: string;
    state: string;
    city: string;
    instructions: string;
  };
  items: Array<{
    id: string;
    name: string;
    quantity: number;
    unitPrice: number | null;
  }>;
  subtotal: number | null;
  shippingFee: number | null;
  totalAmount: number | null;
}

const ordersStore = new Map<string, StoredOrder>();
const contactInquiries: Array<{
  reference: string;
  name: string;
  email: string;
  phone: string;
  message: string;
  createdAt: string;
}> = [];

function cleanString(value: unknown, maxLength = 300): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLength);
}

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function signDemoToken(reference: string, email: string): string {
  return crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(`${reference}:${email.toLowerCase()}`)
    .digest('hex');
}

function verifyDemoToken(reference: string, email: string, token: string): boolean {
  const expected = signDemoToken(reference, email);
  const a = Buffer.from(expected, 'utf8');
  const b = Buffer.from(token, 'utf8');
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '100kb' }));

  // Public payment gateway availability (never exposes secret keys)
  app.get('/api/config/payment', (_req, res) => {
    const paystackConfigured = Boolean(process.env.PAYSTACK_SECRET_KEY);
    const flutterwaveConfigured = Boolean(process.env.FLUTTERWAVE_SECRET_KEY);
    const priceConfigured = SERVER_CATALOG['hpv-e6-e7-rapid-test'].configuredUnitPrice !== null;

    res.json({
      paystackConfigured,
      flutterwaveConfigured,
      paystackPublicKey: process.env.PAYSTACK_PUBLIC_KEY || '',
      flutterwavePublicKey: process.env.FLUTTERWAVE_PUBLIC_KEY || '',
      priceConfigured,
      demoMode: !priceConfigured || (!paystackConfigured && !flutterwaveConfigured),
    });
  });

  // Create server-verified checkout session
  app.post('/api/orders/create-session', async (req, res) => {
    try {
      const body = req.body || {};
      const customerRaw = body.customer || {};
      const itemsRaw = Array.isArray(body.items) ? body.items : [];
      const gatewayRaw = cleanString(body.paymentMethod, 32).toLowerCase();
      const paymentMethod =
        gatewayRaw === 'paystack' || gatewayRaw === 'flutterwave' ? gatewayRaw : 'demo';

      const customer = {
        fullName: cleanString(customerRaw.fullName, 120),
        phone: cleanString(customerRaw.phone, 40),
        email: cleanString(customerRaw.email, 160),
        address: cleanString(customerRaw.address, 240),
        state: cleanString(customerRaw.state, 80),
        city: cleanString(customerRaw.city, 80),
        instructions: cleanString(customerRaw.instructions, 500),
      };

      if (!customer.fullName || customer.fullName.length < 2) {
        return res.status(400).json({ error: 'Please provide your full name.' });
      }
      if (!customer.phone || customer.phone.length < 7) {
        return res.status(400).json({ error: 'Please provide a valid phone number.' });
      }
      if (!customer.email || !isValidEmail(customer.email)) {
        return res.status(400).json({ error: 'Please provide a valid email address.' });
      }
      if (!customer.address || !customer.state || !customer.city) {
        return res.status(400).json({ error: 'Please complete your delivery address, state, and city.' });
      }
      if (itemsRaw.length === 0) {
        return res.status(400).json({ error: 'Your shopping cart is empty.' });
      }

      const verifiedItems: StoredOrder['items'] = [];
      let computedSubtotal: number | null = 0;

      for (const rawItem of itemsRaw) {
        const productId = cleanString(rawItem?.id, 64);
        const qty = Number(rawItem?.quantity);
        const catalogProduct = SERVER_CATALOG[productId];
        if (!catalogProduct || !Number.isInteger(qty) || qty < 1 || qty > 50) {
          return res.status(400).json({ error: 'Invalid cart item or quantity.' });
        }
        verifiedItems.push({
          id: catalogProduct.id,
          name: catalogProduct.name,
          quantity: qty,
          unitPrice: catalogProduct.configuredUnitPrice,
        });
        if (catalogProduct.configuredUnitPrice === null || computedSubtotal === null) {
          computedSubtotal = null;
        } else {
          computedSubtotal += catalogProduct.configuredUnitPrice * qty;
        }
      }

      const shippingFee = computedSubtotal !== null ? SERVER_SHIPPING_FEE_NGN ?? 0 : null;
      const totalAmount =
        computedSubtotal !== null && shippingFee !== null ? computedSubtotal + shippingFee : null;

      const reference = `MLB-${Date.now().toString(36).toUpperCase()}-${crypto
        .randomBytes(3)
        .toString('hex')
        .toUpperCase()}`;

      const appBaseUrl =
        process.env.APP_URL || `${req.protocol}://${req.get('host') || 'localhost:3000'}`;

      // Live Paystack initialization when secret key + configured price are both active
      if (paymentMethod === 'paystack' && process.env.PAYSTACK_SECRET_KEY && totalAmount && totalAmount > 0) {
        const paystackRes = await fetch('https://api.paystack.co/transaction/initialize', {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            email: customer.email,
            amount: Math.round(totalAmount * 100),
            currency: 'NGN',
            reference,
            callback_url: `${appBaseUrl}/order-success?reference=${encodeURIComponent(reference)}&gateway=paystack`,
            metadata: {
              customer_name: customer.fullName,
              phone: customer.phone,
              state: customer.state,
              city: customer.city,
            },
          }),
        });
        const paystackData = (await paystackRes.json()) as {
          status?: boolean;
          message?: string;
          data?: { authorization_url?: string; reference?: string };
        };

        if (!paystackRes.ok || !paystackData.status || !paystackData.data?.authorization_url) {
          return res.status(502).json({
            error: paystackData.message || 'Unable to initialize Paystack checkout.',
          });
        }

        ordersStore.set(reference, {
          reference,
          mode: 'paystack',
          paymentStatus: 'demo_pending_pricing',
          gateway: 'Paystack',
          createdAt: new Date().toISOString(),
          customer,
          items: verifiedItems,
          subtotal: computedSubtotal,
          shippingFee,
          totalAmount,
        });

        return res.json({
          mode: 'live',
          gateway: 'paystack',
          reference,
          authorizationUrl: paystackData.data.authorization_url,
        });
      }

      // Live Flutterwave initialization when secret key + configured price are both active
      if (
        paymentMethod === 'flutterwave' &&
        process.env.FLUTTERWAVE_SECRET_KEY &&
        totalAmount &&
        totalAmount > 0
      ) {
        const flwRes = await fetch('https://api.flutterwave.com/v3/payments', {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${process.env.FLUTTERWAVE_SECRET_KEY}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            tx_ref: reference,
            amount: totalAmount,
            currency: 'NGN',
            redirect_url: `${appBaseUrl}/order-success?reference=${encodeURIComponent(reference)}&gateway=flutterwave`,
            customer: {
              email: customer.email,
              phonenumber: customer.phone,
              name: customer.fullName,
            },
            customizations: {
              title: 'Mobilab – Mobile Diagnostics Lab',
              description: 'HPV E6/E7 OncoProtein Rapid Test Order',
            },
          }),
        });
        const flwData = (await flwRes.json()) as {
          status?: string;
          message?: string;
          data?: { link?: string };
        };

        if (!flwRes.ok || flwData.status !== 'success' || !flwData.data?.link) {
          return res.status(502).json({
            error: flwData.message || 'Unable to initialize Flutterwave checkout.',
          });
        }

        ordersStore.set(reference, {
          reference,
          mode: 'flutterwave',
          paymentStatus: 'demo_pending_pricing',
          gateway: 'Flutterwave',
          createdAt: new Date().toISOString(),
          customer,
          items: verifiedItems,
          subtotal: computedSubtotal,
          shippingFee,
          totalAmount,
        });

        return res.json({
          mode: 'live',
          gateway: 'flutterwave',
          reference,
          authorizationUrl: flwData.data.link,
        });
      }

      // Clearly labelled Test/Demo checkout session when keys or official pricing are not yet configured
      const orderRecord: StoredOrder = {
        reference,
        mode: 'demo',
        paymentStatus: totalAmount === null ? 'demo_pending_pricing' : 'demo_verified',
        gateway:
          paymentMethod === 'paystack'
            ? 'Paystack (Test / Demo Mode)'
            : paymentMethod === 'flutterwave'
            ? 'Flutterwave (Test / Demo Mode)'
            : 'Mobilab Demo Order Request',
        createdAt: new Date().toISOString(),
        customer,
        items: verifiedItems,
        subtotal: computedSubtotal,
        shippingFee,
        totalAmount,
      };
      ordersStore.set(reference, orderRecord);

      return res.json({
        mode: 'demo',
        gateway: paymentMethod,
        reference,
        demoToken: signDemoToken(reference, customer.email),
        order: orderRecord,
      });
    } catch {
      return res.status(500).json({ error: 'Failed to prepare checkout session.' });
    }
  });

  // Server-side payment & order verification
  app.post('/api/orders/verify', async (req, res) => {
    try {
      const reference = cleanString(req.body?.reference, 80);
      const gateway = cleanString(req.body?.gateway, 32).toLowerCase();
      const transactionId = cleanString(req.body?.transactionId, 80);
      const demoToken = cleanString(req.body?.demoToken, 128);

      if (!reference) {
        return res.status(400).json({ error: 'Order reference is required.' });
      }

      const existingOrder = ordersStore.get(reference);
      if (!existingOrder) {
        return res.status(404).json({ error: 'Order reference not found.' });
      }

      if (gateway === 'paystack' && process.env.PAYSTACK_SECRET_KEY && existingOrder.mode === 'paystack') {
        const verifyRes = await fetch(
          `https://api.paystack.co/transaction/verify/${encodeURIComponent(reference)}`,
          {
            headers: {
              Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}`,
            },
          }
        );
        const verifyData = (await verifyRes.json()) as {
          status?: boolean;
          data?: { status?: string; amount?: number };
        };
        if (
          !verifyRes.ok ||
          !verifyData.status ||
          verifyData.data?.status !== 'success' ||
          (existingOrder.totalAmount !== null &&
            verifyData.data?.amount !== Math.round(existingOrder.totalAmount * 100))
        ) {
          return res.status(400).json({ error: 'Paystack transaction verification failed.' });
        }
        existingOrder.paymentStatus = 'verified_live';
        ordersStore.set(reference, existingOrder);
        return res.json({ verified: true, order: existingOrder });
      }

      if (
        gateway === 'flutterwave' &&
        process.env.FLUTTERWAVE_SECRET_KEY &&
        existingOrder.mode === 'flutterwave' &&
        transactionId
      ) {
        const verifyRes = await fetch(
          `https://api.flutterwave.com/v3/transactions/${encodeURIComponent(transactionId)}/verify`,
          {
            headers: {
              Authorization: `Bearer ${process.env.FLUTTERWAVE_SECRET_KEY}`,
            },
          }
        );
        const verifyData = (await verifyRes.json()) as {
          status?: string;
          data?: { status?: string; tx_ref?: string; amount?: number };
        };
        if (
          !verifyRes.ok ||
          verifyData.status !== 'success' ||
          verifyData.data?.status !== 'successful' ||
          verifyData.data?.tx_ref !== reference
        ) {
          return res.status(400).json({ error: 'Flutterwave transaction verification failed.' });
        }
        existingOrder.paymentStatus = 'verified_live';
        ordersStore.set(reference, existingOrder);
        return res.json({ verified: true, order: existingOrder });
      }

      // Demo checkout verification via server-issued HMAC token
      if (existingOrder.mode === 'demo') {
        if (!demoToken || !verifyDemoToken(reference, existingOrder.customer.email, demoToken)) {
          return res.status(403).json({ error: 'Invalid checkout verification token.' });
        }
        return res.json({ verified: true, order: existingOrder });
      }

      return res.status(400).json({ error: 'Unable to verify payment.' });
    } catch {
      return res.status(500).json({ error: 'Verification request failed.' });
    }
  });

  // Contact form submission endpoint
  app.post('/api/contact', (req, res) => {
    const name = cleanString(req.body?.name, 120);
    const email = cleanString(req.body?.email, 160);
    const phone = cleanString(req.body?.phone, 40);
    const message = cleanString(req.body?.message, 2000);

    if (!name || name.length < 2) {
      return res.status(400).json({ error: 'Please enter your name.' });
    }
    if (!email || !isValidEmail(email)) {
      return res.status(400).json({ error: 'Please enter a valid email address.' });
    }
    if (!phone || phone.length < 7) {
      return res.status(400).json({ error: 'Please enter a valid phone number.' });
    }
    if (!message || message.length < 10) {
      return res.status(400).json({ error: 'Please enter a message of at least 10 characters.' });
    }

    const reference = `INQ-${Date.now().toString(36).toUpperCase()}`;
    contactInquiries.push({
      reference,
      name,
      email,
      phone,
      message,
      createdAt: new Date().toISOString(),
    });

    return res.status(201).json({
      received: true,
      reference,
      message: 'Your enquiry has been logged with Mobilab Customer Support.',
    });
  });

  // Vite dev middleware or production static serving + SPA fallback
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Mobilab server listening on port ${PORT}`);
  });
}

startServer();
