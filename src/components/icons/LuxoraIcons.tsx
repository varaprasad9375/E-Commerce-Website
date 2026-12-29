import React from 'react';
import {
  buildLuxoraSvgMarkup,
  LUXORA_ICON_COLORS,
  LUXORA_ICON_DEFS,
  LUXORA_ICON_GROUPS,
  LUXORA_ICON_MAP,
  type LuxoraIconDef,
  type LuxoraIconGroup,
  type LuxoraIconName,
} from './iconDefinitions.ts';

export interface LuxoraIconProps {
  name: LuxoraIconName;
  size?: number;
  strokeWidth?: number;
  /** 'gold' = #C6A15B, 'black' = #191613, 'ivory' = #FAF8F4, 'current' = inherits CSS color */
  variant?: 'gold' | 'black' | 'ivory' | 'current';
  className?: string;
  title?: string;
}

function resolveStroke(variant: LuxoraIconProps['variant']): string {
  if (variant === 'gold') return LUXORA_ICON_COLORS.gold;
  if (variant === 'black') return LUXORA_ICON_COLORS.black;
  if (variant === 'ivory') return LUXORA_ICON_COLORS.ivory;
  return 'currentColor';
}

const ELEMENT_RE = /<(path|circle|rect|ellipse|line|polyline|polygon)\s+([^>]*?)\/>/g;
const ATTR_RE = /([a-zA-Z0-9-]+)="([^"]*)"/g;

const CAMEL_ATTR_MAP: Record<string, string> = {
  'stroke-width': 'strokeWidth',
  'stroke-linecap': 'strokeLinecap',
  'stroke-linejoin': 'strokeLinejoin',
  'fill-rule': 'fillRule',
  'clip-rule': 'clipRule',
};

function renderSvgElements(body: string): React.ReactNode[] {
  const nodes: React.ReactNode[] = [];
  let idx = 0;
  let match: RegExpExecArray | null;
  ELEMENT_RE.lastIndex = 0;
  while ((match = ELEMENT_RE.exec(body)) !== null) {
    const tag = match[1];
    const attrStr = match[2];
    const props: Record<string, string | number> = { key: idx++ };
    let attrMatch: RegExpExecArray | null;
    ATTR_RE.lastIndex = 0;
    while ((attrMatch = ATTR_RE.exec(attrStr)) !== null) {
      const rawKey = attrMatch[1];
      const key = CAMEL_ATTR_MAP[rawKey] || rawKey;
      props[key] = attrMatch[2];
    }
    nodes.push(React.createElement(tag, props));
  }
  return nodes;
}

export function LuxoraIcon({
  name,
  size = 24,
  strokeWidth = 1.35,
  variant = 'current',
  className = '',
  title,
}: LuxoraIconProps) {
  const def = LUXORA_ICON_MAP[name];
  if (!def) return null;

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={resolveStroke(variant)}
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      role={title ? 'img' : undefined}
      aria-label={title || def.label}
      aria-hidden={title ? undefined : true}
    >
      {renderSvgElements(def.svgBody)}
    </svg>
  );
}

function makeIcon(name: LuxoraIconName) {
  const Component = (props: Omit<LuxoraIconProps, 'name'>) => (
    <LuxoraIcon name={name} {...props} />
  );
  Component.displayName = `Luxora_${name}`;
  return Component;
}

export const HomeIcon = makeIcon('home');
export const ShopIcon = makeIcon('shop');
export const CollectionsIcon = makeIcon('collections');
export const SearchIcon = makeIcon('search');
export const UserAccountIcon = makeIcon('user-account');
export const LoginRegisterIcon = makeIcon('login-register');
export const ShoppingCartIcon = makeIcon('shopping-cart');
export const WishlistIcon = makeIcon('wishlist');
export const RingsIcon = makeIcon('rings');
export const NecklacesIcon = makeIcon('necklaces');
export const EarringsIcon = makeIcon('earrings');
export const BraceletsIcon = makeIcon('bracelets');
export const GoldIcon = makeIcon('gold');
export const DiamondIcon = makeIcon('diamond');
export const SilverIcon = makeIcon('silver');
export const PlatinumIcon = makeIcon('platinum');
export const FilterIcon = makeIcon('filter');
export const SortIcon = makeIcon('sort');
export const AddToCartIcon = makeIcon('add-to-cart');
export const BuyNowIcon = makeIcon('buy-now');
export const QuickViewIcon = makeIcon('quick-view');
export const NotificationsIcon = makeIcon('notifications');
export const OrdersIcon = makeIcon('orders');
export const OrderTrackingIcon = makeIcon('order-tracking');
export const StorePickupIcon = makeIcon('store-pickup');
export const LocationIcon = makeIcon('location');
export const CalendarIcon = makeIcon('calendar');
export const PaymentIcon = makeIcon('payment');
export const UpiIcon = makeIcon('upi');
export const CreditCardIcon = makeIcon('credit-card');
export const DiscountIcon = makeIcon('discount');
export const CouponIcon = makeIcon('coupon');
export const ReviewsIcon = makeIcon('reviews');
export const CustomerSupportIcon = makeIcon('customer-support');
export const WhatsAppIcon = makeIcon('whatsapp');
export const ContactIcon = makeIcon('contact');
export const EmailIcon = makeIcon('email');
export const PhoneIcon = makeIcon('phone');
export const SecurityIcon = makeIcon('security');
export const LogoutIcon = makeIcon('logout');
export const MenuIcon = makeIcon('menu');
export const CloseIcon = makeIcon('close');
export const InstagramIcon = makeIcon('instagram');
export const FacebookIcon = makeIcon('facebook');
export const YouTubeIcon = makeIcon('youtube');
export const AdminDashboardIcon = makeIcon('admin-dashboard');
export const ProductManagementIcon = makeIcon('product-management');
export const InventoryIcon = makeIcon('inventory');
export const SalesAnalyticsIcon = makeIcon('sales-analytics');
export const SettingsIcon = makeIcon('settings');

export {
  buildLuxoraSvgMarkup,
  LUXORA_ICON_COLORS,
  LUXORA_ICON_DEFS,
  LUXORA_ICON_GROUPS,
  LUXORA_ICON_MAP,
  type LuxoraIconDef,
  type LuxoraIconGroup,
  type LuxoraIconName,
};
