import {
  BarChart3,
  CreditCard,
  Download,
  Edit3,
  LayoutDashboard,
  Layers,
  LogOut,
  Package,
  Plus,
  ShoppingBag,
  Store,
  Trash2,
  Upload,
  Users,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { useStore } from '../context/StoreContext.tsx';
import {
  ORDER_STATUS_SEQUENCE,
  type CategorySlug,
  type MaterialName,
  type OrderStatus,
  type Product,
  type StoreLocation,
} from '../types.ts';
import {
  downloadCSV,
  formatDate,
  formatINR,
  getEffectivePrice,
  isSafeMediaUrl,
} from '../utils/format.ts';
import { MediaFrame } from './MediaFrame.tsx';

type AdminTab =
  | 'overview'
  | 'products'
  | 'categories'
  | 'orders'
  | 'stores'
  | 'customers'
  | 'payments'
  | 'reports';

const NAV: { id: AdminTab; label: string; icon: typeof LayoutDashboard }[] = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'products', label: 'Products', icon: Package },
  { id: 'categories', label: 'Categories', icon: Layers },
  { id: 'orders', label: 'Orders & Pickup', icon: ShoppingBag },
  { id: 'stores', label: 'Stores', icon: Store },
  { id: 'customers', label: 'Customers', icon: Users },
  { id: 'payments', label: 'Payments', icon: CreditCard },
  { id: 'reports', label: 'Sales Reports', icon: BarChart3 },
];

