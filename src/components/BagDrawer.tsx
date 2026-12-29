import { Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { useStore } from '../context/StoreContext.tsx';
import { formatINR, getEffectivePrice } from '../utils/format.ts';
import { MediaFrame } from './MediaFrame.tsx';

export function BagDrawer() {
  const {
    isBagOpen,
    setBagOpen,
    cart,
    products,
    cartSummary,
    updateCartQty,
    removeFromCart,
    navigate,
  } = useStore();

  if (!isBagOpen) return null;

  return (
    <div className="fixed inset-0 z-50 no-print flex justify-end">
      <div
        className="absolute inset-0 bg-[#191613]/40 backdrop-blur-[1px]"
        onClick={() => setBagOpen(false)}
        aria-hidden="true"
      />

      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Shopping Bag"
        className="relative z-10 w-full max-w-md bg-[#FAF8F4] h-full flex flex-col border-l border-[#E2D8C8] animate-enter"
      >
        <div className="px-6 py-5 border-b border-[#E2D8C8] flex items-center justify-between">
          <div>
            <h2 className="font-serif text-[26px] leading-none text-[#191613]">Your Bag</h2>
            <p className="mt-1 text-xs text-[#6B6258] font-mono tabular-nums">
              {cart.reduce((s, i) => s + i.quantity, 0)} piece(s) selected for boutique pickup
            </p>
          </div>
          <button
            type="button"
            onClick={() => setBagOpen(false)}
            aria-label="Close shopping bag"
            className="p-2 text-[#4A433B] hover:text-[#191613] cursor-pointer"
          >
            <X className="w-5 h-5" strokeWidth={1.6} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5">
          {cart.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-16">
              <ShoppingBag className="w-9 h-9 text-[#9A7434]/60 mb-4" strokeWidth={1.2} />
              <p className="font-serif text-[22px] text-[#191613]">Your bag is empty</p>
              <p className="mt-2 text-[14px] text-[#6B6258] max-w-xs">
                Explore ready-made rings, necklaces, earrings, and bracelets reserved for boutique
                collection.
              </p>
              <button
                type="button"
                onClick={() => {
                  setBagOpen(false);
                  navigate('shop', { category: 'all' });
                }}
                className="mt-6 px-6 py-3 bg-[#191613] text-[#FAF8F4] text-[13px] font-medium hover:bg-[#9A7434] transition-colors cursor-pointer"
              >
                Explore Collection
              </button>
            </div>
          ) : (
            <ul className="divide-y divide-[#E2D8C8]">
              {cart.map((item) => {
                const product = products.find((p) => p.id === item.productId);
                if (!product) return null;
                const unitPrice = getEffectivePrice(product);
                return (
                  <li
                    key={`${item.productId}-${item.selectedSize}`}
                    className="py-5 first:pt-0 flex gap-4"
                  >
                    <button
                      type="button"
                      onClick={() => {
                        setBagOpen(false);
                        navigate('product', { productId: product.id });
                      }}
                      className="w-24 shrink-0 cursor-pointer"
                    >
                      <MediaFrame
                        src={product.images[0]}
                        alt={product.name}
                        aspectClass="aspect-[4/3]"
                      />
                    </button>
                    <div className="flex-1 min-w-0 flex flex-col">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="font-serif text-[18px] leading-snug text-[#191613] truncate">
                          {product.name}
                        </h3>
                        <button
                          type="button"
                          onClick={() => removeFromCart(item.productId, item.selectedSize)}
                          aria-label={`Remove ${product.name}`}
                          className="p-1 text-[#6B6258] hover:text-[#8E2A2A] cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" strokeWidth={1.5} />
                        </button>
                      </div>
                      <p className="text-xs text-[#6B6258] mt-0.5">
                        {product.material} · Size {item.selectedSize}
                      </p>
                      <div className="mt-auto pt-3 flex items-center justify-between gap-2">
                        <div className="inline-flex items-center border border-[#E2D8C8] bg-[#FFFFFF]">
                          <button
                            type="button"
                            onClick={() =>
                              updateCartQty(item.productId, item.selectedSize, item.quantity - 1)
                            }
                            aria-label="Decrease quantity"
                            className="w-8 h-8 flex items-center justify-center text-[#191613] hover:bg-[#F1ECE2] cursor-pointer"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="w-8 text-center font-mono text-xs tabular-nums">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              updateCartQty(item.productId, item.selectedSize, item.quantity + 1)
                            }
                            disabled={item.quantity >= product.stock}
                            aria-label="Increase quantity"
                            className="w-8 h-8 flex items-center justify-center text-[#191613] hover:bg-[#F1ECE2] disabled:opacity-40 cursor-pointer"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <span className="font-mono text-[13px] font-medium tabular-nums text-[#191613]">
                          {formatINR(unitPrice * item.quantity)}
                        </span>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {cart.length > 0 && (
          <div className="border-t border-[#E2D8C8] bg-[#F1ECE2]/55 px-6 py-5 space-y-3">
            <div className="flex justify-between text-[13px] text-[#4A433B]">
              <span>Subtotal</span>
              <span className="font-mono tabular-nums">{formatINR(cartSummary.mrpSubtotal)}</span>
            </div>
            {cartSummary.productDiscount > 0 && (
              <div className="flex justify-between text-[13px] text-[#2D6A4F]">
                <span>Catalogue Savings</span>
                <span className="font-mono tabular-nums">
                  −{formatINR(cartSummary.productDiscount)}
                </span>
              </div>
            )}
            {cartSummary.couponDiscount > 0 && cartSummary.coupon && (
              <div className="flex justify-between text-[13px] text-[#2D6A4F]">
                <span>Promo ({cartSummary.coupon.code})</span>
                <span className="font-mono tabular-nums">
                  −{formatINR(cartSummary.couponDiscount)}
                </span>
              </div>
            )}
            <div className="pt-3 border-t border-[#E2D8C8] flex justify-between items-baseline">
              <span className="text-[14px] font-medium text-[#191613]">Total (Incl. GST)</span>
              <span className="font-mono text-[17px] font-medium tabular-nums text-[#191613]">
                {formatINR(cartSummary.finalTotal)}
              </span>
            </div>
            <div className="pt-2 grid grid-cols-1 gap-2">
              <button
                type="button"
                onClick={() => {
                  setBagOpen(false);
                  navigate('checkout');
                }}
                className="w-full py-3.5 bg-[#191613] hover:bg-[#9A7434] text-[#FAF8F4] text-[13px] font-medium tracking-wide transition-colors cursor-pointer"
              >
                Proceed to Checkout
              </button>
              <button
                type="button"
                onClick={() => {
                  setBagOpen(false);
                  navigate('cart');
                }}
                className="w-full py-2.5 border border-[#E2D8C8] bg-[#FAF8F4] hover:border-[#191613] text-[#191613] text-[13px] transition-colors cursor-pointer"
              >
                View Full Bag &amp; Promo Codes
              </button>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}
