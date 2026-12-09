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
    configuredUnitPrice: 30000,
    inStock: true,
  },
  'hpv-e6-e7-twin-pack': {
    id: 'hpv-e6-e7-twin-pack',
    slug: 'hpv-test-twin-pack',
    name: 'HPV E6/E7 OncoProtein Rapid Test — Twin Pack',
    configuredUnitPrice: 60000,
    inStock: true,
  },
  'hpv-e6-e7-family-pack': {
    id: 'hpv-e6-e7-family-pack',
    slug: 'hpv-test-5-pack',
    name: 'HPV E6/E7 OncoProtein Rapid Test — Care Pack (5 Kits)',
    configuredUnitPrice: 150000,
    inStock: true,
  },
};

const SERVER_SHIPPING_FEE_NGN: number | null = null;

const BANK_TRANSFER_DETAILS = {
  bankName: 'Moniepoint',
  accountNumber: '5333764998',
  accountName: 'Mobile diagnostic nig ltd',
};

interface StoredOrder {
  reference: string;
  mode: 'bank_transfer' | 'monnify' | 'paystack' | 'flutterwave';
  paymentStatus: 'verified_live' | 'awaiting_transfer' | 'transfer_submitted';
  gateway: string;
  isAutomatedGateway?: boolean;
  gatewayTransactionReference?: string;
  paidAt?: string;
  lastPolledAt?: number;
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
  bankDetails?: typeof BANK_TRANSFER_DETAILS;
  transferSubmission?: {
    senderName: string;
    transferReference: string;
    submittedAt: string;
  };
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

function signSessionToken(reference: string, email: string): string {
  return crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(`${reference}:${email.toLowerCase()}`)
    .digest('hex');
}

function verifySessionToken(reference: string, email: string, token: string): boolean {
  const expected = signSessionToken(reference, email);
  const a = Buffer.from(expected, 'utf8');
  const b = Buffer.from(token, 'utf8');
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

function safeHexSignatureEqual(expectedHex: string, receivedHeader: string): boolean {
  const normalizedExpected = expectedHex.trim().toLowerCase();
  const normalizedReceived = receivedHeader.trim().toLowerCase();
  if (!normalizedExpected || normalizedExpected.length !== normalizedReceived.length) {
    return false;
  }
  const a = Buffer.from(normalizedExpected, 'utf8');
  const b = Buffer.from(normalizedReceived, 'utf8');
  return crypto.timingSafeEqual(a, b);
}

function getMonnifyBaseUrl(): string {
  const configured = cleanString(process.env.MONNIFY_BASE_URL, 80).replace(/\/+$/, '');
  if (configured === 'https://sandbox.monnify.com') {
    return 'https://sandbox.monnify.com';
  }
  return 'https://api.monnify.com';
}

function isMonnifyConfigured(): boolean {
  return Boolean(
    process.env.MONNIFY_API_KEY &&
      process.env.MONNIFY_SECRET_KEY &&
      process.env.MONNIFY_CONTRACT_CODE
  );
}

async function getMonnifyAccessToken(): Promise<string> {
  const apiKey = process.env.MONNIFY_API_KEY || '';
  const secretKey = process.env.MONNIFY_SECRET_KEY || '';
  const basicAuth = Buffer.from(`${apiKey}:${secretKey}`).toString('base64');

  const authRes = await fetch(`${getMonnifyBaseUrl()}/api/v1/auth/login`, {
    method: 'POST',
    headers: {
      Authorization: `Basic ${basicAuth}`,
      'Content-Type': 'application/json',
    },
  });

  const authData = (await authRes.json()) as {
    requestSuccessful?: boolean;
    responseMessage?: string;
    responseBody?: { accessToken?: string };
  };

  if (!authRes.ok || !authData.requestSuccessful || !authData.responseBody?.accessToken) {
    throw new Error(authData.responseMessage || 'Monnify authentication failed.');
  }
  return authData.responseBody.accessToken;
}

async function queryMonnifyTransactionPaid(
  transactionReference: string,
  expectedAmountNaira: number | null
): Promise<{ paid: boolean; paidAt?: string }> {
  if (!isMonnifyConfigured() || !transactionReference) {
    return { paid: false };
  }
  const accessToken = await getMonnifyAccessToken();
  const res = await fetch(
    `${getMonnifyBaseUrl()}/api/v2/transactions/${encodeURIComponent(transactionReference)}`,
    {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    }
  );
  const data = (await res.json()) as {
    requestSuccessful?: boolean;
    responseBody?: {
      paymentStatus?: string;
      amountPaid?: number;
      currencyCode?: string;
      paidOn?: string;
    };
  };
  const body = data.responseBody;
  if (!res.ok || !data.requestSuccessful || !body) {
    return { paid: false };
  }
  const currencyOk = !body.currencyCode || body.currencyCode.toUpperCase() === 'NGN';
  const amountOk =
    expectedAmountNaira === null || Number(body.amountPaid || 0) >= expectedAmountNaira;
  if (body.paymentStatus === 'PAID' && currencyOk && amountOk) {
    return { paid: true, paidAt: body.paidOn || new Date().toISOString() };
  }
  return { paid: false };
}

async function queryPaystackTransactionPaid(
  reference: string,
  expectedAmountNaira: number | null
): Promise<{ paid: boolean; paidAt?: string }> {
  if (!process.env.PAYSTACK_SECRET_KEY || !reference) {
    return { paid: false };
  }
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
    data?: {
      status?: string;
      amount?: number;
      currency?: string;
      paid_at?: string;
    };
  };
  const payload = verifyData.data;
  if (!verifyRes.ok || !verifyData.status || !payload) {
    return { paid: false };
  }
  const currencyOk = !payload.currency || payload.currency.toUpperCase() === 'NGN';
  const amountOk =
    expectedAmountNaira === null || Number(payload.amount || 0) >= Math.round(expectedAmountNaira * 100);
  if (payload.status === 'success' && currencyOk && amountOk) {
    return { paid: true, paidAt: payload.paid_at || new Date().toISOString() };
  }
  return { paid: false };
}

async function startServer() {
  const app = express();

  // Signed webhook endpoints must verify HMAC signatures against the exact raw request body
  app.post(
    '/api/webhooks/monnify',
    express.raw({ type: 'application/json', limit: '250kb' }),
    (req, res) => {
      const secretKey = process.env.MONNIFY_SECRET_KEY;
      if (!secretKey) {
        return res.status(503).json({ error: 'Monnify webhook secret is not configured.' });
      }

      const signature = req.header('monnify-signature') || '';
      if (!signature || !Buffer.isBuffer(req.body)) {
        return res.status(401).json({ error: 'Missing Monnify signature.' });
      }

      const computedSignature = crypto
        .createHmac('sha512', secretKey)
        .update(req.body)
        .digest('hex');

      if (!safeHexSignatureEqual(computedSignature, signature)) {
        return res.status(401).json({ error: 'Invalid Monnify webhook signature.' });
      }

      let payload: {
        eventType?: string;
        eventData?: {
          paymentReference?: string;
          transactionReference?: string;
          paymentStatus?: string;
          amountPaid?: number;
          currency?: string;
          paidOn?: string;
        };
      };
      try {
        payload = JSON.parse(req.body.toString('utf8'));
      } catch {
        return res.status(400).json({ error: 'Invalid JSON webhook payload.' });
      }

      if (
        payload.eventType === 'SUCCESSFUL_TRANSACTION' &&
        payload.eventData?.paymentStatus === 'PAID'
      ) {
        const reference = cleanString(payload.eventData.paymentReference, 80);
        const existingOrder = reference ? ordersStore.get(reference) : undefined;
        if (existingOrder && existingOrder.paymentStatus !== 'verified_live') {
          const amountPaid = Number(payload.eventData.amountPaid || 0);
          const currency = cleanString(payload.eventData.currency || 'NGN', 10).toUpperCase();
          const amountOk =
            existingOrder.totalAmount === null || amountPaid >= existingOrder.totalAmount;
          if (currency === 'NGN' && amountOk) {
            existingOrder.paymentStatus = 'verified_live';
            existingOrder.paidAt =
              cleanString(payload.eventData.paidOn, 60) || new Date().toISOString();
            if (payload.eventData.transactionReference) {
              existingOrder.gatewayTransactionReference = cleanString(
                payload.eventData.transactionReference,
                100
              );
            }
            ordersStore.set(reference, existingOrder);
          }
        }
      }

      return res.status(200).json({ received: true });
    }
  );

  app.post(
    '/api/webhooks/paystack',
    express.raw({ type: 'application/json', limit: '250kb' }),
    (req, res) => {
      const secretKey = process.env.PAYSTACK_SECRET_KEY;
      if (!secretKey) {
        return res.status(503).json({ error: 'Paystack webhook secret is not configured.' });
      }

      const signature =
        req.header('x-paystack-signature') || req.header('paystack-signature') || '';
      if (!signature || !Buffer.isBuffer(req.body)) {
        return res.status(401).json({ error: 'Missing Paystack signature.' });
      }

      const computedSignature = crypto
        .createHmac('sha512', secretKey)
        .update(req.body)
        .digest('hex');

      if (!safeHexSignatureEqual(computedSignature, signature)) {
        return res.status(401).json({ error: 'Invalid Paystack webhook signature.' });
      }

      let payload: {
        event?: string;
        data?: {
          status?: string;
          reference?: string;
          amount?: number;
          currency?: string;
          paid_at?: string;
        };
      };
      try {
        payload = JSON.parse(req.body.toString('utf8'));
      } catch {
        return res.status(400).json({ error: 'Invalid JSON webhook payload.' });
      }

      if (payload.event === 'charge.success' && payload.data?.status === 'success') {
        const reference = cleanString(payload.data.reference, 80);
        const existingOrder = reference ? ordersStore.get(reference) : undefined;
        if (existingOrder && existingOrder.paymentStatus !== 'verified_live') {
          const amountSubunit = Number(payload.data.amount || 0);
          const currency = cleanString(payload.data.currency || 'NGN', 10).toUpperCase();
          const amountOk =
            existingOrder.totalAmount === null ||
            amountSubunit >= Math.round(existingOrder.totalAmount * 100);
          if (currency === 'NGN' && amountOk) {
            existingOrder.paymentStatus = 'verified_live';
            existingOrder.paidAt =
              cleanString(payload.data.paid_at, 60) || new Date().toISOString();
            ordersStore.set(reference, existingOrder);
          }
        }
      }

      return res.status(200).json({ received: true });
    }
  );

  app.use(express.json({ limit: '100kb' }));

  // Public payment gateway availability (never exposes secret keys)
  app.get('/api/config/payment', (_req, res) => {
    const paystackConfigured = Boolean(process.env.PAYSTACK_SECRET_KEY);
    const flutterwaveConfigured = Boolean(process.env.FLUTTERWAVE_SECRET_KEY);
    const monnifyConfigured = isMonnifyConfigured();
    const priceConfigured = SERVER_CATALOG['hpv-e6-e7-rapid-test'].configuredUnitPrice !== null;

    res.json({
      bankTransfer: {
        enabled: true,
        ...BANK_TRANSFER_DETAILS,
      },
      monnifyConfigured,
      autoDetectBankTransfer: monnifyConfigured,
      paystackConfigured,
      flutterwaveConfigured,
      paystackPublicKey: process.env.PAYSTACK_PUBLIC_KEY || '',
      flutterwavePublicKey: process.env.FLUTTERWAVE_PUBLIC_KEY || '',
      webhookPaths: {
        monnify: '/api/webhooks/monnify',
        paystack: '/api/webhooks/paystack',
      },
      priceConfigured,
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
        gatewayRaw === 'bank_transfer' ||
        gatewayRaw === 'paystack' ||
        gatewayRaw === 'flutterwave'
          ? gatewayRaw
          : 'bank_transfer';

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

      // Live Paystack initialization (supports Pay with Transfer + Card + USSD) when configured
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
            channels: ['bank_transfer', 'card', 'ussd', 'bank'],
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
          paymentStatus: 'awaiting_transfer',
          gateway: 'Paystack (Transfer & Card)',
          isAutomatedGateway: true,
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
          sessionToken: signSessionToken(reference, customer.email),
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
          paymentStatus: 'awaiting_transfer',
          gateway: 'Flutterwave',
          isAutomatedGateway: true,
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

      // Moniepoint / Monnify Bank Transfer session
      if (paymentMethod === 'bank_transfer') {
        if (isMonnifyConfigured() && totalAmount && totalAmount > 0) {
          const monnifyBase = getMonnifyBaseUrl();
          const accessToken = await getMonnifyAccessToken();

          const initTxRes = await fetch(`${monnifyBase}/api/v1/merchant/transactions/init-transaction`, {
            method: 'POST',
            headers: {
              Authorization: `Bearer ${accessToken}`,
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              amount: totalAmount,
              customerName: customer.fullName,
              customerEmail: customer.email,
              paymentReference: reference,
              paymentDescription: 'Mobilab HPV E6/E7 OncoProtein Rapid Test Order',
              currencyCode: 'NGN',
              contractCode: process.env.MONNIFY_CONTRACT_CODE,
              redirectUrl: `${appBaseUrl}/order-success?reference=${encodeURIComponent(reference)}&gateway=monnify`,
              paymentMethods: ['ACCOUNT_TRANSFER'],
            }),
          });

          const initTxData = (await initTxRes.json()) as {
            requestSuccessful?: boolean;
            responseMessage?: string;
            responseBody?: { transactionReference?: string };
          };

          const transactionReference = initTxData.responseBody?.transactionReference || '';
          if (!initTxRes.ok || !initTxData.requestSuccessful || !transactionReference) {
            return res.status(502).json({
              error: initTxData.responseMessage || 'Unable to initialize Monnify transfer session.',
            });
          }

          const bankInitRes = await fetch(`${monnifyBase}/api/v1/merchant/bank-transfer/init-payment`, {
            method: 'POST',
            headers: {
              Authorization: `Bearer ${accessToken}`,
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({ transactionReference }),
          });

          const bankInitData = (await bankInitRes.json()) as {
            requestSuccessful?: boolean;
            responseMessage?: string;
            responseBody?: {
              bankName?: string;
              accountNumber?: string;
              accountName?: string;
            };
          };

          if (
            !bankInitRes.ok ||
            !bankInitData.requestSuccessful ||
            !bankInitData.responseBody?.accountNumber
          ) {
            return res.status(502).json({
              error: bankInitData.responseMessage || 'Unable to generate Monnify transfer account.',
            });
          }

          const dynamicBankDetails = {
            bankName: bankInitData.responseBody.bankName || 'Moniepoint Microfinance Bank',
            accountNumber: bankInitData.responseBody.accountNumber,
            accountName:
              bankInitData.responseBody.accountName || BANK_TRANSFER_DETAILS.accountName,
          };

          const monnifyOrder: StoredOrder = {
            reference,
            mode: 'monnify',
            paymentStatus: 'awaiting_transfer',
            gateway: 'Monnify Automated Bank Transfer',
            isAutomatedGateway: true,
            gatewayTransactionReference: transactionReference,
            createdAt: new Date().toISOString(),
            customer,
            items: verifiedItems,
            subtotal: computedSubtotal,
            shippingFee,
            totalAmount,
            bankDetails: dynamicBankDetails,
          };
          ordersStore.set(reference, monnifyOrder);

          return res.json({
            mode: 'bank_transfer',
            gateway: 'monnify',
            autoDetectEnabled: true,
            reference,
            sessionToken: signSessionToken(reference, customer.email),
            bankDetails: dynamicBankDetails,
            order: monnifyOrder,
          });
        }

        // Direct Moniepoint transfer account when Monnify merchant API keys are not active
        const bankOrderRecord: StoredOrder = {
          reference,
          mode: 'bank_transfer',
          paymentStatus: 'awaiting_transfer',
          gateway: 'Moniepoint Bank Transfer',
          isAutomatedGateway: false,
          createdAt: new Date().toISOString(),
          customer,
          items: verifiedItems,
          subtotal: computedSubtotal,
          shippingFee,
          totalAmount,
          bankDetails: BANK_TRANSFER_DETAILS,
        };
        ordersStore.set(reference, bankOrderRecord);

        return res.json({
          mode: 'bank_transfer',
          gateway: 'bank_transfer',
          autoDetectEnabled: false,
          reference,
          sessionToken: signSessionToken(reference, customer.email),
          bankDetails: BANK_TRANSFER_DETAILS,
          order: bankOrderRecord,
        });
      }

      return res.status(400).json({
        error:
          paymentMethod === 'paystack'
            ? 'Paystack checkout is not currently configured. Please pay with Moniepoint Bank Transfer.'
            : paymentMethod === 'flutterwave'
            ? 'Flutterwave checkout is not currently configured. Please pay with Moniepoint Bank Transfer.'
            : 'Please select a valid payment method.',
      });
    } catch {
      return res.status(500).json({ error: 'Failed to prepare checkout session.' });
    }
  });

  // Live order status polling endpoint (authenticated via checkout session token)
  app.get('/api/orders/status/:reference', async (req, res) => {
    try {
      const reference = cleanString(req.params.reference, 80);
      const authHeader = cleanString(req.header('authorization'), 200);
      const bearerToken = authHeader.toLowerCase().startsWith('bearer ')
        ? authHeader.slice(7).trim()
        : '';
      const token = cleanString(req.query.token, 128) || bearerToken;

      if (!reference || !token) {
        return res.status(401).json({ error: 'Order reference and session token are required.' });
      }

      const existingOrder = ordersStore.get(reference);
      if (!existingOrder) {
        return res.status(404).json({ error: 'Order reference not found.' });
      }

      if (!verifySessionToken(reference, existingOrder.customer.email, token)) {
        return res.status(403).json({ error: 'Invalid order status token.' });
      }

      // Throttled live fallback check against Monnify/Paystack if webhook has not arrived yet
      const now = Date.now();
      const canPollUpstream = !existingOrder.lastPolledAt || now - existingOrder.lastPolledAt >= 4500;
      if (existingOrder.paymentStatus !== 'verified_live' && canPollUpstream) {
        existingOrder.lastPolledAt = now;
        if (existingOrder.mode === 'monnify' && existingOrder.gatewayTransactionReference) {
          try {
            const check = await queryMonnifyTransactionPaid(
              existingOrder.gatewayTransactionReference,
              existingOrder.totalAmount
            );
            if (check.paid) {
              existingOrder.paymentStatus = 'verified_live';
              existingOrder.paidAt = check.paidAt;
            }
          } catch {
            // Keep polling gracefully if upstream check fails transiently
          }
        } else if (existingOrder.mode === 'paystack') {
          try {
            const check = await queryPaystackTransactionPaid(reference, existingOrder.totalAmount);
            if (check.paid) {
              existingOrder.paymentStatus = 'verified_live';
              existingOrder.paidAt = check.paidAt;
            }
          } catch {
            // Keep polling gracefully
          }
        }
        ordersStore.set(reference, existingOrder);
      }

      return res.json({
        reference: existingOrder.reference,
        mode: existingOrder.mode,
        paymentStatus: existingOrder.paymentStatus,
        verified: existingOrder.paymentStatus === 'verified_live',
        isAutomatedGateway: Boolean(existingOrder.isAutomatedGateway),
        order: existingOrder,
      });
    } catch {
      return res.status(500).json({ error: 'Failed to check order status.' });
    }
  });

  // Server-side payment & order verification
  app.post('/api/orders/verify', async (req, res) => {
    try {
      const reference = cleanString(req.body?.reference, 80);
      const gateway = cleanString(req.body?.gateway, 32).toLowerCase();
      const transactionId = cleanString(req.body?.transactionId, 80);
      const sessionToken = cleanString(req.body?.sessionToken, 128);

      if (!reference) {
        return res.status(400).json({ error: 'Order reference is required.' });
      }

      const existingOrder = ordersStore.get(reference);
      if (!existingOrder) {
        return res.status(404).json({ error: 'Order reference not found.' });
      }

      if (existingOrder.paymentStatus === 'verified_live') {
        return res.json({ verified: true, order: existingOrder });
      }

      if (gateway === 'monnify' && existingOrder.mode === 'monnify') {
        if (!existingOrder.gatewayTransactionReference) {
          return res.status(400).json({ error: 'Missing Monnify transaction reference.' });
        }
        const check = await queryMonnifyTransactionPaid(
          existingOrder.gatewayTransactionReference,
          existingOrder.totalAmount
        );
        if (!check.paid) {
          return res.status(400).json({
            error: 'Bank transfer has not cleared on Monnify yet. Please wait a few seconds after transferring.',
          });
        }
        existingOrder.paymentStatus = 'verified_live';
        existingOrder.paidAt = check.paidAt;
        ordersStore.set(reference, existingOrder);
        return res.json({ verified: true, order: existingOrder });
      }

      if (gateway === 'paystack' && process.env.PAYSTACK_SECRET_KEY && existingOrder.mode === 'paystack') {
        const check = await queryPaystackTransactionPaid(reference, existingOrder.totalAmount);
        if (!check.paid) {
          return res.status(400).json({ error: 'Paystack transaction verification failed.' });
        }
        existingOrder.paymentStatus = 'verified_live';
        existingOrder.paidAt = check.paidAt;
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
        existingOrder.paidAt = new Date().toISOString();
        ordersStore.set(reference, existingOrder);
        return res.json({ verified: true, order: existingOrder });
      }

      // Moniepoint Bank Transfer confirmation submission via server-issued HMAC token
      if (existingOrder.mode === 'bank_transfer') {
        if (!sessionToken || !verifySessionToken(reference, existingOrder.customer.email, sessionToken)) {
          return res.status(403).json({ error: 'Invalid payment session token.' });
        }
        const senderName = cleanString(req.body?.senderName, 120);
        const transferReference = cleanString(req.body?.transferReference, 100);
        if (!senderName || senderName.length < 2) {
          return res.status(400).json({
            error: 'Please enter the account or sender name used for the transfer.',
          });
        }
        existingOrder.paymentStatus = 'transfer_submitted';
        existingOrder.transferSubmission = {
          senderName,
          transferReference: transferReference || 'Not provided',
          submittedAt: new Date().toISOString(),
        };
        ordersStore.set(reference, existingOrder);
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
