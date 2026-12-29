import {
  AlertCircle,
  Check,
  ChevronLeft,
  ChevronRight,
  Lock,
  ShieldCheck,
  Store,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { useStore } from '../context/StoreContext.tsx';
import type { Order } from '../types.ts';
import { formatINR, getEffectivePrice, getUpcomingDates } from '../utils/format.ts';
import { MediaFrame } from './MediaFrame.tsx';

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => {
      open: () => void;
      on: (event: string, handler: (resp: Record<string, unknown>) => void) => void;
    };
  }
}

function loadRazorpayScript(): Promise<boolean> {
  return new Promise((resolve) => {
    if (window.Razorpay) {
      resolve(true);
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

const STEPS = [
  { num: 1, label: 'Customer Info' },
  { num: 2, label: 'Order Summary' },
  { num: 3, label: 'Store Pickup' },
  { num: 4, label: 'Payment' },
];

export function CheckoutView() {
  const {
    cart,
    products,
    stores,
    cartSummary,
    appliedCouponCode,
    applyCoupon,
    removeCoupon,
    customerUser,
    serverHealth,
    refreshHealth,
    recordVerifiedOrder,
    navigate,
    pushToast,
  } = useStore();

  const activeStores = stores.filter((s) => s.isActive);
  const dates = getUpcomingDates(7);

  const [step, setStep] = useState(1);
  const [fullName, setFullName] = useState(customerUser?.fullName || '');
  const [email, setEmail] = useState(customerUser?.email || '');
  const [phone, setPhone] = useState(customerUser?.phone || '');
  const [couponInput, setCouponInput] = useState('');

  const [storeId, setStoreId] = useState(activeStores[0]?.id || '');
  const [pickupDate, setPickupDate] = useState(dates[0]?.value || '');
  const [pickupSlot, setPickupSlot] = useState(activeStores[0]?.slotWindows[0] || '');

  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [paymentState, setPaymentState] = useState<
    'idle' | 'creating' | 'checkout' | 'verifying' | 'failed' | 'cancelled'
  >('idle');

  const selectedStore = activeStores.find((s) => s.id === storeId) || activeStores[0];

  useEffect(() => {
    void refreshHealth();
  }, [refreshHealth]);

  useEffect(() => {
    if (selectedStore && !selectedStore.slotWindows.includes(pickupSlot)) {
      setPickupSlot(selectedStore.slotWindows[0] || '');
    }
  }, [pickupSlot, selectedStore]);

  if (cart.length === 0) {
    return (
      <div className="max-w-[760px] mx-auto px-5 py-24 text-center animate-enter">
        <h1 className="font-serif text-[36px] text-[#191613]">Your bag is empty</h1>
        <p className="mt-2 text-[14px] text-[#6B6258]">
          Add a jewellery piece to begin boutique pickup checkout.
        </p>
        <button
          type="button"
          onClick={() => navigate('shop', { category: 'all' })}
          className="mt-6 px-7 py-3 bg-[#191613] text-[#FAF8F4] text-[13px] cursor-pointer"
        >
          Explore Jewellery
        </button>
      </div>
    );
  }

  const validateStep1 = (): boolean => {
    if (fullName.trim().length < 2) {
      setErrorMsg('Please enter your full name.');
      return false;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setErrorMsg('Please enter a valid email address.');
      return false;
    }
    if (phone.replace(/\D/g, '').length < 10) {
      setErrorMsg('Please enter a valid 10-digit mobile number.');
      return false;
    }
    setErrorMsg(null);
    return true;
  };

  const validateStep3 = (): boolean => {
    if (!selectedStore) {
      setErrorMsg('Please choose a boutique for collection.');
      return false;
    }
    if (!pickupDate || !pickupSlot) {
      setErrorMsg('Please select a pickup date and time window.');
      return false;
    }
    setErrorMsg(null);
    return true;
  };

  const handleNext = () => {
    if (step === 1 && !validateStep1()) return;
    if (step === 3 && !validateStep3()) return;
    setErrorMsg(null);
    setStep((s) => Math.min(4, s + 1));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleInitiatePayment = async () => {
    if (!validateStep1() || !validateStep3()) return;
    setErrorMsg(null);
    setPaymentState('creating');

    try {
      const createResp = await fetch('/api/payments/create-order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerName: fullName.trim(),
          customerEmail: email.trim(),
          customerPhone: phone.trim(),
          storeId: selectedStore.id,
          pickupDate,
          pickupSlot,
          couponCode: appliedCouponCode,
          items: cart.map((i) => ({
            productId: i.productId,
            selectedSize: i.selectedSize,
            quantity: i.quantity,
          })),
        }),
      });

      const createData = await createResp.json();
      if (!createResp.ok) {
        setPaymentState('failed');
        setErrorMsg(createData.message || createData.error || 'Could not initiate payment.');
        return;
      }

      const scriptLoaded = await loadRazorpayScript();
      if (!scriptLoaded || !window.Razorpay) {
        setPaymentState('failed');
        setErrorMsg('Unable to load Razorpay Checkout script. Check your network connection.');
        return;
      }

      setPaymentState('checkout');
      const rzp = new window.Razorpay({
        key: createData.keyId,
        amount: createData.amount,
        currency: createData.currency,
        name: 'LUXORA Fine Jewellery',
        description: `Boutique Pickup · ${selectedStore.name}`,
        order_id: createData.razorpayOrderId,
        prefill: {
          name: fullName.trim(),
          email: email.trim(),
          contact: phone.trim(),
        },
        theme: {
          color: '#191613',
        },
        modal: {
          ondismiss: () => {
            setPaymentState('cancelled');
            setErrorMsg('Payment was cancelled before completion. No order was confirmed.');
          },
        },
        handler: async (paymentResponse: Record<string, unknown>) => {
          setPaymentState('verifying');
          setErrorMsg(null);
          try {
            const verifyResp = await fetch('/api/payments/verify', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                razorpay_order_id: paymentResponse.razorpay_order_id,
                razorpay_payment_id: paymentResponse.razorpay_payment_id,
                razorpay_signature: paymentResponse.razorpay_signature,
              }),
            });
            const verifyData = await verifyResp.json();
            if (!verifyResp.ok || !verifyData.success) {
              setPaymentState('failed');
              setErrorMsg(
                verifyData.error || 'Server payment verification failed. Please contact concierge.'
              );
              return;
            }
            const confirmedOrder = verifyData.order as Order;
            recordVerifiedOrder(confirmedOrder);
            pushToast(`Order ${confirmedOrder.orderId} confirmed!`, 'success');
            navigate('confirmation', { orderId: confirmedOrder.orderId });
          } catch {
            setPaymentState('failed');
            setErrorMsg('Verification request failed. Please keep your payment ID and retry.');
          }
        },
      });

      rzp.on('payment.failed', (resp: Record<string, unknown>) => {
        const detail = resp.error as { description?: string } | undefined;
        setPaymentState('failed');
        setErrorMsg(detail?.description || 'Payment failed. Please try another payment method.');
      });

      rzp.open();
    } catch {
      setPaymentState('failed');
      setErrorMsg('Unable to reach the payment server. Please try again.');
    }
  };

  return (
    <div className="max-w-[1160px] mx-auto px-5 md:px-10 py-10 md:py-16 animate-enter">
      <div className="pb-6 border-b border-[#E2D8C8]">
        <p className="text-xs text-[#6B6258] mb-1">Online Payment &amp; Store Pickup</p>
        <h1 className="font-serif text-[36px] md:text-[44px] leading-tight text-[#191613]">
          Checkout
        </h1>
      </div>

      {/* Stepper */}
      <nav aria-label="Checkout steps" className="py-6 border-b border-[#E2D8C8] flex items-center gap-3 md:gap-8 overflow-x-auto">
        {STEPS.map((s) => {
          const active = step === s.num;
          const done = step > s.num;
          return (
            <button
              key={s.num}
              type="button"
              onClick={() => {
                if (s.num < step) setStep(s.num);
              }}
              className={`flex items-center gap-2 text-[13px] whitespace-nowrap shrink-0 cursor-pointer ${
                active
                  ? 'text-[#191613] font-medium'
                  : done
                    ? 'text-[#2D6A4F]'
                    : 'text-[#6B6258]'
              }`}
            >
              <span
                className={`w-6 h-6 flex items-center justify-center font-mono text-[11px] border ${
                  active
                    ? 'border-[#191613] bg-[#191613] text-[#FAF8F4]'
                    : done
                      ? 'border-[#2D6A4F] bg-[#2D6A4F] text-[#FAF8F4]'
                      : 'border-[#E2D8C8] text-[#6B6258]'
                }`}
              >
                {done ? <Check className="w-3.5 h-3.5" /> : s.num}
              </span>
              <span>{s.label}</span>
            </button>
          );
        })}
      </nav>

      <div className="pt-10 grid grid-cols-1 lg:grid-cols-12 gap-12">
        <div className="lg:col-span-7">
          {errorMsg && (
            <div className="mb-6 p-4 border border-[#8E2A2A]/35 bg-[#FFF9F9] text-[#8E2A2A] text-[13px] flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Step 1: Customer Information */}
          {step === 1 && (
            <section className="space-y-5">
              <h2 className="font-serif text-[28px] text-[#191613]">Customer Information</h2>
              <p className="text-[14px] text-[#6B6258]">
                Billing details must match the photo ID presented during boutique collection.
              </p>
              <div className="space-y-4 pt-2">
                <div>
                  <label className="block text-xs text-[#6B6258] mb-1.5">Full Name</label>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="As printed on photo ID"
                    className="w-full px-4 py-3 border border-[#E2D8C8] bg-[#FFFFFF] text-[14px] focus:outline-none focus:border-[#191613]"
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs text-[#6B6258] mb-1.5">Email Address</label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="name@example.com"
                      className="w-full px-4 py-3 border border-[#E2D8C8] bg-[#FFFFFF] text-[14px] focus:outline-none focus:border-[#191613]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-[#6B6258] mb-1.5">Mobile Number</label>
                    <input
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+91 98XXXXXXXX"
                      className="w-full px-4 py-3 border border-[#E2D8C8] bg-[#FFFFFF] text-[14px] font-mono focus:outline-none focus:border-[#191613]"
                    />
                  </div>
                </div>
              </div>
            </section>
          )}

          {/* Step 2: Order Summary */}
          {step === 2 && (
            <section className="space-y-5">
              <h2 className="font-serif text-[28px] text-[#191613]">Review Your Order</h2>
              <ul className="divide-y divide-[#E2D8C8] border-y border-[#E2D8C8]">
                {cart.map((item) => {
                  const p = products.find((prod) => prod.id === item.productId);
                  if (!p) return null;
                  const unit = getEffectivePrice(p);
                  return (
                    <li
                      key={`${item.productId}-${item.selectedSize}`}
                      className="py-4 flex items-center gap-4"
                    >
                      <div className="w-20 shrink-0">
                        <MediaFrame src={p.images[0]} alt={p.name} aspectClass="aspect-[4/3]" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="font-serif text-[19px] text-[#191613] truncate">{p.name}</h3>
                        <p className="text-xs text-[#6B6258]">
                          Size {item.selectedSize} · Qty {item.quantity} · {p.material}
                        </p>
                      </div>
                      <span className="font-mono text-[14px] tabular-nums text-[#191613]">
                        {formatINR(unit * item.quantity)}
                      </span>
                    </li>
                  );
                })}
              </ul>

              <div className="pt-2">
                <label className="block text-xs text-[#6B6258] mb-1.5">Promo Code (optional)</label>
                <div className="flex gap-2 max-w-sm">
                  <input
                    type="text"
                    value={couponInput}
                    onChange={(e) => setCouponInput(e.target.value)}
                    placeholder="LUXORA10"
                    className="flex-1 px-3.5 py-2.5 border border-[#E2D8C8] bg-[#FFFFFF] text-[13px] font-mono uppercase focus:outline-none focus:border-[#191613]"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      const res = applyCoupon(couponInput);
                      if (!res.ok) setErrorMsg(res.message);
                      else {
                        setErrorMsg(null);
                        setCouponInput('');
                      }
                    }}
                    className="px-4 py-2.5 border border-[#191613] text-[13px] hover:bg-[#191613] hover:text-[#FAF8F4] transition-colors cursor-pointer"
                  >
                    Apply
                  </button>
                </div>
                {cartSummary.coupon && (
                  <p className="mt-2 text-xs text-[#2D6A4F]">
                    Applied {cartSummary.coupon.code} ·{' '}
                    <button
                      type="button"
                      onClick={removeCoupon}
                      className="underline cursor-pointer"
                    >
                      Remove
                    </button>
                  </p>
                )}
              </div>
            </section>
          )}

          {/* Step 3: Store Pickup */}
          {step === 3 && (
            <section className="space-y-6">
              <div>
                <h2 className="font-serif text-[28px] text-[#191613]">
                  Select Boutique for Store Pickup
                </h2>
                <p className="mt-1 text-[14px] text-[#6B6258]">
                  Every LUXORA online order is collected in person at a flagship boutique for
                  security, hallmark inspection, and complimentary sizing.
                </p>
              </div>

              <div className="space-y-3">
                {activeStores.map((store) => {
                  const selected = store.id === storeId;
                  return (
                    <label
                      key={store.id}
                      className={`block p-5 border transition-colors cursor-pointer ${
                        selected
                          ? 'border-[#191613] bg-[#FFFFFF]'
                          : 'border-[#E2D8C8] bg-[#FAF8F4] hover:border-[#9A7434]'
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <input
                          type="radio"
                          name="store"
                          checked={selected}
                          onChange={() => setStoreId(store.id)}
                          className="mt-1 accent-[#9A7434]"
                        />
                        <div className="flex-1">
                          <div className="flex items-baseline justify-between gap-3">
                            <h3 className="font-serif text-[21px] text-[#191613]">{store.name}</h3>
                            <span className="text-xs text-[#6B6258]">{store.city}</span>
                          </div>
                          <p className="mt-1 text-[13px] text-[#4A433B]">{store.address}</p>
                          <p className="mt-1 text-xs text-[#6B6258]">
                            {store.timings} · {store.phone}
                          </p>
                        </div>
                      </div>
                    </label>
                  );
                })}
              </div>

              {selectedStore && (
                <div className="pt-4 border-t border-[#E2D8C8] space-y-5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs text-[#6B6258] mb-1.5">Pickup Date</label>
                      <select
                        value={pickupDate}
                        onChange={(e) => setPickupDate(e.target.value)}
                        className="w-full px-3.5 py-2.5 border border-[#E2D8C8] bg-[#FFFFFF] text-[14px] focus:outline-none focus:border-[#191613]"
                      >
                        {dates.map((d) => (
                          <option key={d.value} value={d.value}>
                            {d.label}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs text-[#6B6258] mb-1.5">
                        Preferred Time Slot
                      </label>
                      <select
                        value={pickupSlot}
                        onChange={(e) => setPickupSlot(e.target.value)}
                        className="w-full px-3.5 py-2.5 border border-[#E2D8C8] bg-[#FFFFFF] text-[14px] focus:outline-none focus:border-[#191613]"
                      >
                        {selectedStore.slotWindows.map((win) => (
                          <option key={win} value={win}>
                            {win}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                  <div className="p-4 bg-[#F1ECE2] text-[13px] text-[#4A433B] flex items-start gap-3">
                    <Store className="w-4 h-4 text-[#9A7434] shrink-0 mt-0.5" />
                    <p>
                      <strong>Pickup Instructions:</strong> {selectedStore.pickupInstructions}
                    </p>
                  </div>
                </div>
              )}
            </section>
          )}

          {/* Step 4: Razorpay Online Payment */}
          {step === 4 && (
            <section className="space-y-6">
              <div>
                <h2 className="font-serif text-[28px] text-[#191613]">
                  Secure Payment via Razorpay
                </h2>
                <p className="mt-1 text-[14px] text-[#6B6258]">
                  Pay via UPI, debit card, credit card, or net banking. Every transaction is
                  recalculated and verified cryptographically on our server before order
                  confirmation.
                </p>
              </div>

              {!serverHealth.razorpayConfigured && (
                <div className="p-5 border border-[#A4651B]/40 bg-[#FFFBF2] text-[13px] text-[#6B4212] space-y-2">
                  <p className="font-semibold">Server Razorpay Keys Required</p>
                  <p className="leading-relaxed">
                    To process live or test transactions without simulated success, add{' '}
                    <code className="font-mono text-xs bg-[#F1ECE2] px-1">RAZORPAY_KEY_ID</code> and{' '}
                    <code className="font-mono text-xs bg-[#F1ECE2] px-1">RAZORPAY_KEY_SECRET</code>{' '}
                    in <strong>Settings → Secrets</strong>. Once saved, Razorpay Standard Checkout
                    opens directly here with full server-side HMAC-SHA256 verification.
                  </p>
                </div>
              )}

              <div className="border border-[#E2D8C8] bg-[#FFFFFF] p-6 space-y-4">
                <div className="flex items-start justify-between gap-4 text-[14px]">
                  <div>
                    <p className="text-xs text-[#6B6258]">Collecting at</p>
                    <p className="font-medium text-[#191613] mt-0.5">{selectedStore?.name}</p>
                    <p className="text-xs text-[#6B6258] mt-0.5">
                      {pickupDate} · {pickupSlot}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setStep(3)}
                    className="text-xs underline text-[#4A433B] cursor-pointer"
                  >
                    Change
                  </button>
                </div>
                <div className="pt-4 border-t border-[#E2D8C8] flex items-center gap-2 text-xs text-[#6B6258]">
                  <ShieldCheck className="w-4 h-4 text-[#2D6A4F]" />
                  <span>No card details are ever stored on LUXORA servers.</span>
                </div>

                <button
                  type="button"
                  disabled={
                    paymentState === 'creating' ||
                    paymentState === 'verifying' ||
                    paymentState === 'checkout'
                  }
                  onClick={handleInitiatePayment}
                  className="w-full py-4 bg-[#191613] hover:bg-[#9A7434] disabled:opacity-60 text-[#FAF8F4] text-[14px] font-medium tracking-wide inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <Lock className="w-4 h-4" />
                  <span>
                    {paymentState === 'creating'
                      ? 'Creating Verified Razorpay Order...'
                      : paymentState === 'verifying'
                        ? 'Verifying Payment Signature...'
                        : `Pay ${formatINR(cartSummary.finalTotal)} with Razorpay`}
                  </span>
                </button>
              </div>
            </section>
          )}

          {/* Wizard Navigation Footer */}
          <div className="mt-10 pt-6 border-t border-[#E2D8C8] flex items-center justify-between">
            {step > 1 ? (
              <button
                type="button"
                onClick={() => setStep((s) => Math.max(1, s - 1))}
                className="inline-flex items-center gap-1.5 text-[13px] text-[#4A433B] hover:text-[#191613] cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
                <span>Previous</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => navigate('cart')}
                className="inline-flex items-center gap-1.5 text-[13px] text-[#4A433B] hover:text-[#191613] cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
                <span>Return to Bag</span>
              </button>
            )}

            {step < 4 && (
              <button
                type="button"
                onClick={handleNext}
                className="px-7 py-3 bg-[#191613] hover:bg-[#9A7434] text-[#FAF8F4] text-[13px] font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <span>Continue</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* Sticky Order Breakdown */}
        <aside className="lg:col-span-5">
          <div className="border border-[#E2D8C8] bg-[#FFFFFF] p-6 space-y-4 lg:sticky lg:top-24">
            <h3 className="font-serif text-[24px] text-[#191613]">Summary</h3>
            <ul className="space-y-3 text-[13px]">
              {cart.map((item) => {
                const p = products.find((prod) => prod.id === item.productId);
                if (!p) return null;
                return (
                  <li
                    key={`${item.productId}-${item.selectedSize}`}
                    className="flex justify-between gap-3 text-[#4A433B]"
                  >
                    <span className="truncate">
                      {p.name} × {item.quantity} ({item.selectedSize})
                    </span>
                    <span className="font-mono tabular-nums shrink-0">
                      {formatINR(getEffectivePrice(p) * item.quantity)}
                    </span>
                  </li>
                );
              })}
            </ul>
            <div className="pt-4 border-t border-[#E2D8C8] space-y-2 text-[13px]">
              <div className="flex justify-between text-[#4A433B]">
                <span>MRP Subtotal</span>
                <span className="font-mono tabular-nums">
                  {formatINR(cartSummary.mrpSubtotal)}
                </span>
              </div>
              {cartSummary.productDiscount > 0 && (
                <div className="flex justify-between text-[#2D6A4F]">
                  <span>Catalogue Savings</span>
                  <span className="font-mono tabular-nums">
                    −{formatINR(cartSummary.productDiscount)}
                  </span>
                </div>
              )}
              {cartSummary.couponDiscount > 0 && (
                <div className="flex justify-between text-[#2D6A4F]">
                  <span>Promo ({cartSummary.coupon?.code})</span>
                  <span className="font-mono tabular-nums">
                    −{formatINR(cartSummary.couponDiscount)}
                  </span>
                </div>
              )}
              <div className="flex justify-between text-[#4A433B]">
                <span>Boutique Pickup</span>
                <span>Complimentary</span>
              </div>
            </div>
            <div className="pt-3 border-t border-[#E2D8C8] flex justify-between items-baseline">
              <span className="font-medium text-[#191613]">Total Payable</span>
              <span className="font-mono text-[20px] font-medium tabular-nums text-[#191613]">
                {formatINR(cartSummary.finalTotal)}
              </span>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
