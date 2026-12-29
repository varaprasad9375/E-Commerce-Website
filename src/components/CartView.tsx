import { Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { useState } from 'react';
import { useStore } from '../context/StoreContext.tsx';
import { formatINR, getEffectivePrice } from '../utils/format.ts';
import { MediaFrame } from './MediaFrame.tsx';

export function CartView() {
  const {
    cart,
    products,
    cartSummary,
    coupons,
    updateCartQty,
    removeFromCart,
    applyCoupon,
    removeCoupon,
    navigate,
  } = useStore();

  const [couponInput, setCouponInput] = useState('');
  const [couponMsg, setCouponMsg] = useState<{ ok: boolean; message: string } | null>(null);

  const handleApplyCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    const res = applyCoupon(couponInput);
    setCouponMsg(res);
    if (res.ok) setCouponInput('');
  };

  if (cart.length === 0) {
    return (
      <div className="max-w-[900px] mx-auto px-5 py-24 text-center animate-enter">
        <ShoppingBag className="w-10 h-10 text-[#9A7434]/60 mx-auto mb-4" strokeWidth={1.2} />
        <h1 className="font-serif text-[38px] text-[#191613]">Your Shopping Bag is Empty</h1>
        <p className="mt-3 text-[15px] text-[#6B6258]">
          Select ready-made jewellery pieces to reserve for private boutique pickup.
        </p>
        <button
          type="button"
          onClick={() => navigate('shop', { category: 'all' })}
          className="mt-8 px-8 py-3.5 bg-[#191613] hover:bg-[#9A7434] text-[#FAF8F4] text-[13px] font-medium transition-colors cursor-pointer"
        >
          Continue Shopping
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-[1320px] mx-auto px-5 md:px-10 py-12 md:py-16 animate-enter">
      <div className="pb-6 border-b border-[#E2D8C8] flex items-end justify-between gap-4">
        <div>
          <p className="text-xs text-[#6B6258] mb-1">Online Reservation</p>
          <h1 className="font-serif text-[38px] md:text-[46px] leading-tight text-[#191613]">
            Shopping Bag
          </h1>
        </div>
        <button
          type="button"
          onClick={() => navigate('shop', { category: 'all' })}
          className="text-[13px] underline underline-offset-4 text-[#4A433B] hover:text-[#191613] cursor-pointer"
        >
          Continue Shopping
        </button>
      </div>

      <div className="pt-10 grid grid-cols-1 lg:grid-cols-12 gap-12">
        <div className="lg:col-span-8 divide-y divide-[#E2D8C8]">
          {cart.map((item) => {
            const product = products.find((p) => p.id === item.productId);
            if (!product) return null;
            const unit = getEffectivePrice(product);
            return (
              <div
                key={`${item.productId}-${item.selectedSize}`}
                className="py-6 first:pt-0 flex flex-col sm:flex-row gap-5"
              >
                <button
                  type="button"
                  onClick={() => navigate('product', { productId: product.id })}
                  className="w-full sm:w-36 shrink-0 cursor-pointer"
                >
                  <MediaFrame src={product.images[0]} alt={product.name} aspectClass="aspect-[4/3]" />
                </button>
                <div className="flex-1 flex flex-col">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-xs text-[#6B6258]">
                        {product.material} · SKU {product.sku}
                      </p>
                      <h2 className="font-serif text-[23px] text-[#191613]">{product.name}</h2>
                      <p className="text-xs text-[#6B6258] mt-0.5">
                        Size {item.selectedSize} · {product.weightGrams} g · {product.stock} in stock
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeFromCart(item.productId, item.selectedSize)}
                      aria-label={`Remove ${product.name}`}
                      className="p-2 text-[#6B6258] hover:text-[#8E2A2A] cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="mt-auto pt-4 flex items-center justify-between">
                    <div className="inline-flex items-center border border-[#E2D8C8] bg-[#FFFFFF]">
                      <button
                        type="button"
                        onClick={() =>
                          updateCartQty(item.productId, item.selectedSize, item.quantity - 1)
                        }
                        aria-label="Decrease quantity"
                        className="w-9 h-9 flex items-center justify-center hover:bg-[#F1ECE2] cursor-pointer"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="w-10 text-center font-mono text-xs tabular-nums">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        disabled={item.quantity >= product.stock}
                        onClick={() =>
                          updateCartQty(item.productId, item.selectedSize, item.quantity + 1)
                        }
                        aria-label="Increase quantity"
                        className="w-9 h-9 flex items-center justify-center hover:bg-[#F1ECE2] disabled:opacity-40 cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div className="text-right font-mono tabular-nums">
                      <p className="text-[15px] font-medium text-[#191613]">
                        {formatINR(unit * item.quantity)}
                      </p>
                      {product.priceInr > unit && (
                        <p className="text-xs line-through text-[#6B6258]">
                          {formatINR(product.priceInr * item.quantity)}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Summary column */}
        <aside className="lg:col-span-4">
          <div className="border border-[#E2D8C8] bg-[#FFFFFF] p-6 space-y-5">
            <h2 className="font-serif text-[26px] text-[#191613]">Order Summary</h2>

            {/* Coupon form */}
            <form onSubmit={handleApplyCoupon} className="space-y-2">
              <label className="block text-xs text-[#6B6258]">Promotional Code</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={couponInput}
                  onChange={(e) => setCouponInput(e.target.value)}
                  placeholder="e.g. LUXORA10"
                  className="flex-1 px-3 py-2 border border-[#E2D8C8] bg-[#FAF8F4] text-[13px] font-mono uppercase focus:outline-none focus:border-[#191613]"
                />
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#191613] text-[#FAF8F4] text-[13px] hover:bg-[#9A7434] transition-colors cursor-pointer"
                >
                  Apply
                </button>
              </div>
              {couponMsg && (
                <p className={`text-xs ${couponMsg.ok ? 'text-[#2D6A4F]' : 'text-[#8E2A2A]'}`}>
                  {couponMsg.message}
                </p>
              )}
              {cartSummary.coupon && (
                <div className="flex items-center justify-between text-xs text-[#2D6A4F] pt-1">
                  <span>Applied: {cartSummary.coupon.code}</span>
                  <button
                    type="button"
                    onClick={removeCoupon}
                    className="inline-flex items-center gap-1 underline cursor-pointer"
                  >
                    <X className="w-3 h-3" />
                    Remove
                  </button>
                </div>
              )}
              <div className="pt-2 text-xs text-[#6B6258] space-y-1">
                {coupons.map((c) => (
                  <p key={c.code}>
                    <span className="font-mono text-[#191613]">{c.code}</span> · {c.label}
                  </p>
                ))}
              </div>
            </form>

            <div className="pt-4 border-t border-[#E2D8C8] space-y-2.5 text-[14px]">
              <div className="flex justify-between text-[#4A433B]">
                <span>Subtotal (MRP)</span>
                <span className="font-mono tabular-nums">
                  {formatINR(cartSummary.mrpSubtotal)}
                </span>
              </div>
              {cartSummary.productDiscount > 0 && (
                <div className="flex justify-between text-[#2D6A4F]">
                  <span>Catalogue Discount</span>
                  <span className="font-mono tabular-nums">
                    −{formatINR(cartSummary.productDiscount)}
                  </span>
                </div>
              )}
              {cartSummary.couponDiscount > 0 && (
                <div className="flex justify-between text-[#2D6A4F]">
                  <span>Promo Discount</span>
                  <span className="font-mono tabular-nums">
                    −{formatINR(cartSummary.couponDiscount)}
                  </span>
                </div>
              )}
              <div className="flex justify-between text-[#4A433B]">
                <span>Boutique Pickup</span>
                <span>Complimentary</span>
              </div>
              <div className="pt-3 border-t border-[#E2D8C8] flex justify-between items-baseline">
                <span className="font-medium text-[#191613]">Payable Total</span>
                <span className="font-mono text-[20px] font-medium tabular-nums text-[#191613]">
                  {formatINR(cartSummary.finalTotal)}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => navigate('checkout')}
              className="w-full py-3.5 bg-[#191613] hover:bg-[#9A7434] text-[#FAF8F4] text-[13px] font-medium tracking-wide transition-colors cursor-pointer"
            >
              Proceed to Checkout
            </button>
          </div>
        </aside>
      </div>
    </div>
  );
}
