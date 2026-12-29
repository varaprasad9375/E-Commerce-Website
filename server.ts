import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import express, { type NextFunction, type Request, type Response } from 'express';
import Razorpay from 'razorpay';
import { INITIAL_COUPONS, INITIAL_PRODUCTS, INITIAL_STORES } from './src/data/seed.ts';
import type { Coupon, Order, OrderItemSnapshot, Product, StoreLocation } from './src/types.ts';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';

// Ephemeral fallback signing key when SESSION_SECRET is unset (never hardcoded)
const SESSION_SECRET = process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex');

// Server-side authoritative catalog snapshot (synchronized on admin edits)
const catalogProducts = new Map<string, Product>(INITIAL_PRODUCTS.map((p) => [p.id, { ...p }]));
const catalogStores = new Map<string, StoreLocation>(INITIAL_STORES.map((s) => [s.id, { ...s }]));
const catalogCoupons = new Map<string, Coupon>(
  INITIAL_COUPONS.map((c) => [c.code.toUpperCase(), { ...c }])
);

// Server-side pending & processed Razorpay order registries (idempotency guard)
interface PendingPaymentOrder {
  razorpayOrderId: string;
  receiptRef: string;
  expectedAmountPaise: number;
  subtotalInr: number;
  productDiscountInr: number;
  couponCode: string | null;
  couponDiscountInr: number;
  totalInr: number;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  storeId: string;
  storeName: string;
  storeAddress: string;
  pickupDate: string;
  pickupSlot: string;
  pickupInstructions: string;
  items: OrderItemSnapshot[];
  createdAt: string;
  verifiedOrderId?: string;
}

const pendingOrders = new Map<string, PendingPaymentOrder>();
const processedPaymentIds = new Map<string, Order>();

// Server-side customer accounts (scrypt-hashed passwords) & reset codes
interface StoredUser {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  passwordSalt: string;
  passwordHash: string;
  createdAt: string;
}

const usersByEmail = new Map<string, StoredUser>();
const resetCodes = new Map<string, { code: string; expiresAt: number }>();

// Admin credentials: env passcode takes absolute precedence; otherwise one-time first-run claim
let claimedAdminSalt: string | null = null;
let claimedAdminHash: string | null = null;

function hashPassword(password: string, salt?: string): { salt: string; hash: string } {
  const useSalt = salt || crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, useSalt, 64).toString('hex');
  return { salt: useSalt, hash: derived };
}

