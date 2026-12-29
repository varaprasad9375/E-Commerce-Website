import { Heart, ShoppingBag, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useStore } from '../context/StoreContext.tsx';
import { formatINR, getDiscountPercent, getEffectivePrice } from '../utils/format.ts';
import { MediaFrame } from './MediaFrame.tsx';

export function QuickViewModal() {
  const {
    quickViewProductId,
    setQuickViewProductId,
    products,
    wishlist,
    toggleWishlist,
    addToCart,
    navigate,
    recordRecentlyViewed,
  } = useStore();

  const product = products.find((p) => p.id === quickViewProductId) || null;
  const [selectedSize, setSelectedSize] = useState('Standard');

  useEffect(() => {
    if (product) {
      setSelectedSize(product.sizes[0] || 'Standard');
    }
  }, [product]);

  if (!product) return null;

  const isSaved = wishlist.includes(product.id);
  const effectivePrice = getEffectivePrice(product);
  const discountPct = getDiscountPercent(product);
  const outOfStock = product.stock <= 0;

  return (
    <div className="fixed inset-0 z-50 no-print flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-[#191613]/50 backdrop-blur-[1px]"
        onClick={() => setQuickViewProductId(null)}
        aria-hidden="true"
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-label={product.name}
        className="relative z-10 w-full max-w-3xl bg-[#FAF8F4] border border-[#E2D8C8] grid grid-cols-1 md:grid-cols-2 animate-enter max-h-[90vh] overflow-y-auto"
      >
        <button
          type="button"
          onClick={() => setQuickViewProductId(null)}
          aria-label="Close quick view"
          className="absolute top-3 right-3 z-20 p-2 bg-[#FAF8F4]/90 text-[#191613] hover:text-[#9A7434] cursor-pointer"
        >
          <X className="w-4 h-4" strokeWidth={1.6} />
        </button>

        <MediaFrame
          src={product.images[0]}
          alt={product.name}
          aspectClass="aspect-[4/3] md:aspect-auto md:h-full"
        />

        <div className="p-6 md:p-8 flex flex-col">
          <p className="text-xs text-[#6B6258] capitalize">
            {product.category} · {product.material} · SKU {product.sku}
          </p>
          <h2 className="mt-2 font-serif text-[28px] leading-tight text-[#191613]">
            {product.name}
          </h2>
          <div className="mt-3 flex items-baseline gap-3 font-mono tabular-nums">
            <span className="text-[18px] font-medium text-[#191613]">
              {formatINR(effectivePrice)}
            </span>
            {discountPct > 0 && (
              <>
                <span className="text-sm line-through text-[#6B6258]">
                  {formatINR(product.priceInr)}
                </span>
                <span className="text-xs text-[#9A7434]">{discountPct}% off</span>
              </>
            )}
          </div>
          <p className="mt-4 text-[14px] leading-relaxed text-[#4A433B]">
            {product.description}
          </p>
          <div className="mt-4 pt-4 border-t border-[#E2D8C8] text-[13px] text-[#4A433B] space-y-1">
            <p>Purity: {product.purity}</p>
            <p>
              Weight: <span className="font-mono tabular-nums">{product.weightGrams} g</span> ·{' '}
              {outOfStock ? (
                <span className="text-[#8E2A2A]">Out of stock</span>
              ) : (
                <span className="text-[#2D6A4F]">{product.stock} ready for pickup</span>
              )}
            </p>
          </div>

          {product.sizes.length > 1 && (
            <div className="mt-5">
              <p className="text-xs text-[#6B6258] mb-2">Select Size</p>
              <div className="flex flex-wrap gap-2">
                {product.sizes.map((size) => (
                  <button
                    key={size}
                    type="button"
                    onClick={() => setSelectedSize(size)}
                    className={`px-3 py-1.5 text-xs font-mono border transition-colors cursor-pointer ${
                      selectedSize === size
                        ? 'border-[#191613] bg-[#191613] text-[#FAF8F4]'
                        : 'border-[#E2D8C8] text-[#191613] hover:border-[#191613]'
                    }`}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="mt-6 pt-4 flex gap-2">
            <button
              type="button"
              disabled={outOfStock}
              onClick={() => {
                if (addToCart(product.id, selectedSize, 1, true)) {
                  setQuickViewProductId(null);
                }
              }}
              className="flex-1 py-3 px-4 bg-[#191613] hover:bg-[#9A7434] disabled:bg-[#E2D8C8] disabled:text-[#6B6258] text-[#FAF8F4] text-[13px] font-medium flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <ShoppingBag className="w-4 h-4" strokeWidth={1.6} />
              <span>{outOfStock ? 'Out of Stock' : 'Add to Bag'}</span>
            </button>
            <button
              type="button"
              onClick={() => toggleWishlist(product.id)}
              aria-label="Toggle wishlist"
              className={`w-12 border border-[#E2D8C8] flex items-center justify-center hover:border-[#191613] transition-colors cursor-pointer ${
                isSaved ? 'text-[#9A7434]' : 'text-[#191613]'
              }`}
            >
              <Heart className="w-4 h-4" fill={isSaved ? 'currentColor' : 'none'} />
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              recordRecentlyViewed(product.id);
              navigate('product', { productId: product.id });
            }}
            className="mt-3 text-[13px] underline underline-offset-4 text-[#4A433B] hover:text-[#191613] self-start cursor-pointer"
          >
            View Full Specifications
          </button>
        </div>
      </div>
    </div>
  );
}
