export type LuxoraIconGroup =
  | 'Navigation & Account'
  | 'Jewellery & Materials'
  | 'Shopping & Checkout'
  | 'Orders & Pickup'
  | 'Support & Social'
  | 'Admin Console';

export type LuxoraIconName =
  | 'home'
  | 'shop'
  | 'collections'
  | 'search'
  | 'user-account'
  | 'login-register'
  | 'shopping-cart'
  | 'wishlist'
  | 'rings'
  | 'necklaces'
  | 'earrings'
  | 'bracelets'
  | 'gold'
  | 'diamond'
  | 'silver'
  | 'platinum'
  | 'filter'
  | 'sort'
  | 'add-to-cart'
  | 'buy-now'
  | 'quick-view'
  | 'notifications'
  | 'orders'
  | 'order-tracking'
  | 'store-pickup'
  | 'location'
  | 'calendar'
  | 'payment'
  | 'upi'
  | 'credit-card'
  | 'discount'
  | 'coupon'
  | 'reviews'
  | 'customer-support'
  | 'whatsapp'
  | 'contact'
  | 'email'
  | 'phone'
  | 'security'
  | 'logout'
  | 'menu'
  | 'close'
  | 'instagram'
  | 'facebook'
  | 'youtube'
  | 'admin-dashboard'
  | 'product-management'
  | 'inventory'
  | 'sales-analytics'
  | 'settings';

export interface LuxoraIconDef {
  id: LuxoraIconName;
  index: number;
  label: string;
  filename: string;
  group: LuxoraIconGroup;
  usage: string;
  /** Raw SVG child elements authored on a clean 24x24 grid with consistent stroke weight */
  svgBody: string;
}

export const LUXORA_ICON_COLORS = {
  gold: '#C6A15B',
  black: '#191613',
  ivory: '#FAF8F4',
} as const;

export const LUXORA_ICON_GROUPS: LuxoraIconGroup[] = [
  'Navigation & Account',
  'Jewellery & Materials',
  'Shopping & Checkout',
  'Orders & Pickup',
  'Support & Social',
  'Admin Console',
];