function safeCompareStrings(a: string, b: string): boolean {
  const bufA = Buffer.from(a, 'utf8');
  const bufB = Buffer.from(b, 'utf8');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

interface TokenPayload {
  sub: string;
  role: 'customer' | 'admin';
  email: string;
  fullName: string;
  exp: number;
}

function signToken(payload: Omit<TokenPayload, 'exp'>, ttlSeconds = 60 * 60 * 24): string {
  const fullPayload: TokenPayload = {
    ...payload,
    exp: Math.floor(Date.now() / 1000) + ttlSeconds,
  };
  const encoded = Buffer.from(JSON.stringify(fullPayload), 'utf8').toString('base64url');
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(encoded).digest('base64url');
  return `${encoded}.${sig}`;
}

function verifyToken(token: string): TokenPayload | null {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [encoded, sig] = parts;
  const expected = crypto.createHmac('sha256', SESSION_SECRET).update(encoded).digest('base64url');
  if (!safeCompareStrings(sig, expected)) return null;
  try {
    const parsed = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8')) as TokenPayload;
    if (!parsed.exp || parsed.exp < Math.floor(Date.now() / 1000)) return null;
    return parsed;
  } catch {
    return null;
  }
}

function extractBearer(req: Request): string | null {
  const auth = req.headers.authorization;
  if (!auth || !auth.startsWith('Bearer ')) return null;
  return auth.slice(7).trim() || null;
}

function requireAdmin(req: Request, res: Response, next: NextFunction): void {
  const token = extractBearer(req);
  if (!token) {
    res.status(401).json({ error: 'Administrator sign-in required.' });
    return;
  }
  const payload = verifyToken(token);
  if (!payload || payload.role !== 'admin') {
    res.status(403).json({ error: 'Administrator access denied.' });
    return;
  }
  next();
}

function getRazorpayClient(): { client: Razorpay; keyId: string; keySecret: string } | null {
  const keyId = (process.env.RAZORPAY_KEY_ID || '').trim();
  const keySecret = (process.env.RAZORPAY_KEY_SECRET || '').trim();
  if (!keyId || !keySecret) return null;
  return {
    client: new Razorpay({ key_id: keyId, key_secret: keySecret }),
    keyId,
    keySecret,
  };
}

function getEffectivePrice(product: Product): number {
  if (
    typeof product.discountPriceInr === 'number' &&
    product.discountPriceInr > 0 &&
    product.discountPriceInr < product.priceInr
  ) {
    return product.discountPriceInr;
  }
  return product.priceInr;
}

function computeCouponDiscount(subtotalInr: number, coupon: Coupon | undefined): number {
  if (!coupon || !coupon.active || subtotalInr < coupon.minOrderInr) return 0;
  if (coupon.type === 'percent') {
    const raw = Math.round((subtotalInr * coupon.value) / 100);
    return coupon.maxDiscountInr ? Math.min(raw, coupon.maxDiscountInr) : raw;
  }
  return Math.min(coupon.value, subtotalInr);
}

let orderSequence = 1043;

function generateOrderId(): string {
  const year = new Date().getFullYear();
  orderSequence += 1;
  return `LUX-${year}-${orderSequence}`;
}

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) && email.length <= 160;
}

function isValidPhone(phone: string): boolean {
  const digits = phone.replace(/\D/g, '');
  return digits.length >= 10 && digits.length <= 13;
}

const app = express();
app.use(express.json({ limit: '5mb' }));

// Security response headers
app.use((_req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  next();
});

// ---------------------------------------------------------------------------
// Health & Configuration Status (no secrets exposed)
// ---------------------------------------------------------------------------
app.get('/api/health', (_req, res) => {
  const keyId = (process.env.RAZORPAY_KEY_ID || '').trim();
  const keySecret = (process.env.RAZORPAY_KEY_SECRET || '').trim();
  const envAdmin = Boolean((process.env.LUXORA_ADMIN_PASSCODE || '').trim());
  res.json({
    ok: true,
    razorpayConfigured: Boolean(keyId && keySecret),
    keyIdPreview: keyId ? `${keyId.slice(0, 10)}...` : null,
    adminPasscodeFromEnv: envAdmin,
    adminClaimed: Boolean(claimedAdminHash),
  });
});

app.get('/api/catalog', (_req, res) => {
  res.json({
    products: Array.from(catalogProducts.values()),
    stores: Array.from(catalogStores.values()),
    coupons: Array.from(catalogCoupons.values()),
  });
});

// ---------------------------------------------------------------------------
// Customer Authentication (scrypt hashed passwords + signed in-memory JWT)
// ---------------------------------------------------------------------------
app.post('/api/auth/register', (req, res) => {
  const fullName = String(req.body?.fullName || '').trim();
  const email = String(req.body?.email || '').trim().toLowerCase();
  const phone = String(req.body?.phone || '').trim();
  const password = String(req.body?.password || '');

  if (fullName.length < 2 || fullName.length > 100) {
    res.status(400).json({ error: 'Please enter your full name.' });
    return;
  }
  if (!isValidEmail(email)) {
    res.status(400).json({ error: 'Please enter a valid email address.' });
    return;
  }
  if (!isValidPhone(phone)) {
    res.status(400).json({ error: 'Please enter a valid 10-digit mobile number.' });
    return;
  }
  if (password.length < 8) {
    res.status(400).json({ error: 'Password must be at least 8 characters.' });
    return;
  }
  if (usersByEmail.has(email)) {
    res.status(409).json({ error: 'An account with this email already exists.' });
    return;
  }

  const { salt, hash } = hashPassword(password);
  const user: StoredUser = {
    id: `usr_${crypto.randomUUID().slice(0, 8)}`,
    fullName,
    email,
    phone,
    passwordSalt: salt,
    passwordHash: hash,
    createdAt: new Date().toISOString(),
  };
  usersByEmail.set(email, user);

  const token = signToken({
    sub: user.id,
    role: 'customer',
    email: user.email,
    fullName: user.fullName,
  });

  res.status(201).json({
    token,
    user: {
      id: user.id,
      fullName: user.fullName,
      email: user.email,
      phone: user.phone,
      role: 'customer',
      createdAt: user.createdAt,
    },
  });
});

