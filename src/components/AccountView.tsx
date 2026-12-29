import { LogOut, MapPin, Shield, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { useStore } from '../context/StoreContext.tsx';
import { formatDate, formatINR } from '../utils/format.ts';

export function AccountView() {
  const {
    customerUser,
    setCustomerSession,
    orders,
    addresses,
    addAddress,
    deleteAddress,
    wishlist,
    navigate,
    pushToast,
  } = useStore();

  const [authTab, setAuthTab] = useState<'login' | 'register' | 'forgot'>('login');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [resetCode, setResetCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [issuedCode, setIssuedCode] = useState<string | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);
  const [authInfo, setAuthInfo] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  // Saved address form
  const [addrLabel, setAddrLabel] = useState('Home');
  const [addrLine, setAddrLine] = useState('');
  const [addrCity, setAddrCity] = useState('');
  const [addrState, setAddrState] = useState('');
  const [addrPin, setAddrPin] = useState('');

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setBusy(true);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAuthError(data.error || 'Could not sign in.');
        return;
      }
      setCustomerSession(data.token, data.user);
      setPassword('');
      pushToast(`Welcome back, ${data.user.fullName}.`, 'success');
    } catch {
      setAuthError('Unable to reach authentication server.');
    } finally {
      setBusy(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setBusy(true);
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ fullName, email, phone, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAuthError(data.error || 'Could not create account.');
        return;
      }
      setCustomerSession(data.token, data.user);
      setPassword('');
      pushToast('LUXORA account created.', 'success');
    } catch {
      setAuthError('Unable to reach authentication server.');
    } finally {
      setBusy(false);
    }
  };

  const handleRequestReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setAuthInfo(null);
    setBusy(true);
    try {
      const res = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAuthError(data.error || 'Could not issue reset code.');
        return;
      }
      setAuthInfo(data.message);
      if (data.previewCode) setIssuedCode(data.previewCode);
    } catch {
      setAuthError('Unable to reach server.');
    } finally {
      setBusy(false);
    }
  };

  const handleConfirmReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setBusy(true);
    try {
      const res = await fetch('/api/auth/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, code: resetCode, newPassword }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAuthError(data.error || 'Password reset failed.');
        return;
      }
      setAuthInfo(data.message);
      setIssuedCode(null);
      setResetCode('');
      setNewPassword('');
      setAuthTab('login');
    } catch {
      setAuthError('Unable to reach server.');
    } finally {
      setBusy(false);
    }
  };

  const handleSaveAddress = (e: React.FormEvent) => {
    e.preventDefault();
    if (!addrLine.trim() || !addrCity.trim()) return;
    addAddress({
      label: addrLabel.trim() || 'Home',
      fullName: customerUser?.fullName || '',
      phone: customerUser?.phone || '',
      line1: addrLine.trim(),
      city: addrCity.trim(),
      state: addrState.trim(),
      postalCode: addrPin.trim(),
    });
    setAddrLine('');
    setAddrCity('');
    setAddrState('');
    setAddrPin('');
  };

  if (!customerUser) {
    return (
      <div className="max-w-[540px] mx-auto px-5 py-14 md:py-20 animate-enter">
        <div className="text-center mb-8">
          <p className="text-xs text-[#6B6258] mb-1">Client Portal</p>
          <h1 className="font-serif text-[38px] text-[#191613]">LUXORA Account</h1>
          <p className="mt-2 text-[14px] text-[#6B6258]">
            Manage saved addresses, view pickup history, or track orders. Guest browsing and
            checkout remain open without signing in.
          </p>
        </div>

        <div className="border border-[#E2D8C8] bg-[#FFFFFF] p-6 md:p-8">
          <div className="flex border-b border-[#E2D8C8] mb-6">
            {(
              [
                { id: 'login', label: 'Sign In' },
                { id: 'register', label: 'Register' },
                { id: 'forgot', label: 'Reset Password' },
              ] as const
            ).map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => {
                  setAuthTab(t.id);
                  setAuthError(null);
                  setAuthInfo(null);
                }}
                className={`flex-1 pb-3 text-[13px] border-b-2 transition-colors cursor-pointer ${
                  authTab === t.id
                    ? 'border-[#191613] text-[#191613] font-medium'
                    : 'border-transparent text-[#6B6258] hover:text-[#191613]'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          {authError && (
            <p className="mb-4 p-3 border border-[#8E2A2A]/35 bg-[#FFF9F9] text-[13px] text-[#8E2A2A]">
              {authError}
            </p>
          )}
          {authInfo && (
            <p className="mb-4 p-3 border border-[#2D6A4F]/30 bg-[#F4FAF6] text-[13px] text-[#2D6A4F]">
              {authInfo}
            </p>
          )}

          {authTab === 'login' && (
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="block text-xs text-[#6B6258] mb-1.5">Email</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3.5 py-2.5 border border-[#E2D8C8] bg-[#FAF8F4] text-[14px] focus:outline-none focus:border-[#191613]"
                />
              </div>
              <div>
                <label className="block text-xs text-[#6B6258] mb-1.5">Password</label>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-3.5 py-2.5 border border-[#E2D8C8] bg-[#FAF8F4] text-[14px] focus:outline-none focus:border-[#191613]"
                />
              </div>
              <button
                type="submit"
                disabled={busy}
                className="w-full py-3 bg-[#191613] hover:bg-[#9A7434] text-[#FAF8F4] text-[13px] font-medium transition-colors cursor-pointer"
              >
                {busy ? 'Signing in...' : 'Sign In'}
              </button>
            </form>
          )}

          {authTab === 'register' && (
            <form onSubmit={handleRegister} className="space-y-4">
              <div>
                <label className="block text-xs text-[#6B6258] mb-1.5">Full Name</label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full px-3.5 py-2.5 border border-[#E2D8C8] bg-[#FAF8F4] text-[14px] focus:outline-none focus:border-[#191613]"
                />
              </div>
              <div>
                <label className="block text-xs text-[#6B6258] mb-1.5">Email</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3.5 py-2.5 border border-[#E2D8C8] bg-[#FAF8F4] text-[14px] focus:outline-none focus:border-[#191613]"
                />
              </div>
              <div>
                <label className="block text-xs text-[#6B6258] mb-1.5">Mobile Number</label>
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full px-3.5 py-2.5 border border-[#E2D8C8] bg-[#FAF8F4] text-[14px] font-mono focus:outline-none focus:border-[#191613]"
                />
              </div>
              <div>
                <label className="block text-xs text-[#6B6258] mb-1.5">
                  Password (min. 8 characters)
                </label>
                <input
                  type="password"
                  required
                  minLength={8}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-3.5 py-2.5 border border-[#E2D8C8] bg-[#FAF8F4] text-[14px] focus:outline-none focus:border-[#191613]"
                />
              </div>
              <button
                type="submit"
                disabled={busy}
                className="w-full py-3 bg-[#191613] hover:bg-[#9A7434] text-[#FAF8F4] text-[13px] font-medium transition-colors cursor-pointer"
              >
                {busy ? 'Creating account...' : 'Create Account'}
              </button>
            </form>
          )}

          {authTab === 'forgot' && (
            <div className="space-y-4">
              {!issuedCode ? (
                <form onSubmit={handleRequestReset} className="space-y-4">
                  <div>
                    <label className="block text-xs text-[#6B6258] mb-1.5">Registered Email</label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full px-3.5 py-2.5 border border-[#E2D8C8] bg-[#FAF8F4] text-[14px] focus:outline-none focus:border-[#191613]"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={busy}
                    className="w-full py-3 bg-[#191613] hover:bg-[#9A7434] text-[#FAF8F4] text-[13px] font-medium cursor-pointer"
                  >
                    Generate Reset Code
                  </button>
                </form>
              ) : (
                <form onSubmit={handleConfirmReset} className="space-y-4">
                  <p className="text-xs text-[#6B6258]">
                    Preview verification code:{' '}
                    <span className="font-mono text-[#191613] font-medium">{issuedCode}</span>
                  </p>
                  <input
                    type="text"
                    required
                    value={resetCode}
                    onChange={(e) => setResetCode(e.target.value)}
                    placeholder="6-digit reset code"
                    className="w-full px-3.5 py-2.5 border border-[#E2D8C8] bg-[#FAF8F4] text-[14px] font-mono"
                  />
                  <input
                    type="password"
                    required
                    minLength={8}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="New password (min. 8 characters)"
                    className="w-full px-3.5 py-2.5 border border-[#E2D8C8] bg-[#FAF8F4] text-[14px]"
                  />
                  <button
                    type="submit"
                    disabled={busy}
                    className="w-full py-3 bg-[#191613] hover:bg-[#9A7434] text-[#FAF8F4] text-[13px] font-medium cursor-pointer"
                  >
                    Update Password
                  </button>
                </form>
              )}
            </div>
          )}
        </div>

        <div className="mt-8 pt-6 border-t border-[#E2D8C8] flex items-center justify-between text-[13px] text-[#6B6258]">
          <button
            type="button"
            onClick={() => navigate('track-order')}
            className="underline underline-offset-4 hover:text-[#191613] cursor-pointer"
          >
            Track Guest Order
          </button>
          <button
            type="button"
            onClick={() => navigate('admin')}
            className="inline-flex items-center gap-1.5 hover:text-[#191613] cursor-pointer"
          >
            <Shield className="w-3.5 h-3.5" />
            <span>Admin Console</span>
          </button>
        </div>
      </div>
    );
  }

  const userOrders = orders.filter(
    (o) => o.customerEmail.toLowerCase() === customerUser.email.toLowerCase()
  );

  return (
    <div className="max-w-[1160px] mx-auto px-5 md:px-10 py-12 md:py-16 animate-enter space-y-12">
      <div className="pb-6 border-b border-[#E2D8C8] flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs text-[#6B6258] mb-1">Client Profile</p>
          <h1 className="font-serif text-[38px] text-[#191613]">{customerUser.fullName}</h1>
          <p className="text-[13px] text-[#6B6258]">
            {customerUser.email} · {customerUser.phone}
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setCustomerSession(null, null);
            pushToast('Signed out.', 'info');
          }}
          className="inline-flex items-center gap-2 px-4 py-2 border border-[#E2D8C8] hover:border-[#191613] text-[13px] cursor-pointer self-start"
        >
          <LogOut className="w-4 h-4" />
          <span>Sign Out</span>
        </button>
      </div>

      {/* Quick stats row */}
      <div className="grid grid-cols-3 gap-6 border-b border-[#E2D8C8] pb-8">
        <div>
          <p className="text-xs text-[#6B6258]">Orders</p>
          <p className="font-mono text-[26px] tabular-nums text-[#191613] mt-1">
            {userOrders.length}
          </p>
        </div>
        <div>
          <p className="text-xs text-[#6B6258]">Saved Wishlist</p>
          <button
            type="button"
            onClick={() => navigate('wishlist')}
            className="font-mono text-[26px] tabular-nums text-[#191613] hover:text-[#9A7434] mt-1 cursor-pointer"
          >
            {wishlist.length}
          </button>
        </div>
        <div>
          <p className="text-xs text-[#6B6258]">Addresses</p>
          <p className="font-mono text-[26px] tabular-nums text-[#191613] mt-1">
            {addresses.length}
          </p>
        </div>
      </div>

      {/* Order History */}
      <section>
        <h2 className="font-serif text-[28px] text-[#191613] mb-4">Order History</h2>
        {userOrders.length === 0 ? (
          <p className="text-[14px] text-[#6B6258]">
            No orders placed under this email yet.{' '}
            <button
              type="button"
              onClick={() => navigate('track-order')}
              className="underline text-[#191613] cursor-pointer"
            >
              Look up an existing Order ID
            </button>
          </p>
        ) : (
          <div className="border-y border-[#E2D8C8] divide-y divide-[#E2D8C8]">
            {userOrders.map((o) => (
              <div
                key={o.orderId}
                className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-[13px]"
              >
                <div>
                  <p className="font-mono font-medium text-[#191613]">{o.orderId}</p>
                  <p className="text-[#6B6258]">
                    {formatDate(o.createdAt)} · {o.storeName} · {o.orderStatus}
                  </p>
                </div>
                <div className="flex items-center gap-5">
                  <span className="font-mono tabular-nums font-medium">{formatINR(o.totalInr)}</span>
                  <button
                    type="button"
                    onClick={() => navigate('track-order', { orderId: o.orderId })}
                    className="underline text-[#191613] cursor-pointer"
                  >
                    Receipt
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Saved Addresses */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-5">
          <h2 className="font-serif text-[28px] text-[#191613] mb-3">Add Billing Address</h2>
          <form onSubmit={handleSaveAddress} className="space-y-3">
            <input
              type="text"
              value={addrLabel}
              onChange={(e) => setAddrLabel(e.target.value)}
              placeholder="Label (Home / Office)"
              className="w-full px-3.5 py-2.5 border border-[#E2D8C8] bg-[#FFFFFF] text-[14px]"
            />
            <input
              type="text"
              required
              value={addrLine}
              onChange={(e) => setAddrLine(e.target.value)}
              placeholder="Street address"
              className="w-full px-3.5 py-2.5 border border-[#E2D8C8] bg-[#FFFFFF] text-[14px]"
            />
            <div className="grid grid-cols-2 gap-3">
              <input
                type="text"
                required
                value={addrCity}
                onChange={(e) => setAddrCity(e.target.value)}
                placeholder="City"
                className="w-full px-3.5 py-2.5 border border-[#E2D8C8] bg-[#FFFFFF] text-[14px]"
              />
              <input
                type="text"
                value={addrState}
                onChange={(e) => setAddrState(e.target.value)}
                placeholder="State"
                className="w-full px-3.5 py-2.5 border border-[#E2D8C8] bg-[#FFFFFF] text-[14px]"
              />
            </div>
            <input
              type="text"
              value={addrPin}
              onChange={(e) => setAddrPin(e.target.value)}
              placeholder="PIN Code"
              className="w-full px-3.5 py-2.5 border border-[#E2D8C8] bg-[#FFFFFF] text-[14px] font-mono"
            />
            <button
              type="submit"
              className="px-6 py-2.5 bg-[#191613] text-[#FAF8F4] text-[13px] cursor-pointer"
            >
              Save Address
            </button>
          </form>
        </div>
        <div className="lg:col-span-7 space-y-3">
          <h2 className="font-serif text-[28px] text-[#191613] mb-3">Saved Addresses</h2>
          {addresses.length === 0 ? (
            <p className="text-[14px] text-[#6B6258]">No billing addresses saved yet.</p>
          ) : (
            addresses.map((addr) => (
              <div
                key={addr.id}
                className="p-4 border border-[#E2D8C8] bg-[#FFFFFF] flex items-start justify-between gap-4 text-[13px]"
              >
                <div className="flex items-start gap-2.5">
                  <MapPin className="w-4 h-4 text-[#9A7434] mt-0.5 shrink-0" />
                  <div>
                    <p className="font-medium text-[#191613]">{addr.label}</p>
                    <p className="text-[#4A433B]">{addr.line1}</p>
                    <p className="text-[#6B6258]">
                      {addr.city}
                      {addr.state ? `, ${addr.state}` : ''} {addr.postalCode}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => deleteAddress(addr.id)}
                  aria-label="Delete address"
                  className="text-[#6B6258] hover:text-[#8E2A2A] cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))
          )}
        </div>
      </section>
    </div>
  );
}
