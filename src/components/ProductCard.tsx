import { Eye, Heart, ShoppingBag } from 'lucide-react';
import { useStore } from '../context/StoreContext.tsx';
import type { Product } from '../types.ts';
import { formatINR, getDiscountPercent, getEffectivePrice } from '../utils/format.ts';
import { MediaFrame } from './MediaFrame.tsx';

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const {
    navigate,
    wishlist,
    toggleWishlist,
    setQuickViewProductId,
    addToCart,
    recordRecentlyViewed,
  } = useStore();

  const isSaved = wishlist.includes(product.id);
  const effectivePrice = getEffectivePrice(product);
  const discountPct = getDiscountPercent(product);
  const outOfStock = product.stock <= 0;

  const openProduct = () => {
    recordRecentlyViewed(product.id);
    navigate('product', { productId: product.id });
  };

  return (
    <article className="group flex flex-col h-full">
      <div className="relative overflow-hidden bg-[#F1ECE2]">
        <button
          type="button"
          onClick={openProduct}
          className="block w-full text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#9A7434] focus-visible:ring-inset cursor-pointer"
          aria-label={`View ${product.name}`}
        >
          <MediaFrame
            src={product.images[0]}
            alt={product.name}
            aspectClass="aspect-[4/3]"
          />
        </button>

        {/* Quiet hover action bar (functional affordances only) */}
        <div className="absolute top-3 right-3 flex flex-col gap-2">
          <button
            type="button"
            onClick={() => toggleWishlist(product.id)}
            aria-label={isSaved ? 'Remove from wishlist' : 'Save to wishlist'}
            className={`w-9 h-9 flex items-center justify-center bg-[#FAF8F4]/92 backdrop-blur-sm text-[#191613] hover:text-[#9A7434] transition-colors cursor-pointer ${
              isSaved ? 'text-[#9A7434]' : ''
            }`}
          >
            <Heart
              className="w-4 h-4"
              strokeWidth={1.6}
              fill={isSaved ? 'currentColor' : 'none'}
            />
          </button>
          <button
            type="button"
            onClick={() => setQuickViewProductId(product.id)}
            aria-label={`Quick view ${product.name}`}
            className="w-9 h-9 flex items-center justify-center bg-[#FAF8F4]/92 backdrop-blur-sm text-[#191613] hover:text-[#9A7434] transition-opacity duration-200 md:opacity-0 md:group-hover:opacity-100 focus:opacity-100 cursor-pointer"
          >
            <Eye className="w-4 h-4" strokeWidth={1.6} />
          </button>
        </div>

        {/* Single quiet bottom quick-add strip */}
        <div className="absolute inset-x-0 bottom-0 p-3 md:opacity-0 md:translate-y-1 md:group-hover:opacity-100 md:group-hover:translate-y-0 transition-all duration-200">
          <button
            type="button"
            disabled={outOfStock}
            onClick={() => addToCart(product.id, product.sizes[0] || 'Standard', 1, true)}
            className={`w-full py-2.5 px-4 text-xs font-medium tracking-wide flex items-center justify-center gap-2 transition-colors cursor-pointer ${
              outOfStock
                ? 'bg-[#E2D8C8]/95 text-[#6B6258] cursor-not-allowed'
                : 'bg-[#191613]/95 text-[#FAF8F4] hover:bg-[#9A7434]'
            }`}
          >
            <ShoppingBag className="w-3.5 h-3.5" strokeWidth={1.6} />
            <span className="whitespace-nowrap">
              {outOfStock ? 'Out of Stock' : 'Add to Bag'}
            </span>
          </button>
        </div>
      </div>

      {/* Zero-pill clean unboxed metadata */}
      <div className="pt-4 flex flex-col flex-1">
        <div className="flex items-center gap-2 text-xs text-[#6B6258] truncate">
          <span className="capitalize">{product.category}</span>
          <span aria-hidden="true">·</span>
          <span>{product.material}</span>
          {outOfStock && (
            <>
              <span aria-hidden="true">·</span>
              <span className="text-[#8E2A2A]">Sold out</span>
            </>
          )}
          {!outOfStock && discountPct > 0 && (
            <>
              <span aria-hidden="true">·</span>
              <span className="text-[#9A7434]">{discountPct}% off</span>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={openProduct}
          className="mt-1.5 text-left font-serif text-[21px] leading-snug text-[#191613] hover:text-[#9A7434] transition-colors cursor-pointer"
        >
          {product.name}
        </button>

        <div className="mt-auto pt-2.5 flex items-baseline gap-2.5 font-mono text-[13px] tabular-nums">
          <span className="font-medium text-[#191613]">{formatINR(effectivePrice)}</span>
          {discountPct > 0 && (
            <span className="text-[#6B6258] line-through text-xs">
              {formatINR(product.priceInr)}
            </span>
          )}
        </div>
      </div>
    </article>
  );
}