app.post('/api/auth/login', (req, res) => {
  const email = String(req.body?.email || '').trim().toLowerCase();
  const password = String(req.body?.password || '');

  if (!isValidEmail(email) || !password) {
    res.status(400).json({ error: 'Email and password are required.' });
    return;
  }

  const user = usersByEmail.get(email);
  if (!user) {
    res.status(401).json({ error: 'Invalid email or password.' });
    return;
  }
  const candidate = hashPassword(password, user.passwordSalt).hash;
  if (!safeCompareStrings(candidate, user.passwordHash)) {
    res.status(401).json({ error: 'Invalid email or password.' });
    return;
  }

  const token = signToken({
    sub: user.id,
    role: 'customer',
    email: user.email,
    fullName: user.fullName,
  });

  res.json({
    token,
    user: {
      id: user.id,
      fullName: user.fullName,
      email: user.email,
      phone: user.phone,
      role: 'customer',
      createdAt: user.createdAt,
    },
  });
});

app.get('/api/auth/me', (req, res) => {
  const token = extractBearer(req);
  if (!token) {
    res.status(401).json({ error: 'Not signed in.' });
    return;
  }
  const payload = verifyToken(token);
  if (!payload || payload.role !== 'customer') {
    res.status(401).json({ error: 'Session expired.' });
    return;
  }
  const user = usersByEmail.get(payload.email);
  if (!user) {
    res.status(401).json({ error: 'Account not found.' });
    return;
  }
  res.json({
    user: {
      id: user.id,
      fullName: user.fullName,
      email: user.email,
      phone: user.phone,
      role: 'customer',
      createdAt: user.createdAt,
    },
  });
});

app.post('/api/auth/forgot-password', (req, res) => {
  const email = String(req.body?.email || '').trim().toLowerCase();
  if (!isValidEmail(email)) {
    res.status(400).json({ error: 'Please enter a valid email address.' });
    return;
  }
  const user = usersByEmail.get(email);
  if (!user) {
    res.json({
      message: 'If an account matches this email, a verification code has been issued.',
    });
    return;
  }
  const code = String(crypto.randomInt(100000, 999999));
  resetCodes.set(email, { code, expiresAt: Date.now() + 10 * 60 * 1000 });
  res.json({
    message: 'Reset code generated (valid for 10 minutes).',
    previewCode: code,
  });
});

app.post('/api/auth/reset-password', (req, res) => {
  const email = String(req.body?.email || '').trim().toLowerCase();
  const code = String(req.body?.code || '').trim();
  const newPassword = String(req.body?.newPassword || '');

  const record = resetCodes.get(email);
  const user = usersByEmail.get(email);
  if (!record || !user || record.expiresAt < Date.now() || !safeCompareStrings(record.code, code)) {
    res.status(400).json({ error: 'Invalid or expired reset code.' });
    return;
  }
  if (newPassword.length < 8) {
    res.status(400).json({ error: 'New password must be at least 8 characters.' });
    return;
  }
  const { salt, hash } = hashPassword(newPassword);
  user.passwordSalt = salt;
  user.passwordHash = hash;
  resetCodes.delete(email);
  res.json({ message: 'Password updated successfully. You may now sign in.' });
});

