import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  INITIAL_CATEGORIES,
  INITIAL_COUPONS,
  INITIAL_ORDERS,
  INITIAL_PRODUCTS,
  INITIAL_REVIEWS,
  INITIAL_STORES,
} from '../data/seed.ts';
import type {
  AppView,
  CartItem,
  Category,
  CategorySlug,
  ContactMessage,
  Coupon,
  Order,
  OrderStatus,
  Product,
  ProductReview,
  SavedAddress,
  ServerHealth,
  StoreLocation,
  UserProfile,
} from '../types.ts';
import { computeCouponDiscount, getEffectivePrice } from '../utils/format.ts';

const STORAGE_KEYS = {
  products: 'luxora_products_v1',
  categories: 'luxora_categories_v1',
  stores: 'luxora_stores_v1',
  cart: 'luxora_cart_v1',
  wishlist: 'luxora_wishlist_v1',
  orders: 'luxora_orders_v1',
  reviews: 'luxora_reviews_v1',
  addresses: 'luxora_addresses_v1',
  recentlyViewed: 'luxora_recent_v1',
  newsletter: 'luxora_newsletter_v1',
  messages: 'luxora_messages_v1',
  coupons: 'luxora_coupons_v1',
};

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeStorage<T>(key: string, value: T): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export interface ToastNotice {
  id: string;
  tone: 'success' | 'error' | 'info';
  message: string;
}

interface StoreContextValue {
  // Navigation
  view: AppView;
  activeCategory: CategorySlug | 'all';
  activeProductId: string | null;
  activeOrderId: string | null;
  navigate: (view: AppView, opts?: { category?: CategorySlug | 'all'; productId?: string; orderId?: string }) => void;

  // Drawers & overlays
  isBagOpen: boolean;
  setBagOpen: (open: boolean) => void;
  isSearchOpen: boolean;
  setSearchOpen: (open: boolean) => void;
  quickViewProductId: string | null;
  setQuickViewProductId: (id: string | null) => void;

  // Data
  categories: Category[];
  products: Product[];
  stores: StoreLocation[];
  coupons: Coupon[];
  cart: CartItem[];
  wishlist: string[];
  orders: Order[];
  reviews: ProductReview[];
  addresses: SavedAddress[];
  recentlyViewed: string[];
  newsletterEmails: string[];
  contactMessages: ContactMessage[];
  appliedCouponCode: string | null;
  serverHealth: ServerHealth;

  // Cart & wishlist computations
  cartCount: number;
  cartSummary: {
    mrpSubtotal: number;
    effectiveSubtotal: number;
    productDiscount: number;
    coupon: Coupon | null;
    couponDiscount: number;
    finalTotal: number;
  };
  addToCart: (productId: string, selectedSize: string, quantity?: number, openDrawer?: boolean) => boolean;
  updateCartQty: (productId: string, selectedSize: string, quantity: number) => void;
  removeFromCart: (productId: string, selectedSize: string) => void;
  clearCart: () => void;
  toggleWishlist: (productId: string) => void;
  applyCoupon: (code: string) => { ok: boolean; message: string };
  removeCoupon: () => void;

  // Customer flows
  recordRecentlyViewed: (productId: string) => void;
  addReview: (review: Omit<ProductReview, 'id' | 'createdAt' | 'verifiedPurchase'>) => void;
  addAddress: (address: Omit<SavedAddress, 'id'>) => void;
  deleteAddress: (id: string) => void;
  subscribeNewsletter: (email: string) => { ok: boolean; message: string };
  submitContactMessage: (msg: Omit<ContactMessage, 'id' | 'createdAt'>) => void;
  recordVerifiedOrder: (order: Order) => void;

  // In-memory auth (tokens NEVER stored in localStorage)
  customerToken: string | null;
  customerUser: UserProfile | null;
  setCustomerSession: (token: string | null, user: UserProfile | null) => void;
  adminToken: string | null;
  setAdminSession: (token: string | null) => void;
  refreshHealth: () => Promise<void>;

  // Admin CRUD
  saveProduct: (product: Product) => Promise<void>;
  deleteProduct: (productId: string) => Promise<void>;
  saveStore: (store: StoreLocation) => Promise<void>;
  deleteStore: (storeId: string) => Promise<void>;
  updateOrderStatus: (orderId: string, nextStatus: OrderStatus, note?: string) => void;
  saveCategory: (category: Category) => void;