export function AdminView() {
  const {
    adminToken,
    setAdminSession,
    serverHealth,
    refreshHealth,
    products,
    categories,
    orders,
    stores,
    newsletterEmails,
    contactMessages,
    saveProduct,
    deleteProduct,
    saveStore,
    deleteStore,
    saveCategory,
    updateOrderStatus,
    navigate,
    pushToast,
  } = useStore();

  const [tab, setTab] = useState<AdminTab>('overview');
  const [passcode, setPasscode] = useState('');
  const [confirmPasscode, setConfirmPasscode] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  // Product editor state
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [isNewProduct, setIsNewProduct] = useState(false);

  // Store editor state
  const [editingStore, setEditingStore] = useState<StoreLocation | null>(null);

  // Order filter
  const [orderFilter, setOrderFilter] = useState<string>('all');

  const needsSetup = !serverHealth.adminPasscodeFromEnv && !serverHealth.adminClaimed;

  const handleClaim = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    if (passcode.length < 8) {
      setAuthError('Choose a password of at least 8 characters.');
      return;
    }
    if (passcode !== confirmPasscode) {
      setAuthError('Passwords do not match.');
      return;
    }
    setBusy(true);
    try {
      const res = await fetch('/api/admin/claim', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: passcode }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAuthError(data.error || 'Setup failed.');
        return;
      }
      setAdminSession(data.token);
      setPasscode('');
      setConfirmPasscode('');
      await refreshHealth();
      pushToast('Administrator access configured.', 'success');
    } catch {
      setAuthError('Unable to reach server.');
    } finally {
      setBusy(false);
    }
  };

  const handleAdminLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setBusy(true);
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: passcode }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAuthError(data.error || 'Sign-in failed.');
        return;
      }
      setAdminSession(data.token);
      setPasscode('');
      pushToast('Signed in to LUXORA Admin.', 'success');
    } catch {
      setAuthError('Unable to reach server.');
    } finally {
      setBusy(false);
    }
  };

  const metrics = useMemo(() => {
    const totalRevenue = orders
      .filter((o) => o.paymentStatus === 'Paid')
      .reduce((sum, o) => sum + o.totalInr, 0);
    const lowStockCount = products.filter((p) => p.stock <= 2).length;
    const readyCount = orders.filter((o) => o.orderStatus === 'Ready for Pickup').length;
    return { totalRevenue, lowStockCount, readyCount };
  }, [orders, products]);

  const revenueByCategory = useMemo(() => {
    const map: Record<string, number> = { rings: 0, necklaces: 0, earrings: 0, bracelets: 0 };
    for (const o of orders) {
      if (o.paymentStatus !== 'Paid') continue;
      for (const item of o.items) {
        const prod = products.find((p) => p.id === item.productId);
        const key = prod?.category || 'rings';
        map[key] = (map[key] || 0) + item.lineTotalInr;
      }
    }
    return map;
  }, [orders, products]);

  const customersList = useMemo(() => {
    const map = new Map<
      string,
      { name: string; email: string; phone: string; orders: number; totalSpent: number }
    >();
    for (const o of orders) {
      const key = o.customerEmail.toLowerCase();
      const prev = map.get(key) || {
        name: o.customerName,
        email: o.customerEmail,
        phone: o.customerPhone,
        orders: 0,
        totalSpent: 0,
      };
      prev.orders += 1;
      if (o.paymentStatus === 'Paid') prev.totalSpent += o.totalInr;
      map.set(key, prev);
    }
    return Array.from(map.values());
  }, [orders]);

  const filteredOrders =
    orderFilter === 'all' ? orders : orders.filter((o) => o.orderStatus === orderFilter);

  const openNewProduct = () => {
    setIsNewProduct(true);
    setEditingProduct({
      id: `prod-${Date.now()}`,
      sku: `LUX-NW-${Math.floor(100 + Math.random() * 899)}`,
      name: '',
      slug: '',
      category: 'rings',
      material: 'Gold',
      purity: '22K BIS Hallmarked Gold',
      weightGrams: 5.0,
      priceInr: 45000,
      discountPriceInr: null,
      stock: 5,
      sizes: ['Standard'],
      description: '',
      careInstructions: 'Wipe gently with a soft dry cloth after wear.',
      craftNotes: 'Hand-finished at the LUXORA atelier.',
      isFeatured: false,
      isBestSeller: false,
      isNewArrival: true,
      popularityScore: 75,
      images: ['/src/assets/images/category_gold_ring_1798553501957.jpg'],
      createdAt: new Date().toISOString(),
    });
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !editingProduct) return;
    if (!file.type.startsWith('image/') || file.size > 2 * 1024 * 1024) {
      pushToast('Please select an image file under 2 MB.', 'error');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string' && isSafeMediaUrl(reader.result)) {
        setEditingProduct({
          ...editingProduct,
          images: [reader.result, ...editingProduct.images.filter(Boolean)],
        });
      }
    };
    reader.readAsDataURL(file);
  };

  const handleExportSalesCSV = () => {
    const rows: (string | number)[][] = [
      ['Order ID', 'Date', 'Customer', 'Email', 'Boutique', 'Payment Status', 'Order Status', 'Total INR'],
      ...orders.map((o) => [
        o.orderId,
        formatDate(o.createdAt),
        o.customerName,
        o.customerEmail,
        o.storeName,
        o.paymentStatus,
        o.orderStatus,
        o.totalInr,
      ]),
    ];
    downloadCSV('luxora-sales-report.csv', rows);
    pushToast('Sales report exported as CSV.', 'success');
  };

  // Unauthenticated gate
  if (!adminToken) {
    return (
      <div className="max-w-[460px] mx-auto px-5 py-20 animate-enter">
        <div className="text-center mb-8">
          <p className="text-xs text-[#6B6258] mb-1">LUXORA Back Office</p>
          <h1 className="font-serif text-[36px] text-[#191613]">
            {needsSetup ? 'Set Up Admin Access' : 'Administrator Sign In'}
          </h1>
          <p className="mt-2 text-[14px] text-[#6B6258]">
            {needsSetup
              ? 'Create a server-hashed administrator password for this preview session. You can override this anytime with LUXORA_ADMIN_PASSCODE in Secrets.'
              : 'Enter your administrator passcode to manage inventory, orders, boutiques, and sales reports.'}
          </p>
        </div>

        <div className="border border-[#E2D8C8] bg-[#FFFFFF] p-7">
          {authError && (
            <p className="mb-4 p-3 border border-[#8E2A2A]/35 bg-[#FFF9F9] text-[13px] text-[#8E2A2A]">
              {authError}
            </p>
          )}
          <form onSubmit={needsSetup ? handleClaim : handleAdminLogin} className="space-y-4">
            <div>
              <label className="block text-xs text-[#6B6258] mb-1.5">
                {needsSetup ? 'New Admin Password (min. 8 characters)' : 'Admin Passcode'}
              </label>
              <input
                type="password"
                required
                minLength={needsSetup ? 8 : 1}
                value={passcode}
                onChange={(e) => setPasscode(e.target.value)}
                className="w-full px-3.5 py-2.5 border border-[#E2D8C8] bg-[#FAF8F4] text-[14px] focus:outline-none focus:border-[#191613]"
              />
            </div>
            {needsSetup && (
              <div>
                <label className="block text-xs text-[#6B6258] mb-1.5">Confirm Password</label>
                <input
                  type="password"
                  required
                  value={confirmPasscode}
                  onChange={(e) => setConfirmPasscode(e.target.value)}
                  className="w-full px-3.5 py-2.5 border border-[#E2D8C8] bg-[#FAF8F4] text-[14px] focus:outline-none focus:border-[#191613]"
                />
              </div>
            )}
            <button
              type="submit"
              disabled={busy}
              className="w-full py-3 bg-[#191613] hover:bg-[#9A7434] text-[#FAF8F4] text-[13px] font-medium transition-colors cursor-pointer"
            >
              {busy ? 'Verifying...' : needsSetup ? 'Claim Admin Access' : 'Sign In'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[calc(100vh-64px)] flex flex-col lg:flex-row bg-[#FAF8F4] animate-enter">
      {/* Admin Sidebar */}
      <aside className="w-full lg:w-[248px] shrink-0 bg-[#FFFFFF] border-b lg:border-b-0 lg:border-r border-[#E2D8C8] p-5 flex flex-col">
        <div className="pb-4 border-b border-[#E2D8C8]">
          <p className="font-serif text-[22px] tracking-[0.12em] text-[#191613]">LUXORA</p>
          <p className="text-xs text-[#6B6258]">Admin Console</p>
        </div>

        <nav className="mt-4 flex lg:flex-col gap-1 overflow-x-auto lg:overflow-visible pb-2 lg:pb-0">
          {NAV.map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`flex items-center gap-2.5 px-3 py-2.5 text-[13px] whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#F1ECE2] text-[#191613] font-medium'
                    : 'text-[#6B6258] hover:text-[#191613] hover:bg-[#FAF8F4]'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" strokeWidth={1.6} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="mt-auto pt-4 lg:pt-6 border-t border-[#E2D8C8] hidden lg:flex flex-col gap-2">
          <button
            type="button"
            onClick={() => navigate('icons')}
            className="text-left text-[13px] text-[#4A433B] hover:text-[#C6A15B] cursor-pointer"
          >
            Icon Library
          </button>
          <button
            type="button"
            onClick={() => navigate('home')}
            className="text-left text-[13px] text-[#4A433B] hover:text-[#191613] cursor-pointer"
          >
            Return to Storefront
          </button>
          <button
            type="button"
            onClick={() => {
              setAdminSession(null);
              pushToast('Signed out of Admin Console.', 'info');
            }}
            className="inline-flex items-center gap-2 text-[13px] text-[#8E2A2A] cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 min-w-0 p-6 md:p-10 space-y-8">
        {/* Top bar */}
        <div className="pb-5 border-b border-[#E2D8C8] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="text-xs text-[#6B6258]">Admin / {NAV.find((n) => n.id === tab)?.label}</p>
            <h1 className="font-serif text-[32px] text-[#191613]">
              {NAV.find((n) => n.id === tab)?.label}
            </h1>
          </div>
          {tab === 'products' && (
            <button
              type="button"
              onClick={openNewProduct}
              className="px-5 py-2.5 bg-[#191613] hover:bg-[#9A7434] text-[#FAF8F4] text-[13px] font-medium inline-flex items-center gap-2 cursor-pointer self-start"
            >
              <Plus className="w-4 h-4" />
              <span>Add Product</span>
            </button>
          )}
          {tab === 'reports' && (
            <button
              type="button"
              onClick={handleExportSalesCSV}
              className="px-5 py-2.5 bg-[#191613] hover:bg-[#9A7434] text-[#FAF8F4] text-[13px] font-medium inline-flex items-center gap-2 cursor-pointer self-start"
            >
              <Download className="w-4 h-4" />
              <span>Export CSV</span>
            </button>
          )}
        </div>

        {/* OVERVIEW */}
        {tab === 'overview' && (
          <div className="space-y-8">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
              <div className="border border-[#E2D8C8] bg-[#FFFFFF] p-5">
                <p className="text-xs text-[#6B6258]">Total Revenue (Paid)</p>
                <p className="font-mono text-[24px] font-medium tabular-nums text-[#191613] mt-2">
                  {formatINR(metrics.totalRevenue)}
                </p>
              </div>
              <div className="border border-[#E2D8C8] bg-[#FFFFFF] p-5">
                <p className="text-xs text-[#6B6258]">Total Orders</p>
                <p className="font-mono text-[24px] font-medium tabular-nums text-[#191613] mt-2">
                  {orders.length}
                </p>
              </div>
              <div className="border border-[#E2D8C8] bg-[#FFFFFF] p-5">
                <p className="text-xs text-[#6B6258]">Catalogue Products</p>
                <p className="font-mono text-[24px] font-medium tabular-nums text-[#191613] mt-2">
                  {products.length}
                </p>
              </div>
              <div className="border border-[#E2D8C8] bg-[#FFFFFF] p-5">
                <p className="text-xs text-[#6B6258]">Low / Out of Stock</p>
                <p className="font-mono text-[24px] font-medium tabular-nums text-[#A4651B] mt-2">
                  {metrics.lowStockCount}
                </p>
              </div>
            </div>

            <div className="border border-[#E2D8C8] bg-[#FFFFFF] overflow-x-auto">
              <div className="px-5 py-4 border-b border-[#E2D8C8] flex items-center justify-between">
                <h2 className="text-[14px] font-semibold text-[#191613]">Recent Orders</h2>
                <button
                  type="button"
                  onClick={() => setTab('orders')}
                  className="text-xs underline text-[#4A433B] cursor-pointer"
                >
                  Manage All
                </button>
              </div>
              <table className="w-full text-left text-[13px] min-w-[600px]">
                <thead>
                  <tr className="border-b border-[#E2D8C8] text-[#6B6258] bg-[#FAF8F4]">
                    <th className="px-5 py-2.5 font-medium">Order</th>
                    <th className="px-5 py-2.5 font-medium">Customer</th>
                    <th className="px-5 py-2.5 font-medium">Boutique</th>
                    <th className="px-5 py-2.5 font-medium">Status</th>
                    <th className="px-5 py-2.5 font-medium text-right">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2D8C8]/70">
                  {orders.slice(0, 6).map((o) => (
                    <tr key={o.orderId} className="hover:bg-[#FAF8F4]">
                      <td className="px-5 py-3 font-mono text-xs">{o.orderId}</td>
                      <td className="px-5 py-3">{o.customerName}</td>
                      <td className="px-5 py-3 text-[#6B6258]">{o.storeName}</td>
                      <td className="px-5 py-3 text-xs">{o.orderStatus}</td>
                      <td className="px-5 py-3 font-mono tabular-nums text-right">
                        {formatINR(o.totalInr)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* PRODUCTS */}
        {tab === 'products' && (
          <div className="space-y-6">
            {editingProduct && (
              <div className="border border-[#191613] bg-[#FFFFFF] p-6 space-y-4">
                <h2 className="font-serif text-[24px] text-[#191613]">
                  {isNewProduct ? 'Add New Jewellery Product' : `Edit ${editingProduct.name}`}
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-[13px]">
                  <div>
                    <label className="block text-xs text-[#6B6258] mb-1">Product Name</label>
                    <input
                      type="text"
                      value={editingProduct.name}
                      onChange={(e) =>
                        setEditingProduct({
                          ...editingProduct,
                          name: e.target.value,
                          slug: e.target.value.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
                        })
                      }
                      className="w-full px-3 py-2 border border-[#E2D8C8]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-[#6B6258] mb-1">SKU</label>
                    <input
                      type="text"
                      value={editingProduct.sku}
                      onChange={(e) => setEditingProduct({ ...editingProduct, sku: e.target.value })}
                      className="w-full px-3 py-2 border border-[#E2D8C8] font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-[#6B6258] mb-1">Category</label>
                    <select
                      value={editingProduct.category}
                      onChange={(e) =>
                        setEditingProduct({
                          ...editingProduct,
                          category: e.target.value as CategorySlug,
                        })
                      }
                      className="w-full px-3 py-2 border border-[#E2D8C8]"
                    >
                      <option value="rings">Rings</option>
                      <option value="necklaces">Necklaces</option>
                      <option value="earrings">Earrings</option>
                      <option value="bracelets">Bracelets</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs text-[#6B6258] mb-1">Material</label>
                    <select
                      value={editingProduct.material}
                      onChange={(e) =>
                        setEditingProduct({
                          ...editingProduct,
                          material: e.target.value as MaterialName,
                        })
                      }
                      className="w-full px-3 py-2 border border-[#E2D8C8]"
                    >
                      <option value="Gold">Gold</option>
                      <option value="Silver">Silver</option>
                      <option value="Diamond">Diamond</option>
                      <option value="Platinum">Platinum</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs text-[#6B6258] mb-1">Purity Spec</label>
                    <input
                      type="text"
                      value={editingProduct.purity}
                      onChange={(e) =>
                        setEditingProduct({ ...editingProduct, purity: e.target.value })
                      }
                      className="w-full px-3 py-2 border border-[#E2D8C8]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-[#6B6258] mb-1">Weight (g)</label>
                    <input
                      type="number"
                      step="0.1"
                      value={editingProduct.weightGrams}
                      onChange={(e) =>
                        setEditingProduct({
                          ...editingProduct,
                          weightGrams: Number(e.target.value) || 0,
                        })
                      }
                      className="w-full px-3 py-2 border border-[#E2D8C8] font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-[#6B6258] mb-1">MRP Price (INR)</label>
                    <input
                      type="number"
                      min={1}
                      value={editingProduct.priceInr}
                      onChange={(e) =>
                        setEditingProduct({
                          ...editingProduct,
                          priceInr: Number(e.target.value) || 0,
                        })
                      }
                      className="w-full px-3 py-2 border border-[#E2D8C8] font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-[#6B6258] mb-1">
                      Discount Price (blank = none)
                    </label>
                    <input
                      type="number"
                      min={0}
                      value={editingProduct.discountPriceInr ?? ''}
                      onChange={(e) =>
                        setEditingProduct({
                          ...editingProduct,
                          discountPriceInr: e.target.value ? Number(e.target.value) : null,
                        })
                      }
                      className="w-full px-3 py-2 border border-[#E2D8C8] font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-[#6B6258] mb-1">Stock Count</label>
                    <input
                      type="number"
                      min={0}
                      value={editingProduct.stock}
                      onChange={(e) =>
                        setEditingProduct({
                          ...editingProduct,
                          stock: Math.max(0, Number(e.target.value) || 0),
                        })
                      }
                      className="w-full px-3 py-2 border border-[#E2D8C8] font-mono"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs text-[#6B6258] mb-1">Description</label>
                  <textarea
                    rows={2}
                    value={editingProduct.description}
                    onChange={(e) =>
                      setEditingProduct({ ...editingProduct, description: e.target.value })
                    }
                    className="w-full px-3 py-2 border border-[#E2D8C8] text-[13px]"
                  />
                </div>

                <div className="flex flex-wrap items-center gap-4 text-[13px]">
                  <label className="inline-flex items-center gap-2 px-4 py-2 border border-[#E2D8C8] bg-[#FAF8F4] cursor-pointer hover:border-[#191613]">
                    <Upload className="w-4 h-4" />
                    <span>Upload Image</span>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={handleImageUpload}
                      className="hidden"
                    />
                  </label>
                  <label className="inline-flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={editingProduct.isFeatured}
                      onChange={(e) =>
                        setEditingProduct({ ...editingProduct, isFeatured: e.target.checked })
                      }
                    />
                    Featured
                  </label>
                  <label className="inline-flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={editingProduct.isBestSeller}
                      onChange={(e) =>
                        setEditingProduct({ ...editingProduct, isBestSeller: e.target.checked })
                      }
                    />
                    Best Seller
                  </label>
                  <label className="inline-flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={editingProduct.isNewArrival}
                      onChange={(e) =>
                        setEditingProduct({ ...editingProduct, isNewArrival: e.target.checked })
                      }
                    />
                    New Arrival
                  </label>
                </div>

                <div className="flex gap-3 pt-2">
                  <button
                    type="button"
                    onClick={async () => {
                      if (!editingProduct.name.trim() || editingProduct.priceInr <= 0) {
                        pushToast('Enter a valid product name and price.', 'error');
                        return;
                      }
                      await saveProduct(editingProduct);
                      setEditingProduct(null);
                    }}
                    className="px-6 py-2.5 bg-[#191613] text-[#FAF8F4] text-[13px] cursor-pointer"
                  >
                    Save Product
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingProduct(null)}
                    className="px-6 py-2.5 border border-[#E2D8C8] text-[13px] cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}

            <div className="border border-[#E2D8C8] bg-[#FFFFFF] overflow-x-auto">
              <table className="w-full text-left text-[13px] min-w-[740px]">
                <thead>
                  <tr className="border-b border-[#E2D8C8] text-[#6B6258] bg-[#FAF8F4]">
                    <th className="px-4 py-2.5 font-medium">Product</th>
                    <th className="px-4 py-2.5 font-medium">SKU</th>
                    <th className="px-4 py-2.5 font-medium">Category</th>
                    <th className="px-4 py-2.5 font-medium text-right">Stock</th>
                    <th className="px-4 py-2.5 font-medium text-right">Price</th>
                    <th className="px-4 py-2.5 font-medium text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2D8C8]/70">
                  {products.map((p) => (
                    <tr key={p.id} className="hover:bg-[#FAF8F4]">
                      <td className="px-4 py-2.5 flex items-center gap-3">
                        <div className="w-12 shrink-0">
                          <MediaFrame src={p.images[0]} alt={p.name} aspectClass="aspect-[4/3]" />
                        </div>
                        <span className="font-medium text-[#191613]">{p.name}</span>
                      </td>
                      <td className="px-4 py-2.5 font-mono text-xs text-[#6B6258]">{p.sku}</td>
                      <td className="px-4 py-2.5 capitalize">{p.category}</td>
                      <td
                        className={`px-4 py-2.5 font-mono tabular-nums text-right ${
                          p.stock === 0 ? 'text-[#8E2A2A]' : p.stock <= 2 ? 'text-[#A4651B]' : ''
                        }`}
                      >
                        {p.stock}
                      </td>
                      <td className="px-4 py-2.5 font-mono tabular-nums text-right">
                        {formatINR(getEffectivePrice(p))}
                      </td>
                      <td className="px-4 py-2.5 text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => {
                            setIsNewProduct(false);
                            setEditingProduct({ ...p });
                          }}
                          className="p-1.5 text-[#4A433B] hover:text-[#191613] cursor-pointer"
                          aria-label={`Edit ${p.name}`}
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => void deleteProduct(p.id)}
                          className="p-1.5 text-[#6B6258] hover:text-[#8E2A2A] cursor-pointer"
                          aria-label={`Delete ${p.name}`}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* CATEGORIES */}
        {tab === 'categories' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {categories.map((cat) => (
              <div key={cat.id} className="border border-[#E2D8C8] bg-[#FFFFFF] p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="font-serif text-[24px] text-[#191613]">{cat.name}</h2>
                  <span className="text-xs font-mono text-[#6B6258]">
                    {products.filter((p) => p.category === cat.slug).length} items
                  </span>
                </div>
                <input
                  type="text"
                  value={cat.tagline}
                  onChange={(e) => saveCategory({ ...cat, tagline: e.target.value })}
                  className="w-full px-3 py-2 border border-[#E2D8C8] text-[13px]"
                />
                <textarea
                  rows={2}
                  value={cat.description}
                  onChange={(e) => saveCategory({ ...cat, description: e.target.value })}
                  className="w-full px-3 py-2 border border-[#E2D8C8] text-[13px]"
                />
              </div>
            ))}
          </div>
        )}

        {/* ORDERS */}
        {tab === 'orders' && (
          <div className="space-y-4">
            <div className="flex flex-wrap gap-2">
              {['all', ...ORDER_STATUS_SEQUENCE].map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setOrderFilter(st)}
                  className={`px-3 py-1.5 text-xs border transition-colors cursor-pointer ${
                    orderFilter === st
                      ? 'border-[#191613] bg-[#191613] text-[#FAF8F4]'
                      : 'border-[#E2D8C8] bg-[#FFFFFF] text-[#4A433B]'
                  }`}
                >
                  {st === 'all' ? 'All Orders' : st}
                </button>
              ))}
            </div>

            <div className="border border-[#E2D8C8] bg-[#FFFFFF] overflow-x-auto">
              <table className="w-full text-left text-[13px] min-w-[780px]">
                <thead>
                  <tr className="border-b border-[#E2D8C8] text-[#6B6258] bg-[#FAF8F4]">
                    <th className="px-4 py-2.5 font-medium">Order ID</th>
                    <th className="px-4 py-2.5 font-medium">Customer</th>
                    <th className="px-4 py-2.5 font-medium">Pickup Slot</th>
                    <th className="px-4 py-2.5 font-medium text-right">Total</th>
                    <th className="px-4 py-2.5 font-medium">Update Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2D8C8]/70">
                  {filteredOrders.map((o) => (
                    <tr key={o.orderId}>
                      <td className="px-4 py-3 font-mono text-xs">
                        <button
                          type="button"
                          onClick={() => navigate('track-order', { orderId: o.orderId })}
                          className="underline cursor-pointer"
                        >
                          {o.orderId}
                        </button>
                      </td>
                      <td className="px-4 py-3">
                        <p>{o.customerName}</p>
                        <p className="text-xs text-[#6B6258]">{o.storeName}</p>
                      </td>
                      <td className="px-4 py-3 text-xs font-mono text-[#4A433B]">
                        {formatDate(o.pickupDate)} · {o.pickupSlot}
                      </td>
                      <td className="px-4 py-3 font-mono tabular-nums text-right">
                        {formatINR(o.totalInr)}
                      </td>
                      <td className="px-4 py-3">
                        <select
                          value={o.orderStatus}
                          onChange={(e) =>
                            updateOrderStatus(o.orderId, e.target.value as OrderStatus)
                          }
                          className="px-2.5 py-1.5 border border-[#E2D8C8] bg-[#FAF8F4] text-xs"
                        >
                          {ORDER_STATUS_SEQUENCE.map((st) => (
                            <option key={st} value={st}>
                              {st}
                            </option>
                          ))}
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* STORES */}
        {tab === 'stores' && (
          <div className="space-y-5">
            <button
              type="button"
              onClick={() =>
                setEditingStore({
                  id: `store-${Date.now()}`,
                  name: '',
                  city: '',
                  address: '',
                  phone: '',
                  timings: 'Mon – Sun · 11:00 AM – 8:00 PM',
                  pickupInstructions: 'Bring order confirmation and photo ID.',
                  slotWindows: ['11:30 AM – 1:30 PM', '2:30 PM – 5:00 PM'],
                  isActive: true,
                })
              }
              className="px-4 py-2 bg-[#191613] text-[#FAF8F4] text-[13px] inline-flex items-center gap-2 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Add Boutique</span>
            </button>

            {editingStore && (
              <div className="border border-[#191613] bg-[#FFFFFF] p-5 space-y-3 text-[13px]">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <input
                    type="text"
                    placeholder="Boutique Name"
                    value={editingStore.name}
                    onChange={(e) => setEditingStore({ ...editingStore, name: e.target.value })}
                    className="px-3 py-2 border border-[#E2D8C8]"
                  />
                  <input
                    type="text"
                    placeholder="City"
                    value={editingStore.city}
                    onChange={(e) => setEditingStore({ ...editingStore, city: e.target.value })}
                    className="px-3 py-2 border border-[#E2D8C8]"
                  />
                  <input
                    type="text"
                    placeholder="Address"
                    value={editingStore.address}
                    onChange={(e) => setEditingStore({ ...editingStore, address: e.target.value })}
                    className="px-3 py-2 border border-[#E2D8C8] md:col-span-2"
                  />
                  <input
                    type="text"
                    placeholder="Phone"
                    value={editingStore.phone}
                    onChange={(e) => setEditingStore({ ...editingStore, phone: e.target.value })}
                    className="px-3 py-2 border border-[#E2D8C8]"
                  />
                  <input
                    type="text"
                    placeholder="Timings"
                    value={editingStore.timings}
                    onChange={(e) => setEditingStore({ ...editingStore, timings: e.target.value })}
                    className="px-3 py-2 border border-[#E2D8C8]"
                  />
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={async () => {
                      if (!editingStore.name.trim()) return;
                      await saveStore(editingStore);
                      setEditingStore(null);
                    }}
                    className="px-5 py-2 bg-[#191613] text-[#FAF8F4] cursor-pointer"
                  >
                    Save Store
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingStore(null)}
                    className="px-5 py-2 border border-[#E2D8C8] cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {stores.map((s) => (
                <div key={s.id} className="border border-[#E2D8C8] bg-[#FFFFFF] p-5 space-y-2">
                  <div className="flex justify-between items-start gap-2">
                    <h3 className="font-serif text-[22px] text-[#191613]">{s.name}</h3>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => setEditingStore({ ...s })}
                        className="p-1.5 text-[#4A433B] cursor-pointer"
                        aria-label={`Edit ${s.name}`}
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => void deleteStore(s.id)}
                        className="p-1.5 text-[#6B6258] hover:text-[#8E2A2A] cursor-pointer"
                        aria-label={`Delete ${s.name}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                  <p className="text-[13px] text-[#4A433B]">{s.address}</p>
                  <p className="text-xs text-[#6B6258]">
                    {s.timings} · {s.phone}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* CUSTOMERS */}
        {tab === 'customers' && (
          <div className="space-y-8">
            <div className="border border-[#E2D8C8] bg-[#FFFFFF] overflow-x-auto">
              <table className="w-full text-left text-[13px] min-w-[600px]">
                <thead>
                  <tr className="border-b border-[#E2D8C8] text-[#6B6258] bg-[#FAF8F4]">
                    <th className="px-4 py-2.5 font-medium">Customer</th>
                    <th className="px-4 py-2.5 font-medium">Email</th>
                    <th className="px-4 py-2.5 font-medium">Phone</th>
                    <th className="px-4 py-2.5 font-medium text-right">Orders</th>
                    <th className="px-4 py-2.5 font-medium text-right">Spent</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2D8C8]/70">
                  {customersList.map((c) => (
                    <tr key={c.email}>
                      <td className="px-4 py-3 font-medium">{c.name}</td>
                      <td className="px-4 py-3 text-[#4A433B]">{c.email}</td>
                      <td className="px-4 py-3 font-mono text-xs">{c.phone}</td>
                      <td className="px-4 py-3 font-mono tabular-nums text-right">{c.orders}</td>
                      <td className="px-4 py-3 font-mono tabular-nums text-right">
                        {formatINR(c.totalSpent)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="border border-[#E2D8C8] bg-[#FFFFFF] p-5">
                <h2 className="text-[14px] font-semibold mb-3">
                  Newsletter Subscribers ({newsletterEmails.length})
                </h2>
                {newsletterEmails.length === 0 ? (
                  <p className="text-xs text-[#6B6258]">No subscribers yet.</p>
                ) : (
                  <ul className="space-y-1.5 text-xs font-mono text-[#4A433B]">
                    {newsletterEmails.map((em) => (
                      <li key={em}>{em}</li>
                    ))}
                  </ul>
                )}
              </div>
              <div className="border border-[#E2D8C8] bg-[#FFFFFF] p-5">
                <h2 className="text-[14px] font-semibold mb-3">
                  Contact Inquiries ({contactMessages.length})
                </h2>
                {contactMessages.length === 0 ? (
                  <p className="text-xs text-[#6B6258]">No inquiries received yet.</p>
                ) : (
                  <ul className="space-y-3 text-xs">
                    {contactMessages.map((m) => (
                      <li key={m.id} className="pb-2 border-b border-[#E2D8C8]/60 last:border-0">
                        <p className="font-medium text-[#191613]">
                          {m.name} · {m.topic}
                        </p>
                        <p className="text-[#4A433B] mt-0.5">{m.message}</p>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </div>
        )}

        {/* PAYMENTS */}
        {tab === 'payments' && (
          <div className="border border-[#E2D8C8] bg-[#FFFFFF] overflow-x-auto">
            <table className="w-full text-left text-[13px] min-w-[700px]">
              <thead>
                <tr className="border-b border-[#E2D8C8] text-[#6B6258] bg-[#FAF8F4]">
                  <th className="px-4 py-2.5 font-medium">Order ID</th>
                  <th className="px-4 py-2.5 font-medium">Razorpay Payment ID</th>
                  <th className="px-4 py-2.5 font-medium">Method</th>
                  <th className="px-4 py-2.5 font-medium">Status</th>
                  <th className="px-4 py-2.5 font-medium text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2D8C8]/70">
                {orders.map((o) => (
                  <tr key={o.orderId}>
                    <td className="px-4 py-3 font-mono text-xs">{o.orderId}</td>
                    <td className="px-4 py-3 font-mono text-xs text-[#6B6258]">
                      {o.razorpayPaymentId || '—'}
                    </td>
                    <td className="px-4 py-3">{o.paymentMethod}</td>
                    <td className="px-4 py-3 text-xs text-[#2D6A4F]">{o.paymentStatus}</td>
                    <td className="px-4 py-3 font-mono tabular-nums text-right">
                      {formatINR(o.totalInr)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* REPORTS */}
        {tab === 'reports' && (
          <div className="space-y-8">
            <div className="border border-[#E2D8C8] bg-[#FFFFFF] p-6 space-y-5">
              <h2 className="text-[15px] font-semibold text-[#191613]">Revenue by Category</h2>
              <div className="space-y-4">
                {Object.entries(revenueByCategory).map(([cat, value]) => {
                  const maxVal = Math.max(1, ...Object.values(revenueByCategory));
                  const pct = Math.round((value / maxVal) * 100);
                  return (
                    <div key={cat} className="space-y-1.5">
                      <div className="flex justify-between text-[13px]">
                        <span className="capitalize text-[#191613]">{cat}</span>
                        <span className="font-mono tabular-nums text-[#4A433B]">
                          {formatINR(value)}
                        </span>
                      </div>
                      <div className="h-2.5 bg-[#F1ECE2] w-full">
                        <div
                          className="h-full bg-[#9A7434] transition-all duration-300"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