// ---------------------------------------------------------------------------
// Admin Authentication (env passcode OR one-time first-run claim form)
// ---------------------------------------------------------------------------
app.post('/api/admin/claim', (req, res) => {
  const envPasscode = (process.env.LUXORA_ADMIN_PASSCODE || '').trim();
  if (envPasscode) {
    res.status(403).json({
      error: 'Admin passcode is managed by server environment configuration.',
    });
    return;
  }
  if (claimedAdminHash) {
    res.status(409).json({
      error: 'Administrator password has already been set. Please sign in.',
    });
    return;
  }
  const password = String(req.body?.password || '');
  if (password.length < 8) {
    res.status(400).json({ error: 'Choose an admin password of at least 8 characters.' });
    return;
  }
  const { salt, hash } = hashPassword(password);
  claimedAdminSalt = salt;
  claimedAdminHash = hash;

  const token = signToken({
    sub: 'admin-primary',
    role: 'admin',
    email: 'concierge@luxora.in',
    fullName: 'LUXORA Administrator',
  });
  res.status(201).json({
    token,
    message: 'Administrator access configured.',
  });
});

app.post('/api/admin/login', (req, res) => {
  const password = String(req.body?.password || '');
  const envPasscode = (process.env.LUXORA_ADMIN_PASSCODE || '').trim();

  if (!password) {
    res.status(400).json({ error: 'Enter the administrator passcode.' });
    return;
  }

  let verified = false;
  if (envPasscode) {
    verified = safeCompareStrings(password, envPasscode);
  } else if (claimedAdminSalt && claimedAdminHash) {
    const candidate = hashPassword(password, claimedAdminSalt).hash;
    verified = safeCompareStrings(candidate, claimedAdminHash);
  } else {
    res.status(412).json({
      error: 'Administrator passcode not yet configured. Use the first-run setup form.',
    });
    return;
  }

  if (!verified) {
    res.status(401).json({ error: 'Incorrect administrator passcode.' });
    return;
  }

  const token = signToken({
    sub: 'admin-primary',
    role: 'admin',
    email: 'concierge@luxora.in',
    fullName: 'LUXORA Administrator',
  });
  res.json({ token });
});

app.get('/api/admin/session', requireAdmin, (_req, res) => {
  res.json({ valid: true, role: 'admin' });
});

// Sync admin product/store changes into server's authoritative catalog snapshot
app.post('/api/admin/catalog-sync', requireAdmin, (req, res) => {
  const { products, stores } = req.body || {};
  if (Array.isArray(products)) {
    catalogProducts.clear();
    for (const p of products) {
      if (
        p &&
        typeof p.id === 'string' &&
        typeof p.priceInr === 'number' &&
        p.priceInr > 0 &&
        typeof p.stock === 'number' &&
        p.stock >= 0
      ) {
        catalogProducts.set(p.id, { ...p });
      }
    }
  }
  if (Array.isArray(stores)) {
    catalogStores.clear();
    for (const s of stores) {
      if (s && typeof s.id === 'string' && typeof s.name === 'string') {
        catalogStores.set(s.id, { ...s });
      }
    }
  }
  res.json({
    ok: true,
    productCount: catalogProducts.size,
    storeCount: catalogStores.size,
  });
});