  // Toasts
  toasts: ToastNotice[];
  pushToast: (message: string, tone?: ToastNotice['tone']) => void;
  dismissToast: (id: string) => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [view, setView] = useState<AppView>('home');
  const [activeCategory, setActiveCategory] = useState<CategorySlug | 'all'>('all');
  const [activeProductId, setActiveProductId] = useState<string | null>(null);
  const [activeOrderId, setActiveOrderId] = useState<string | null>(null);

  const [isBagOpen, setBagOpen] = useState(false);
  const [isSearchOpen, setSearchOpen] = useState(false);
  const [quickViewProductId, setQuickViewProductId] = useState<string | null>(null);

  const [categories, setCategories] = useState<Category[]>(() =>
    readStorage(STORAGE_KEYS.categories, INITIAL_CATEGORIES)
  );
  const [products, setProducts] = useState<Product[]>(() =>
    readStorage(STORAGE_KEYS.products, INITIAL_PRODUCTS)
  );
  const [stores, setStores] = useState<StoreLocation[]>(() =>
    readStorage(STORAGE_KEYS.stores, INITIAL_STORES)
  );
  const [coupons] = useState<Coupon[]>(() =>
    readStorage(STORAGE_KEYS.coupons, INITIAL_COUPONS)
  );
  const [cart, setCart] = useState<CartItem[]>(() => readStorage(STORAGE_KEYS.cart, []));
  const [wishlist, setWishlist] = useState<string[]>(() => readStorage(STORAGE_KEYS.wishlist, []));
  const [orders, setOrders] = useState<Order[]>(() =>
    readStorage(STORAGE_KEYS.orders, INITIAL_ORDERS)
  );
  const [reviews, setReviews] = useState<ProductReview[]>(() =>
    readStorage(STORAGE_KEYS.reviews, INITIAL_REVIEWS)
  );
  const [addresses, setAddresses] = useState<SavedAddress[]>(() =>
    readStorage(STORAGE_KEYS.addresses, [])
  );
  const [recentlyViewed, setRecentlyViewed] = useState<string[]>(() =>
    readStorage(STORAGE_KEYS.recentlyViewed, [])
  );
  const [newsletterEmails, setNewsletterEmails] = useState<string[]>(() =>
    readStorage(STORAGE_KEYS.newsletter, [])
  );
  const [contactMessages, setContactMessages] = useState<ContactMessage[]>(() =>
    readStorage(STORAGE_KEYS.messages, [])
  );
  const [appliedCouponCode, setAppliedCouponCode] = useState<string | null>(null);

  // Auth tokens live purely in JS memory
  const [customerToken, setCustomerToken] = useState<string | null>(null);
  const [customerUser, setCustomerUser] = useState<UserProfile | null>(null);
  const [adminToken, setAdminToken] = useState<string | null>(null);

  const [serverHealth, setServerHealth] = useState<ServerHealth>({
    razorpayConfigured: false,
    adminPasscodeFromEnv: false,
    adminClaimed: false,
    keyIdPreview: null,
  });

  const [toasts, setToasts] = useState<ToastNotice[]>([]);

