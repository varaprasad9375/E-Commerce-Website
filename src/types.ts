export type CategorySlug = 'rings' | 'necklaces' | 'earrings' | 'bracelets';

export type MaterialName = 'Gold' | 'Silver' | 'Diamond' | 'Platinum';

export type OrderStatus =
  | 'Payment Pending'
  | 'Payment Successful'
  | 'Order Confirmed'
  | 'Preparing for Pickup'
  | 'Ready for Pickup'
  | 'Collected';

export const ORDER_STATUS_SEQUENCE: OrderStatus[] = [
  'Payment Pending',
  'Payment Successful',
  'Order Confirmed',
  'Preparing for Pickup',
  'Ready for Pickup',
  'Collected',
];

export type PaymentStatus = 'Pending' | 'Paid' | 'Failed' | 'Cancelled';

export type AppView =
  | 'home'
  | 'shop'
  | 'collections'
  | 'category'
  | 'product'
  | 'cart'
  | 'wishlist'
  | 'checkout'
  | 'confirmation'
  | 'track-order'
  | 'account'
  | 'about'
  | 'contact'
  | 'admin'
  | 'icons';

export interface Category {
  id: string;
  slug: CategorySlug;
  name: string;
  tagline: string;
  description: string;
  image: string;
}

export interface Product {
  id: string;
  sku: string;
  name: string;
  slug: string;
  category: CategorySlug;
  material: MaterialName;
  purity: string;
  weightGrams: number;
  priceInr: number;
  discountPriceInr: number | null;
  stock: number;
  sizes: string[];
  description: string;
  careInstructions: string;
  craftNotes: string;
  isFeatured: boolean;
  isBestSeller: boolean;
  isNewArrival: boolean;
  popularityScore: number;
  images: string[];
  createdAt: string;
}

export interface CartItem {
  productId: string;
  selectedSize: string;
  quantity: number;
  addedAt: string;
}

export interface SavedAddress {
  id: string;
  label: string;
  fullName: string;
  phone: string;
  line1: string;
  city: string;
  state: string;
  postalCode: string;
}

export interface UserProfile {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  role: 'customer';
  createdAt: string;
}

export interface StoreLocation {
  id: string;
  name: string;
  city: string;
  address: string;
  phone: string;
  timings: string;
  pickupInstructions: string;
  slotWindows: string[];
  isActive: boolean;
}

export interface Coupon {
  code: string;
  label: string;
  type: 'percent' | 'flat';
  value: number;
  minOrderInr: number;
  maxDiscountInr?: number;
  active: boolean;
}

export interface OrderItemSnapshot {
  productId: string;
  sku: string;
  name: string;
  image: string;
  material: MaterialName;
  purity: string;
  selectedSize: string;
  quantity: number;
  unitPriceInr: number;
  lineTotalInr: number;
}

export interface OrderStatusEntry {
  status: OrderStatus;
  timestamp: string;
  note: string;
}

export interface Order {
  orderId: string;
  customerEmail: string;
  customerName: string;
  customerPhone: string;
  items: OrderItemSnapshot[];
  subtotalInr: number;
  productDiscountInr: number;
  couponCode: string | null;
  couponDiscountInr: number;
  totalInr: number;
  storeId: string;
  storeName: string;
  storeAddress: string;
  pickupDate: string;
  pickupSlot: string;
  pickupInstructions: string;
  orderStatus: OrderStatus;
  paymentStatus: PaymentStatus;
  razorpayOrderId: string | null;
  razorpayPaymentId: string | null;
  paymentMethod: string;
  createdAt: string;
  statusHistory: OrderStatusEntry[];
}

export interface ProductReview {
  id: string;
  productId: string;
  authorName: string;
  rating: number;
  title: string;
  comment: string;
  verifiedPurchase: boolean;
  createdAt: string;
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  phone: string;
  topic: string;
  message: string;
  createdAt: string;
}

export interface ServerHealth {
  razorpayConfigured: boolean;
  adminPasscodeFromEnv: boolean;
  adminClaimed: boolean;
  keyIdPreview: string | null;
}