// ---------------------------------------------------------------------------
// Razorpay Standard Checkout: Server-Side Order Creation & HMAC Verification
// ---------------------------------------------------------------------------
app.post('/api/payments/create-order', async (req, res) => {
  try {
    const rzp = getRazorpayClient();
    if (!rzp) {
      res.status(503).json({
        error: 'RAZORPAY_NOT_CONFIGURED',
        message:
          'Razorpay keys are not yet configured on the server. Add RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET in Settings → Secrets to accept live or test online payments.',
      });
      return;
    }

    const customerName = String(req.body?.customerName || '').trim();
    const customerEmail = String(req.body?.customerEmail || '').trim().toLowerCase();
    const customerPhone = String(req.body?.customerPhone || '').trim();
    const storeId = String(req.body?.storeId || '').trim();
    const pickupDate = String(req.body?.pickupDate || '').trim();
    const pickupSlot = String(req.body?.pickupSlot || '').trim();
    const couponCodeRaw = String(req.body?.couponCode || '').trim().toUpperCase();
    const rawItems = Array.isArray(req.body?.items) ? req.body.items : [];

    if (customerName.length < 2) {
      res.status(400).json({ error: 'Please provide your full name.' });
      return;
    }
    if (!isValidEmail(customerEmail)) {
      res.status(400).json({ error: 'Please provide a valid email address.' });
      return;
    }
    if (!isValidPhone(customerPhone)) {
      res.status(400).json({ error: 'Please provide a valid mobile number.' });
      return;
    }
    const store = catalogStores.get(storeId);
    if (!store || !store.isActive) {
      res.status(400).json({ error: 'Please select an active boutique for pickup.' });
      return;
    }
    if (!pickupDate || !pickupSlot) {
      res.status(400).json({ error: 'Please choose a pickup date and time slot.' });
      return;
    }
    if (rawItems.length === 0) {
      res.status(400).json({ error: 'Your shopping bag is empty.' });
      return;
    }

    // Recompute authoritative prices & validate stock strictly on the server
    let mrpSubtotal = 0;
    let discountedSubtotal = 0;
    const itemSnapshots: OrderItemSnapshot[] = [];

    for (const entry of rawItems) {
      const productId = String(entry?.productId || '');
      const selectedSize = String(entry?.selectedSize || 'Standard').slice(0, 40);
      const quantity = Number(entry?.quantity);

      if (!Number.isInteger(quantity) || quantity <= 0 || quantity > 20) {
        res.status(400).json({ error: 'Invalid item quantity requested.' });
        return;
      }

      const product = catalogProducts.get(productId);
      if (!product) {
        res.status(404).json({ error: 'One of the selected items is no longer available.' });
        return;
      }
      if (product.stock < quantity) {
        res.status(409).json({
          error: `Only ${product.stock} unit(s) remaining for ${product.name}.`,
        });
        return;
      }

      const effective = getEffectivePrice(product);
      mrpSubtotal += product.priceInr * quantity;
      discountedSubtotal += effective * quantity;

      itemSnapshots.push({
        productId: product.id,
        sku: product.sku,
        name: product.name,
        image: product.images[0] || '',
        material: product.material,
        purity: product.purity,
        selectedSize,
        quantity,
        unitPriceInr: effective,
        lineTotalInr: effective * quantity,
      });
    }

    const productDiscountInr = Math.max(0, mrpSubtotal - discountedSubtotal);
    const coupon = couponCodeRaw ? catalogCoupons.get(couponCodeRaw) : undefined;
    const couponDiscountInr = computeCouponDiscount(discountedSubtotal, coupon);
    const totalInr = Math.max(1, discountedSubtotal - couponDiscountInr);
    const expectedAmountPaise = Math.round(totalInr * 100);
    const receiptRef = `lux_rcpt_${Date.now()}_${crypto.randomBytes(3).toString('hex')}`;

    const razorpayOrder = await rzp.client.orders.create({
      amount: expectedAmountPaise,
      currency: 'INR',
      receipt: receiptRef,
      notes: {
        storeId: store.id,
        storeName: store.name,
        pickupDate,
        pickupSlot,
      },
    });

    pendingOrders.set(razorpayOrder.id, {
      razorpayOrderId: razorpayOrder.id,
      receiptRef,
      expectedAmountPaise,
      subtotalInr: mrpSubtotal,
      productDiscountInr,
      couponCode: couponDiscountInr > 0 && coupon ? coupon.code : null,
      couponDiscountInr,
      totalInr,
      customerName,
      customerEmail,
      customerPhone,
      storeId: store.id,
      storeName: store.name,
      storeAddress: store.address,
      pickupDate,
      pickupSlot,
      pickupInstructions: store.pickupInstructions,
      items: itemSnapshots,
      createdAt: new Date().toISOString(),
    });

    res.status(201).json({
      keyId: rzp.keyId,
      razorpayOrderId: razorpayOrder.id,
      amount: expectedAmountPaise,
      currency: 'INR',
      totalInr,
      subtotalInr: mrpSubtotal,
      productDiscountInr,
      couponDiscountInr,
      couponCode: couponDiscountInr > 0 && coupon ? coupon.code : null,
      receipt: receiptRef,
    });
  } catch (err) {
    console.error('[LUXORA] Razorpay create-order error:', err);
    res.status(502).json({
      error: 'PAYMENT_GATEWAY_ERROR',
      message: 'Unable to initiate payment with Razorpay right now. Please try again.',
    });
  }
});