export const LUXORA_ICON_DEFS: LuxoraIconDef[] = [
  // --- Navigation & Account ---
  {
    id: 'home',
    index: 1,
    label: 'Home',
    filename: 'home.svg',
    group: 'Navigation & Account',
    usage: 'Primary navigation & breadcrumbs',
    svgBody:
      '<path d="M3.5 10.75L12 3.5l8.5 7.25" /><path d="M5.75 9.75V19.5a1 1 0 0 0 1 1h10.5a1 1 0 0 0 1-1V9.75" /><path d="M9.75 20.5v-5.75a1 1 0 0 1 1-1h2.5a1 1 0 0 1 1 1v5.75" />',
  },
  {
    id: 'shop',
    index: 2,
    label: 'Shop',
    filename: 'shop.svg',
    group: 'Navigation & Account',
    usage: 'Storefront catalogue & category entry',
    svgBody:
      '<path d="M5.5 8.5h13l-1 11.25a1.25 1.25 0 0 1-1.25 1.15H7.75a1.25 1.25 0 0 1-1.25-1.15L5.5 8.5Z" /><path d="M9 8.5V6.75a3 3 0 0 1 6 0V8.5" /><path d="M12 12.2l1.45 1.85L12 15.9l-1.45-1.85L12 12.2Z" />',
  },
  {
    id: 'collections',
    index: 3,
    label: 'Collections',
    filename: 'collections.svg',
    group: 'Navigation & Account',
    usage: 'Curated seasonal edits & showcase tabs',
    svgBody:
      '<rect x="3.5" y="3.5" width="7.25" height="7.25" rx="0.75" /><rect x="13.25" y="3.5" width="7.25" height="7.25" rx="0.75" /><rect x="3.5" y="13.25" width="7.25" height="7.25" rx="0.75" /><path d="M16.88 13.5l3.12 3.38-3.12 3.37-3.13-3.37 3.13-3.38Z" />',
  },
  {
    id: 'search',
    index: 4,
    label: 'Search',
    filename: 'search.svg',
    group: 'Navigation & Account',
    usage: 'Header search trigger & live filter bar',
    svgBody:
      '<circle cx="10.75" cy="10.75" r="6.5" /><path d="M15.6 15.6l4.65 4.65" />',
  },
  {
    id: 'user-account',
    index: 5,
    label: 'User Account',
    filename: 'user-account.svg',
    group: 'Navigation & Account',
    usage: 'Customer profile & account menu',
    svgBody:
      '<circle cx="12" cy="8" r="3.75" /><path d="M4.75 20c0-3.45 3.25-6 7.25-6s7.25 2.55 7.25 6" />',
  },
  {
    id: 'login-register',
    index: 6,
    label: 'Login / Register',
    filename: 'login-register.svg',
    group: 'Navigation & Account',
    usage: 'Sign in & client registration prompts',
    svgBody:
      '<path d="M14.25 4.25h4a1.5 1.5 0 0 1 1.5 1.5v12.5a1.5 1.5 0 0 1-1.5 1.5h-4" /><path d="M10.75 8.25L14.5 12l-3.75 3.75" /><path d="M4 12h10.25" />',
  },
  {
    id: 'shopping-cart',
    index: 7,
    label: 'Shopping Cart',
    filename: 'shopping-cart.svg',
    group: 'Shopping & Checkout',
    usage: 'Header bag trigger & checkout summary',
    svgBody:
      '<path d="M3.25 4.5h2.3l2.05 9.8a1.2 1.2 0 0 0 1.18.95h8.75a1.2 1.2 0 0 0 1.17-.92L20.5 7.5H6.2" /><circle cx="9.75" cy="19.25" r="1.35" /><circle cx="17.25" cy="19.25" r="1.35" />',
  },
  {
    id: 'wishlist',
    index: 8,
    label: 'Wishlist / Heart',
    filename: 'wishlist.svg',
    group: 'Shopping & Checkout',
    usage: 'Product card save & wishlist header link',
    svgBody:
      '<path d="M12 19.65s-7.5-4.65-7.5-10.2a4.3 4.3 0 0 1 7.5-2.85 4.3 4.3 0 0 1 7.5 2.85c0 5.55-7.5 10.2-7.5 10.2Z" />',
  },

  // --- Jewellery & Materials ---
  {
    id: 'rings',
    index: 9,
    label: 'Rings',
    filename: 'rings.svg',
    group: 'Jewellery & Materials',
    usage: 'Rings category card & filter tab',
    svgBody:
      '<circle cx="12" cy="14.25" r="6" /><path d="M9.6 8.35L12 4l2.4 4.35" /><path d="M8.7 5.9h6.6" /><path d="M10.1 8.5L12 10.1l1.9-1.6" />',
  },
  {
    id: 'necklaces',
    index: 10,
    label: 'Necklaces',
    filename: 'necklaces.svg',
    group: 'Jewellery & Materials',
    usage: 'Necklaces category card & filter tab',
    svgBody:
      '<path d="M5.25 4.25c0 6.2 3.02 10.95 6.75 10.95s6.75-4.75 6.75-10.95" /><path d="M12 15.2l2.15 2.75L12 20.7l-2.15-2.75L12 15.2Z" /><circle cx="7.55" cy="12.1" r="0.65" /><circle cx="16.45" cy="12.1" r="0.65" />',
  },
  {
    id: 'earrings',
    index: 11,
    label: 'Earrings',
    filename: 'earrings.svg',
    group: 'Jewellery & Materials',
    usage: 'Earrings category card & filter tab',
    svgBody:
      '<path d="M7.25 6.5a1.75 1.75 0 0 1 3.5 0v2.25" /><path d="M7.25 11.25c0 3.1-1.3 4.8-1.3 6.1a2.65 2.65 0 0 0 5.3 0c0-1.3-1.3-3-1.3-6.1" /><circle cx="8.6" cy="17.25" r="0.7" /><path d="M15.75 4.75v3.25" /><path d="M16.75 6.5a1.75 1.75 0 0 0-3.5 0v2.25" /><path d="M15.75 8.75L17.9 13l-2.15 4.25L13.6 13l2.15-4.25Z" />',
  },
  {
    id: 'bracelets',
    index: 12,
    label: 'Bracelets',
    filename: 'bracelets.svg',
    group: 'Jewellery & Materials',
    usage: 'Bracelets category card & filter tab',
    svgBody:
      '<ellipse cx="12" cy="12.5" rx="8.25" ry="5.5" /><ellipse cx="12" cy="11.15" rx="6.6" ry="3.75" /><path d="M12 6.85v1.6" /><circle cx="12" cy="18" r="0.9" /><circle cx="7.4" cy="16.95" r="0.65" /><circle cx="16.6" cy="16.95" r="0.65" />',
  },
  {
    id: 'gold',
    index: 13,
    label: 'Gold',
    filename: 'gold.svg',
    group: 'Jewellery & Materials',
    usage: 'Gold material filter & purity indicator',
    svgBody:
      '<path d="M4.25 18.25l2.2-7.5h11.1l2.2 7.5H4.25Z" /><path d="M7.6 10.75l1.6-4.5h5.6l1.6 4.5" /><path d="M10.25 14.25h3.5" /><path d="M12 2.75v1.4" />',
  },
  {
    id: 'diamond',
    index: 14,
    label: 'Diamond',
    filename: 'diamond.svg',
    group: 'Jewellery & Materials',
    usage: 'Diamond material filter & certification mark',
    svgBody:
      '<path d="M6.4 4.75h11.2l3.4 4.65-9 10.35L3 9.4l3.4-4.65Z" /><path d="M3 9.4h18" /><path d="M8.9 4.75L7.45 9.4 12 19.75 16.55 9.4 15.1 4.75" />',
  },
  {
    id: 'silver',
    index: 15,
    label: 'Silver',
    filename: 'silver.svg',
    group: 'Jewellery & Materials',
    usage: '925 Sterling Silver material filter',
    svgBody:
      '<circle cx="12" cy="12" r="7.25" /><path d="M14.9 8.1a4.75 4.75 0 1 0 0 7.8" /><path d="M17.25 4.25l.45 1.35 1.35.45-1.35.45-.45 1.35-.45-1.35-1.35-.45 1.35-.45.45-1.35Z" />',
  },
  {
    id: 'platinum',
    index: 16,
    label: 'Platinum',
    filename: 'platinum.svg',
    group: 'Jewellery & Materials',
    usage: 'PT950 Platinum material filter & seal',
    svgBody:
      '<path d="M12 3.25l7.5 4.33v8.84L12 20.75l-7.5-4.33V7.58L12 3.25Z" /><path d="M12 7.2l4.2 2.42v4.76L12 16.8l-4.2-2.42V9.62L12 7.2Z" /><path d="M12 3.25v3.95" />',
  },

  // --- Shopping & Checkout ---
  {
    id: 'filter',
    index: 17,
    label: 'Filter',
    filename: 'filter.svg',
    group: 'Shopping & Checkout',
    usage: 'Catalogue facet filter button',
    svgBody:
      '<path d="M3.75 5.25h16.5l-6.25 7.25v5.1l-4 1.9v-7L3.75 5.25Z" />',
  },
  {
    id: 'sort',
    index: 18,
    label: 'Sort',
    filename: 'sort.svg',
    group: 'Shopping & Checkout',
    usage: 'Price & popularity sort dropdown',
    svgBody:
      '<path d="M4.5 7h10" /><path d="M4.5 12h6.5" /><path d="M4.5 17h3.5" /><path d="M17.25 6.5v11" /><path d="M14.5 14.75l2.75 2.75 2.75-2.75" />',
  },
  {
    id: 'add-to-cart',
    index: 19,
    label: 'Add to Cart',
    filename: 'add-to-cart.svg',
    group: 'Shopping & Checkout',
    usage: 'Product card & detail add-to-bag button',
    svgBody:
      '<path d="M5.5 8.5h13l-1 11.25a1.25 1.25 0 0 1-1.25 1.15H7.75a1.25 1.25 0 0 1-1.25-1.15L5.5 8.5Z" /><path d="M9 8.5V6.75a3 3 0 0 1 6 0V8.5" /><path d="M12 12v5" /><path d="M9.5 14.5h5" />',
  },
  {
    id: 'buy-now',
    index: 20,
    label: 'Buy Now',
    filename: 'buy-now.svg',
    group: 'Shopping & Checkout',
    usage: 'Express reserve-for-pickup button',
    svgBody:
      '<path d="M13.25 3.5L5.75 13h5.5l-1 7.5 8-9.75h-5.75l.75-7.25Z" />',
  },
  {
    id: 'quick-view',
    index: 21,
    label: 'Quick View / Eye',
    filename: 'quick-view.svg',
    group: 'Shopping & Checkout',
    usage: 'Product card quick-view preview modal',
    svgBody:
      '<path d="M2.75 12s3.5-6.25 9.25-6.25S21.25 12 21.25 12s-3.5 6.25-9.25 6.25S2.75 12 2.75 12Z" /><circle cx="12" cy="12" r="2.75" />',
  },
  {
    id: 'notifications',
    index: 22,
    label: 'Notifications',
    filename: 'notifications.svg',
    group: 'Navigation & Account',
    usage: 'Order status updates & client alerts',
    svgBody:
      '<path d="M6.5 10a5.5 5.5 0 0 1 11 0v4.15l1.6 2.6H4.9l1.6-2.6V10Z" /><path d="M10 19.25a2.1 2.1 0 0 0 4 0" />',
  },

  // --- Orders & Pickup ---
  {
    id: 'orders',
    index: 23,
    label: 'Orders',
    filename: 'orders.svg',
    group: 'Orders & Pickup',
    usage: 'Order history list & receipt drawer',
    svgBody:
      '<path d="M6 3.75h12a1 1 0 0 1 1 1v15.5l-2.3-1.45-2.35 1.45L12 18.8l-2.35 1.45L7.3 18.8 5 20.25V4.75a1 1 0 0 1 1-1Z" /><path d="M8.75 8.5h6.5" /><path d="M8.75 12h6.5" /><path d="M8.75 15.5h3.75" />',
  },
  {
    id: 'order-tracking',
    index: 24,
    label: 'Order Tracking',
    filename: 'order-tracking.svg',
    group: 'Orders & Pickup',
    usage: '6-stage pickup progress tracker',
    svgBody:
      '<circle cx="6.25" cy="17.75" r="2" /><circle cx="17.75" cy="6.25" r="2" /><path d="M8.25 17.75h4.25a3.5 3.5 0 0 0 0-7h-1a3.5 3.5 0 0 1 0-7h4.25" />',
  },
  {
    id: 'store-pickup',
    index: 25,
    label: 'Store Pickup',
    filename: 'store-pickup.svg',
    group: 'Orders & Pickup',
    usage: 'Boutique pickup fulfillment step',
    svgBody:
      '<path d="M4.25 9.25L5.75 4.25h12.5l1.5 5" /><path d="M3.75 9.25a2.75 2.75 0 0 0 5.5 0 2.75 2.75 0 0 0 5.5 0 2.75 2.75 0 0 0 5.5 0" /><path d="M5.5 11.75V20h13v-8.25" /><path d="M10 20v-4.75h4V20" />',
  },
  {
    id: 'location',
    index: 26,
    label: 'Location',
    filename: 'location.svg',
    group: 'Orders & Pickup',
    usage: 'Flagship salon addresses & store finder',
    svgBody:
      '<path d="M12 20.75s6.5-5.7 6.5-10.65a6.5 6.5 0 1 0-13 0c0 4.95 6.5 10.65 6.5 10.65Z" /><circle cx="12" cy="10.1" r="2.25" />',
  },
  {
    id: 'calendar',
    index: 27,
    label: 'Calendar',
    filename: 'calendar.svg',
    group: 'Orders & Pickup',
    usage: 'Pickup date & time slot scheduler',
    svgBody:
      '<rect x="3.75" y="5.5" width="16.5" height="14.75" rx="1.25" /><path d="M3.75 10h16.5" /><path d="M8.25 3.5v3.5" /><path d="M15.75 3.5v3.5" /><path d="M8.5 14h2" /><path d="M13.5 14h2" />',
  },
  {
    id: 'payment',
    index: 28,
    label: 'Payment',
    filename: 'payment.svg',
    group: 'Shopping & Checkout',
    usage: 'Razorpay checkout & transaction summary',
    svgBody:
      '<rect x="3.75" y="6" width="16.5" height="12" rx="1.25" /><circle cx="12" cy="12" r="2.6" /><path d="M6.75 9.25h.01" /><path d="M17.25 14.75h.01" />',
  },
  {
    id: 'upi',
    index: 29,
    label: 'UPI',
    filename: 'upi.svg',
    group: 'Shopping & Checkout',
    usage: 'Unified Payments Interface option',
    svgBody:
      '<path d="M7.5 6.25l5.25 5.75L7.5 17.75" /><path d="M12.25 6.25L17.5 12l-5.25 5.75" /><path d="M4.5 12h2.25" />',
  },
  {
    id: 'credit-card',
    index: 30,
    label: 'Credit Card',
    filename: 'credit-card.svg',
    group: 'Shopping & Checkout',
    usage: 'Debit & credit card payment option',
    svgBody:
      '<rect x="3.25" y="5.5" width="17.5" height="13" rx="1.5" /><path d="M3.25 10h17.5" /><path d="M7 14.75h4.25" />',
  },
  {
    id: 'discount',
    index: 31,
    label: 'Discount / Offers',
    filename: 'discount.svg',
    group: 'Shopping & Checkout',
    usage: 'Catalogue savings & special offers filter',
    svgBody:
      '<path d="M20.2 12.6L12.6 20.2a1.75 1.75 0 0 1-2.48 0L4 14.08V4.75h9.33l6.87 6.87a1.75 1.75 0 0 1 0 .98Z" /><circle cx="8.6" cy="8.6" r="1.1" /><path d="M10.5 15l4.25-4.25" />',
  },
  {
    id: 'coupon',
    index: 32,
    label: 'Coupon',
    filename: 'coupon.svg',
    group: 'Shopping & Checkout',
    usage: 'Promotional code entry in bag & checkout',
    svgBody:
      '<path d="M3.5 8a1 1 0 0 1 1-1h15a1 1 0 0 1 1 1v2.25a1.75 1.75 0 0 0 0 3.5V16a1 1 0 0 1-1 1h-15a1 1 0 0 1-1-1v-2.25a1.75 1.75 0 0 0 0-3.5V8Z" /><path d="M10 7.25v2" /><path d="M10 11v2" /><path d="M10 14.75v2" />',
  },
  {
    id: 'reviews',
    index: 33,
    label: 'Customer Reviews / Star',
    filename: 'reviews.svg',
    group: 'Support & Social',
    usage: 'Product rating stars & client reflections',
    svgBody:
      '<path d="M12 3.75l2.55 5.16 5.7.83-4.12 4.02.97 5.68L12 16.75l-5.1 2.69.97-5.68L3.75 9.74l5.7-.83L12 3.75Z" />',
  },

  // --- Support & Social ---
  {
    id: 'customer-support',
    index: 34,
    label: 'Customer Support',
    filename: 'customer-support.svg',
    group: 'Support & Social',
    usage: 'Boutique concierge & helpdesk access',
    svgBody:
      '<path d="M5 13.5v-2a7 7 0 0 1 14 0v2" /><rect x="3.5" y="12.5" width="3" height="5.25" rx="1" /><rect x="17.5" y="12.5" width="3" height="5.25" rx="1" /><path d="M19 17.75v.5a2.75 2.75 0 0 1-2.75 2.75H13.5" />',
  },
  {
    id: 'whatsapp',
    index: 35,
    label: 'WhatsApp',
    filename: 'whatsapp.svg',
    group: 'Support & Social',
    usage: 'Floating concierge chat & contact page',
    svgBody:
      '<path d="M4.25 19.75l1.15-3.85A7.9 7.9 0 1 1 8.4 18.8l-4.15.95Z" /><path d="M9.6 9.1c.25-.45.55-.45.8-.45h.5c.2 0 .45.1.55.35l.65 1.55c.1.2.05.45-.1.6l-.55.55c.55 1 1.4 1.85 2.4 2.4l.55-.55c.15-.15.4-.2.6-.1l1.55.65c.25.1.35.35.35.55v.5c0 .25 0 .55-.45.8-.75.4-1.85.55-3.15-.05a9.1 9.1 0 0 1-3.65-3.65c-.6-1.3-.45-2.4-.05-3.15Z" />',
  },
  {
    id: 'contact',
    index: 36,
    label: 'Contact',
    filename: 'contact.svg',
    group: 'Support & Social',
    usage: 'Contact concierge page & inquiry link',
    svgBody:
      '<path d="M4.25 5.75h15.5a1 1 0 0 1 1 1v9.5a1 1 0 0 1-1 1H9.5l-4.75 3.5v-3.5h-.5a1 1 0 0 1-1-1v-9.5a1 1 0 0 1 1-1Z" /><path d="M7.75 10h8.5" /><path d="M7.75 13.5h5.5" />',
  },
  {
    id: 'email',
    index: 37,
    label: 'Email',
    filename: 'email.svg',
    group: 'Support & Social',
    usage: 'Newsletter dispatch & concierge email',
    svgBody:
      '<rect x="3.25" y="5.5" width="17.5" height="13" rx="1.25" /><path d="M3.75 6.5l8.25 6.25L20.25 6.5" />',
  },
  {
    id: 'phone',
    index: 38,
    label: 'Phone',
    filename: 'phone.svg',
    group: 'Support & Social',
    usage: 'Direct boutique telephone lines',
    svgBody:
      '<path d="M5.75 4.25h3.1l1.4 3.9-2.1 1.75a12.5 12.5 0 0 0 5.95 5.95l1.75-2.1 3.9 1.4v3.1a1.5 1.5 0 0 1-1.65 1.5A15.8 15.8 0 0 1 4.25 5.9a1.5 1.5 0 0 1 1.5-1.65Z" />',
  },
  {
    id: 'security',
    index: 39,
    label: 'Security / Shield',
    filename: 'security.svg',
    group: 'Support & Social',
    usage: 'BIS hallmarking & verified payment trust',
    svgBody:
      '<path d="M12 3.25l7 2.8v5.55c0 4.45-3.05 7.95-7 9.15-3.95-1.2-7-4.7-7-9.15V6.05l7-2.8Z" /><path d="M9.1 12.15l2 2 4-4.1" />',
  },
  {
    id: 'logout',
    index: 40,
    label: 'Logout',
    filename: 'logout.svg',
    group: 'Navigation & Account',
    usage: 'Customer & admin sign-out action',
    svgBody:
      '<path d="M9.75 4.25h-4a1.5 1.5 0 0 0-1.5 1.5v12.5a1.5 1.5 0 0 0 1.5 1.5h4" /><path d="M15.75 8.25L19.5 12l-3.75 3.75" /><path d="M9.5 12h10" />',
  },
  {
    id: 'menu',
    index: 41,
    label: 'Menu / Hamburger',
    filename: 'menu.svg',
    group: 'Navigation & Account',
    usage: 'Mobile navigation drawer trigger',
    svgBody:
      '<path d="M4 7h16" /><path d="M4 12h16" /><path d="M4 17h11" />',
  },
  {
    id: 'close',
    index: 42,
    label: 'Close',
    filename: 'close.svg',
    group: 'Navigation & Account',
    usage: 'Dismiss modals, drawers & banners',
    svgBody:
      '<path d="M6 6l12 12" /><path d="M18 6L6 18" />',
  },
  {
    id: 'instagram',
    index: 43,
    label: 'Instagram',
    filename: 'instagram.svg',
    group: 'Support & Social',
    usage: 'Footer social channel link',
    svgBody:
      '<rect x="3.75" y="3.75" width="16.5" height="16.5" rx="4.5" /><circle cx="12" cy="12" r="3.9" /><circle cx="16.85" cy="7.15" r="0.65" />',
  },
  {
    id: 'facebook',
    index: 44,
    label: 'Facebook',
    filename: 'facebook.svg',
    group: 'Support & Social',
    usage: 'Footer social channel link',
    svgBody:
      '<path d="M14.25 20.25v-7.25h2.5l.45-3h-2.95V8.1c0-.95.3-1.6 1.6-1.6h1.45V3.85A18 18 0 0 0 15.1 3.7c-2.25 0-3.85 1.35-3.85 3.9V10H8.7v3h2.55v7.25h3Z" />',
  },
  {
    id: 'youtube',
    index: 45,
    label: 'YouTube',
    filename: 'youtube.svg',
    group: 'Support & Social',
    usage: 'Footer campaign film channel link',
    svgBody:
      '<rect x="2.75" y="5.75" width="18.5" height="12.5" rx="3.25" /><path d="M10.25 9.25l5 2.75-5 2.75v-5.5Z" />',
  },

  // --- Admin Console ---
  {
    id: 'admin-dashboard',
    index: 46,
    label: 'Admin Dashboard',
    filename: 'admin-dashboard.svg',
    group: 'Admin Console',
    usage: 'Admin sidebar overview tab',
    svgBody:
      '<rect x="3.5" y="3.5" width="7.25" height="9.25" rx="0.75" /><rect x="13.25" y="3.5" width="7.25" height="5.25" rx="0.75" /><rect x="13.25" y="11.25" width="7.25" height="9.25" rx="0.75" /><rect x="3.5" y="15.25" width="7.25" height="5.25" rx="0.75" />',
  },
  {
    id: 'product-management',
    index: 47,
    label: 'Product Management',
    filename: 'product-management.svg',
    group: 'Admin Console',
    usage: 'Admin CRUD product editor & catalogue',
    svgBody:
      '<path d="M12 3.5l8 4.4v8.2l-8 4.4-8-4.4V7.9l8-4.4Z" /><path d="M4 7.9l8 4.4 8-4.4" /><path d="M12 12.3v8.2" /><path d="M8.1 5.65l8 4.35" />',
  },
  {
    id: 'inventory',
    index: 48,
    label: 'Inventory',
    filename: 'inventory.svg',
    group: 'Admin Console',
    usage: 'Stock tracking & low-inventory alerts',
    svgBody:
      '<rect x="4" y="4.5" width="16" height="4.25" rx="0.75" /><path d="M5.25 8.75v10a1 1 0 0 0 1 1h11.5a1 1 0 0 0 1-1v-10" /><path d="M9.75 13h4.5" />',
  },
  {
    id: 'sales-analytics',
    index: 49,
    label: 'Sales Analytics',
    filename: 'sales-analytics.svg',
    group: 'Admin Console',
    usage: 'Revenue charts & CSV report exports',
    svgBody:
      '<path d="M4 19.75h16" /><path d="M6.75 19.75v-5" /><path d="M12 19.75V9.5" /><path d="M17.25 19.75v-7.25" /><path d="M6.25 9.75l4.25-4 3.5 2.75 4.25-4" />',
  },
  {
    id: 'settings',
    index: 50,
    label: 'Settings',
    filename: 'settings.svg',
    group: 'Admin Console',
    usage: 'Admin configuration & boutique options',
    svgBody:
      '<circle cx="12" cy="12" r="3.1" /><path d="M19.4 13.5a7.5 7.5 0 0 0 0-3l1.6-1.2-1.7-2.95-1.9.7a7.7 7.7 0 0 0-2.6-1.5L14.4 3.5h-3.4l-.4 2.05a7.7 7.7 0 0 0-2.6 1.5l-1.9-.7L4.4 9.3 6 10.5a7.5 7.5 0 0 0 0 3l-1.6 1.2 1.7 2.95 1.9-.7a7.7 7.7 0 0 0 2.6 1.5l.4 2.05h3.4l.4-2.05a7.7 7.7 0 0 0 2.6-1.5l1.9.7 1.7-2.95-1.6-1.2Z" />',
  },
];

export const LUXORA_ICON_MAP = Object.fromEntries(
  LUXORA_ICON_DEFS.map((def) => [def.id, def])
) as Record<LuxoraIconName, LuxoraIconDef>;

export function buildLuxoraSvgMarkup(
  name: LuxoraIconName,
  options?: { color?: string; size?: number; strokeWidth?: number }
): string {
  const def = LUXORA_ICON_MAP[name];
  const color = options?.color ?? LUXORA_ICON_COLORS.gold;
  const size = options?.size ?? 24;
  const strokeWidth = options?.strokeWidth ?? 1.35;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="${strokeWidth}" stroke-linecap="round" stroke-linejoin="round" role="img" aria-label="${def.label}">${def.svgBody}</svg>`;
}
