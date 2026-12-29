import { Heart } from 'lucide-react';
import { useStore } from '../context/StoreContext.tsx';
import { ProductCard } from './ProductCard.tsx';

export function WishlistView() {
  const { wishlist, products, navigate } = useStore();
  const savedProducts = wishlist
    .map((id) => products.find((p) => p.id === id))
    .filter((p): p is NonNullable<typeof p> => Boolean(p));

  return (
    <div className="max-w-[1320px] mx-auto px-5 md:px-10 py-12 md:py-16 animate-enter">
      <div className="pb-6 border-b border-[#E2D8C8]">
        <p className="text-xs text-[#6B6258] mb-1">Saved Pieces</p>
        <h1 className="font-serif text-[38px] md:text-[46px] leading-tight text-[#191613]">
          Wishlist
        </h1>
      </div>

      {savedProducts.length === 0 ? (
        <div className="py-24 text-center">
          <Heart className="w-9 h-9 text-[#9A7434]/60 mx-auto mb-4" strokeWidth={1.2} />
          <h2 className="font-serif text-[28px] text-[#191613]">Nothing saved yet</h2>
          <p className="mt-2 text-[14px] text-[#6B6258]">
            Tap the heart icon on any piece to keep a private shortlist for your boutique visit.
          </p>
          <button
            type="button"
            onClick={() => navigate('shop', { category: 'all' })}
            className="mt-6 px-7 py-3 bg-[#191613] hover:bg-[#9A7434] text-[#FAF8F4] text-[13px] font-medium transition-colors cursor-pointer"
          >
            Browse Jewellery
          </button>
        </div>
      ) : (
        <div className="pt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-7 gap-y-12">
          {savedProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}