app.post('/api/payments/verify', (req, res) => {
  try {
    const rzp = getRazorpayClient();
    if (!rzp) {
      res.status(503).json({
        error: 'RAZORPAY_NOT_CONFIGURED',
        message: 'Razorpay verification is unavailable until server keys are configured.',
      });
      return;
    }

    const razorpayOrderId = String(req.body?.razorpay_order_id || '').trim();
    const razorpayPaymentId = String(req.body?.razorpay_payment_id || '').trim();
    const razorpaySignature = String(req.body?.razorpay_signature || '').trim();

    if (!razorpayOrderId || !razorpayPaymentId || !razorpaySignature) {
      res.status(400).json({ error: 'Missing required payment verification fields.' });
      return;
    }

    // Idempotency guard: return already-verified order if payment ID was already processed
    const existing = processedPaymentIds.get(razorpayPaymentId);
    if (existing) {
      res.status(200).json({ success: true, duplicate: true, order: existing });
      return;
    }

    const pending = pendingOrders.get(razorpayOrderId);
    if (!pending) {
      res.status(404).json({ error: 'Order reference not found or expired.' });
      return;
    }
    if (pending.verifiedOrderId) {
      res.status(409).json({ error: 'This payment order has already been finalized.' });
      return;
    }

    // Cryptographic HMAC-SHA256 verification using Razorpay Key Secret
    const body = `${razorpayOrderId}|${razorpayPaymentId}`;
    const expectedSignature = crypto
      .createHmac('sha256', rzp.keySecret)
      .update(body)
      .digest('hex');

    if (!safeCompareStrings(expectedSignature, razorpaySignature)) {
      res.status(400).json({
        success: false,
        error: 'Payment signature verification failed. Order was not confirmed.',
      });
      return;
    }

    // Final stock check and atomic decrement on server snapshot
    for (const item of pending.items) {
      const product = catalogProducts.get(item.productId);
      if (!product || product.stock < item.quantity) {
        res.status(409).json({
          success: false,
          error: `Insufficient stock remaining for ${item.name}. Please contact concierge with Payment ID ${razorpayPaymentId}.`,
        });
        return;
      }
    }
    for (const item of pending.items) {
      const product = catalogProducts.get(item.productId);
      if (product) {
        product.stock -= item.quantity;
      }
    }

    const now = new Date().toISOString();
    const orderId = generateOrderId();
    const verifiedOrder: Order = {
      orderId,
      customerEmail: pending.customerEmail,
      customerName: pending.customerName,
      customerPhone: pending.customerPhone,
      items: pending.items,
      subtotalInr: pending.subtotalInr,
      productDiscountInr: pending.productDiscountInr,
      couponCode: pending.couponCode,
      couponDiscountInr: pending.couponDiscountInr,
      totalInr: pending.totalInr,
      storeId: pending.storeId,
      storeName: pending.storeName,
      storeAddress: pending.storeAddress,
      pickupDate: pending.pickupDate,
      pickupSlot: pending.pickupSlot,
      pickupInstructions: pending.pickupInstructions,
      orderStatus: 'Order Confirmed',
      paymentStatus: 'Paid',
      razorpayOrderId,
      razorpayPaymentId,
      paymentMethod: 'Razorpay Online (Verified)',
      createdAt: now,
      statusHistory: [
        {
          status: 'Payment Pending',
          timestamp: pending.createdAt,
          note: 'Razorpay order created and awaiting checkout completion.',
        },
        {
          status: 'Payment Successful',
          timestamp: now,
          note: `Payment ID ${razorpayPaymentId} verified via HMAC-SHA256.`,
        },
        {
          status: 'Order Confirmed',
          timestamp: now,
          note: `Piece(s) reserved for pickup at ${pending.storeName}.`,
        },
      ],
    };

    pending.verifiedOrderId = orderId;
    processedPaymentIds.set(razorpayPaymentId, verifiedOrder);

    res.status(200).json({
      success: true,
      order: verifiedOrder,
    });
  } catch (err) {
    console.error('[LUXORA] Razorpay verify error:', err);
    res.status(500).json({ error: 'Unable to verify payment signature right now.' });
  }
});