  // Persist domain records to localStorage
  useEffect(() => writeStorage(STORAGE_KEYS.categories, categories), [categories]);
  useEffect(() => writeStorage(STORAGE_KEYS.products, products), [products]);
  useEffect(() => writeStorage(STORAGE_KEYS.stores, stores), [stores]);
  useEffect(() => writeStorage(STORAGE_KEYS.cart, cart), [cart]);
  useEffect(() => writeStorage(STORAGE_KEYS.wishlist, wishlist), [wishlist]);
  useEffect(() => writeStorage(STORAGE_KEYS.orders, orders), [orders]);
  useEffect(() => writeStorage(STORAGE_KEYS.reviews, reviews), [reviews]);
  useEffect(() => writeStorage(STORAGE_KEYS.addresses, addresses), [addresses]);
  useEffect(() => writeStorage(STORAGE_KEYS.recentlyViewed, recentlyViewed), [recentlyViewed]);
  useEffect(() => writeStorage(STORAGE_KEYS.newsletter, newsletterEmails), [newsletterEmails]);
  useEffect(() => writeStorage(STORAGE_KEYS.messages, contactMessages), [contactMessages]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const pushToast = useCallback((message: string, tone: ToastNotice['tone'] = 'info') => {
    const id = `toast_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-3), { id, tone, message }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3600);
  }, []);

  const refreshHealth = useCallback(async () => {
    try {
      const res = await fetch('/api/health');
      if (res.ok) {
        const data = (await res.json()) as ServerHealth;
        setServerHealth(data);
      }
    } catch {
      // Offline / dev boot fallback
    }
  }, []);

  useEffect(() => {
    void refreshHealth();
  }, [refreshHealth]);

  const navigate = useCallback(
    (
      nextView: AppView,
      opts?: { category?: CategorySlug | 'all'; productId?: string; orderId?: string }
    ) => {
      setView(nextView);
      if (opts?.category !== undefined) setActiveCategory(opts.category);
      if (opts?.productId !== undefined) setActiveProductId(opts.productId);
      if (opts?.orderId !== undefined) setActiveOrderId(opts.orderId);
      setBagOpen(false);
      setSearchOpen(false);
      setQuickViewProductId(null);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    []
  );

  const recordRecentlyViewed = useCallback((productId: string) => {
    setRecentlyViewed((prev) => {
      const next = [productId, ...prev.filter((id) => id !== productId)].slice(0, 6);
      return next;
    });
  }, []);

  const addToCart = useCallback(
    (productId: string, selectedSize: string, quantity = 1, openDrawer = true): boolean => {
      const product = products.find((p) => p.id === productId);
      if (!product) return false;
      if (product.stock <= 0) {
        pushToast('This piece is currently out of stock.', 'error');
        return false;
      }

      const existingTotalForProduct = cart
        .filter((i) => i.productId === productId)
        .reduce((acc, i) => acc + i.quantity, 0);

      if (existingTotalForProduct + quantity > product.stock) {
        pushToast(`Only ${product.stock} available for ${product.name}.`, 'error');
        return false;
      }

      setCart((prev) => {
        const idx = prev.findIndex(
          (i) => i.productId === productId && i.selectedSize === selectedSize
        );
        if (idx >= 0) {
          const updated = [...prev];
          updated[idx] = {
            ...updated[idx],
            quantity: updated[idx].quantity + quantity,
          };
          return updated;
        }
        return [
          ...prev,
          { productId, selectedSize, quantity, addedAt: new Date().toISOString() },
        ];
      });

      pushToast(`Added ${product.name} to your bag.`, 'success');
      if (openDrawer) setBagOpen(true);
      return true;
    },
    [cart, products, pushToast]
  );

  const updateCartQty = useCallback(
    (productId: string, selectedSize: string, quantity: number) => {
      const product = products.find((p) => p.id === productId);
      if (!product) return;

      if (quantity <= 0) {
        setCart((prev) =>
          prev.filter((i) => !(i.productId === productId && i.selectedSize === selectedSize))
        );
        return;
      }

      const otherQty = cart
        .filter((i) => i.productId === productId && i.selectedSize !== selectedSize)
        .reduce((acc, i) => acc + i.quantity, 0);

      if (otherQty + quantity > product.stock) {
        pushToast(`Maximum available stock reached (${product.stock}).`, 'error');
        return;
      }

      setCart((prev) =>
        prev.map((i) =>
          i.productId === productId && i.selectedSize === selectedSize
            ? { ...i, quantity }
            : i
        )
      );
    },
    [cart, products, pushToast]
  );

  const removeFromCart = useCallback(
    (productId: string, selectedSize: string) => {
      setCart((prev) =>
        prev.filter((i) => !(i.productId === productId && i.selectedSize === selectedSize))
      );
      pushToast('Item removed from your bag.', 'info');
    },
    [pushToast]
  );

  const clearCart = useCallback(() => {
    setCart([]);
    setAppliedCouponCode(null);
  }, []);

  const toggleWishlist = useCallback(
    (productId: string) => {
      setWishlist((prev) => {
        const exists = prev.includes(productId);
        pushToast(exists ? 'Removed from wishlist.' : 'Saved to wishlist.', 'success');
        return exists ? prev.filter((id) => id !== productId) : [productId, ...prev];
      });
    },
    [pushToast]
  );

  const cartCount = useMemo(
    () => cart.reduce((acc, item) => acc + item.quantity, 0),
    [cart]
  );

  const cartSummary = useMemo(() => {
    let mrpSubtotal = 0;
    let effectiveSubtotal = 0;
    for (const item of cart) {
      const p = products.find((prod) => prod.id === item.productId);
      if (!p) continue;
      mrpSubtotal += p.priceInr * item.quantity;
      effectiveSubtotal += getEffectivePrice(p) * item.quantity;
    }
    const productDiscount = Math.max(0, mrpSubtotal - effectiveSubtotal);
    const coupon = appliedCouponCode
      ? coupons.find((c) => c.code.toUpperCase() === appliedCouponCode.toUpperCase()) || null
      : null;
    const couponDiscount = computeCouponDiscount(effectiveSubtotal, coupon);
    const finalTotal = Math.max(0, effectiveSubtotal - couponDiscount);
    return {
      mrpSubtotal,
      effectiveSubtotal,
      productDiscount,
      coupon,
      couponDiscount,
      finalTotal,
    };
  }, [appliedCouponCode, cart, coupons, products]);

  const applyCoupon = useCallback(
    (rawCode: string) => {
      const code = rawCode.trim().toUpperCase();
      if (!code) return { ok: false, message: 'Enter a promo code.' };
      const coupon = coupons.find((c) => c.code.toUpperCase() === code && c.active);
      if (!coupon) return { ok: false, message: 'Promo code not recognized.' };
      if (cartSummary.effectiveSubtotal < coupon.minOrderInr) {
        return {
          ok: false,
          message: `Minimum order value for ${coupon.code} is ₹${coupon.minOrderInr.toLocaleString('en-IN')}.`,
        };
      }
      setAppliedCouponCode(coupon.code);
      pushToast(`Applied code ${coupon.code}.`, 'success');
      return { ok: true, message: `${coupon.code} applied — ${coupon.label}` };
    },
    [cartSummary.effectiveSubtotal, coupons, pushToast]
  );

  const removeCoupon = useCallback(() => {
    setAppliedCouponCode(null);
    pushToast('Promo code removed.', 'info');
  }, [pushToast]);

  const addReview = useCallback(
    (review: Omit<ProductReview, 'id' | 'createdAt' | 'verifiedPurchase'>) => {
      const created: ProductReview = {
        ...review,
        id: `rev_${Date.now()}`,
        verifiedPurchase: orders.some((o) =>
          o.items.some((i) => i.productId === review.productId)
        ),
        createdAt: new Date().toISOString(),
      };
      setReviews((prev) => [created, ...prev]);
      pushToast('Thank you for sharing your review.', 'success');
    },
    [orders, pushToast]
  );

  const addAddress = useCallback(
    (address: Omit<SavedAddress, 'id'>) => {
      setAddresses((prev) => [{ ...address, id: `addr_${Date.now()}` }, ...prev]);
      pushToast('Address saved to your profile.', 'success');
    },
    [pushToast]
  );

  const deleteAddress = useCallback(
    (id: string) => {
      setAddresses((prev) => prev.filter((a) => a.id !== id));
      pushToast('Address removed.', 'info');
    },
    [pushToast]
  );

  const subscribeNewsletter = useCallback(
    (email: string) => {
      const clean = email.trim().toLowerCase();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean)) {
        return { ok: false, message: 'Please enter a valid email address.' };
      }
      if (newsletterEmails.includes(clean)) {
        return { ok: true, message: 'You are already subscribed to LUXORA dispatches.' };
      }
      setNewsletterEmails((prev) => [clean, ...prev]);
      return { ok: true, message: 'Subscribed to seasonal releases and private salon invitations.' };
    },
    [newsletterEmails]
  );

  const submitContactMessage = useCallback(
    (msg: Omit<ContactMessage, 'id' | 'createdAt'>) => {
      setContactMessages((prev) => [
        { ...msg, id: `msg_${Date.now()}`, createdAt: new Date().toISOString() },
        ...prev,
      ]);
      pushToast('Your message has been sent to our concierge.', 'success');
    },
    [pushToast]
  );

  const recordVerifiedOrder = useCallback((order: Order) => {
    setOrders((prev) => {
      if (prev.some((o) => o.orderId === order.orderId)) return prev;
      return [order, ...prev];
    });
    // Decrement client stock mirror to match server atomic decrement
    setProducts((prev) =>
      prev.map((p) => {
        const bought = order.items
          .filter((i) => i.productId === p.id)
          .reduce((acc, i) => acc + i.quantity, 0);
        if (bought <= 0) return p;
        return { ...p, stock: Math.max(0, p.stock - bought) };
      })
    );
    setCart([]);
    setAppliedCouponCode(null);
    setActiveOrderId(order.orderId);
  }, []);

  const syncServerCatalog = useCallback(
    async (nextProducts: Product[], nextStores: StoreLocation[], token: string | null) => {
      if (!token) return;
      try {
        await fetch('/api/admin/catalog-sync', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ products: nextProducts, stores: nextStores }),
        });
      } catch {
        // Ignore network errors silently; local state remains updated
      }
    },
    []
  );

  const saveProduct = useCallback(
    async (product: Product) => {
      const exists = products.some((p) => p.id === product.id);
      const nextList = exists
        ? products.map((p) => (p.id === product.id ? product : p))
        : [product, ...products];
      setProducts(nextList);
      await syncServerCatalog(nextList, stores, adminToken);
      pushToast(`Saved ${product.name}.`, 'success');
    },
    [adminToken, products, pushToast, stores, syncServerCatalog]
  );

  const deleteProduct = useCallback(
    async (productId: string) => {
      const nextList = products.filter((p) => p.id !== productId);
      setProducts(nextList);
      setCart((prev) => prev.filter((i) => i.productId !== productId));
      setWishlist((prev) => prev.filter((id) => id !== productId));
      await syncServerCatalog(nextList, stores, adminToken);
      pushToast('Product deleted from catalog.', 'info');
    },
    [adminToken, products, pushToast, stores, syncServerCatalog]
  );

  const saveStore = useCallback(
    async (store: StoreLocation) => {
      const exists = stores.some((s) => s.id === store.id);
      const nextStores = exists
        ? stores.map((s) => (s.id === store.id ? store : s))
        : [...stores, store];
      setStores(nextStores);
      await syncServerCatalog(products, nextStores, adminToken);
      pushToast(`Saved boutique ${store.name}.`, 'success');
    },
    [adminToken, products, pushToast, stores, syncServerCatalog]
  );

  const deleteStore = useCallback(
    async (storeId: string) => {
      const nextStores = stores.filter((s) => s.id !== storeId);
      setStores(nextStores);
      await syncServerCatalog(products, nextStores, adminToken);
      pushToast('Boutique location removed.', 'info');
    },
    [adminToken, products, pushToast, stores, syncServerCatalog]
  );

  const updateOrderStatus = useCallback(
    (orderId: string, nextStatus: OrderStatus, note?: string) => {
      const timestamp = new Date().toISOString();
      setOrders((prev) =>
        prev.map((o) => {
          if (o.orderId !== orderId) return o;
          return {
            ...o,
            orderStatus: nextStatus,
            statusHistory: [
              ...o.statusHistory,
              {
                status: nextStatus,
                timestamp,
                note: note || `Status updated to ${nextStatus} by boutique concierge.`,
              },
            ],
          };
        })
      );
      pushToast(`Order ${orderId} updated to ${nextStatus}.`, 'success');
    },
    [pushToast]
  );

  const saveCategory = useCallback(
    (category: Category) => {
      setCategories((prev) =>
        prev.map((c) => (c.id === category.id ? category : c))
      );
      pushToast(`Updated ${category.name} category.`, 'success');
    },
    [pushToast]
  );

  const setCustomerSession = useCallback((token: string | null, user: UserProfile | null) => {
    setCustomerToken(token);
    setCustomerUser(user);
  }, []);

  const setAdminSession = useCallback((token: string | null) => {
    setAdminToken(token);
  }, []);

  const value: StoreContextValue = {
    view,
    activeCategory,
    activeProductId,
    activeOrderId,
    navigate,
    isBagOpen,
    setBagOpen,
    isSearchOpen,
    setSearchOpen,
    quickViewProductId,
    setQuickViewProductId,
    categories,
    products,
    stores,
    coupons,
    cart,
    wishlist,
    orders,
    reviews,
    addresses,
    recentlyViewed,
    newsletterEmails,
    contactMessages,
    appliedCouponCode,
    serverHealth,
    cartCount,
    cartSummary,
    addToCart,
    updateCartQty,
    removeFromCart,
    clearCart,
    toggleWishlist,
    applyCoupon,
    removeCoupon,
    recordRecentlyViewed,
    addReview,
    addAddress,
    deleteAddress,
    subscribeNewsletter,
    submitContactMessage,
    recordVerifiedOrder,
    customerToken,
    customerUser,
    setCustomerSession,
    adminToken,
    setAdminSession,
    refreshHealth,
    saveProduct,
    deleteProduct,
    saveStore,
    deleteStore,
    updateOrderStatus,
    saveCategory,
    toasts,
    pushToast,
    dismissToast,
  };

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used within StoreProvider');
  return ctx;
}