// ---------------------------------------------------------------------------
// Vite Dev Middleware / Production Static Serving
// ---------------------------------------------------------------------------
async function startServer() {
  if (!IS_PROD) {
    // Serve a clean no-op Vite client shim in dev so @vite/client never opens
    // a failing HMR WebSocket behind the preview proxy while preserving style injection.
    app.get('/@vite/client', (_req, res) => {
      res.setHeader('Content-Type', 'application/javascript; charset=utf-8');
      res.send(`
const sheetsMap = new Map();
const linkSheetsMap = new Map();
if (typeof document !== 'undefined') {
  document.querySelectorAll('style[data-vite-dev-id]').forEach((el) => {
    sheetsMap.set(el.getAttribute('data-vite-dev-id'), el);
  });
  document.querySelectorAll('link[rel="stylesheet"][data-vite-dev-id]').forEach((el) => {
    linkSheetsMap.set(el.getAttribute('data-vite-dev-id'), el);
  });
}
let lastInsertedStyle;
export function updateStyle(id, content) {
  if (linkSheetsMap.has(id)) return;
  let style = sheetsMap.get(id);
  if (!style) {
    style = document.createElement('style');
    style.setAttribute('type', 'text/css');
    style.setAttribute('data-vite-dev-id', id);
    style.textContent = content;
    if (!lastInsertedStyle) {
      document.head.appendChild(style);
      setTimeout(() => { lastInsertedStyle = undefined; }, 0);
    } else {
      lastInsertedStyle.insertAdjacentElement('afterend', style);
    }
    lastInsertedStyle = style;
  } else if (style.textContent !== content) {
    style.textContent = content;
  }
  sheetsMap.set(id, style);
}
export function removeStyle(id) {
  if (linkSheetsMap.has(id)) {
    document.querySelectorAll('link[rel="stylesheet"][data-vite-dev-id="' + CSS.escape(id) + '"]').forEach((el) => el.remove());
    linkSheetsMap.delete(id);
  }
  const style = sheetsMap.get(id);
  if (style) {
    document.head.removeChild(style);
    sheetsMap.delete(id);
  }
}
export function createHotContext() {
  return {
    data: {},
    accept() {},
    acceptExports() {},
    dispose() {},
    prune() {},
    invalidate() {},
    on() {},
    off() {},
    send() {},
  };
}
export function injectQuery(url, queryToInject) {
  if (!url || (url[0] !== '.' && url[0] !== '/')) return url;
  const pathname = url.replace(/[?#].*$/, '');
  const { search, hash } = new URL(url, 'http://vite.dev');
  return pathname + '?' + queryToInject + (search ? '&' + search.slice(1) : '') + (hash || '');
}
export class ErrorOverlay extends HTMLElement {}
`);
    });

    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true, hmr: false, ws: false },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir));
      app.get('*', (_req, res) => {
        res.sendFile(path.join(distDir, 'index.html'));
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`LUXORA server running on http://localhost:${PORT}`);
  });
}

startServer();
