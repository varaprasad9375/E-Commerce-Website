import { Search, X } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useStore } from '../context/StoreContext.tsx';
import { formatINR, getEffectivePrice } from '../utils/format.ts';
import { MediaFrame } from './MediaFrame.tsx';

export function SearchOverlay() {
  const { isSearchOpen, setSearchOpen, products, navigate, recordRecentlyViewed } = useStore();
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (isSearchOpen) {
      const id = window.setTimeout(() => inputRef.current?.focus(), 60);
      return () => window.clearTimeout(id);
    }
    setQuery('');
  }, [isSearchOpen]);

  const matches = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return products.slice(0, 6);
    return products
      .filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.sku.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          p.material.toLowerCase().includes(q) ||
          p.purity.toLowerCase().includes(q)
      )
      .slice(0, 8);
  }, [products, query]);

  if (!isSearchOpen) return null;

  return (
    <div className="fixed inset-0 z-50 no-print flex flex-col">
      <div
        className="absolute inset-0 bg-[#191613]/45 backdrop-blur-[1px]"
        onClick={() => setSearchOpen(false)}
        aria-hidden="true"
      />
      <div className="relative z-10 bg-[#FAF8F4] border-b border-[#E2D8C8] animate-enter">
        <div className="max-w-[1000px] mx-auto px-5 md:px-10 py-6">
          <div className="flex items-center gap-3 border-b border-[#191613] pb-3">
            <Search className="w-5 h-5 text-[#6B6258]" strokeWidth={1.6} />
            <input
              ref={inputRef}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by piece, SKU, category, or material (Gold, Diamond, Platinum)..."
              className="flex-1 bg-transparent text-[16px] text-[#191613] placeholder:text-[#8A8075] focus:outline-none"
            />
            <button
              type="button"
              onClick={() => setSearchOpen(false)}
              aria-label="Close search"
              className="p-1.5 text-[#4A433B] hover:text-[#191613] cursor-pointer"
            >
              <X className="w-5 h-5" strokeWidth={1.6} />
            </button>
          </div>

          <div className="pt-5">
            <p className="text-xs text-[#6B6258] mb-4">
              {query.trim()
                ? `${matches.length} suggestion(s) for “${query.trim()}”`
                : 'Popular pieces'}
            </p>
            {matches.length === 0 ? (
              <p className="py-8 text-center text-[14px] text-[#6B6258]">
                No jewellery pieces matched your search. Try “Solitaire”, “22K”, or “Bracelets”.
              </p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-5 max-h-[60vh] overflow-y-auto pb-2">
                {matches.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => {
                      recordRecentlyViewed(p.id);
                      navigate('product', { productId: p.id });
                    }}
                    className="group flex items-center gap-3.5 text-left p-2 hover:bg-[#F1ECE2] transition-colors cursor-pointer"
                  >
                    <div className="w-16 shrink-0">
                      <MediaFrame src={p.images[0]} alt={p.name} aspectClass="aspect-square" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs text-[#6B6258] capitalize truncate">
                        {p.category} · {p.material}
                      </p>
                      <p className="font-serif text-[17px] leading-snug text-[#191613] truncate">
                        {p.name}
                      </p>
                      <p className="font-mono text-xs tabular-nums text-[#4A433B] mt-0.5">
                        {formatINR(getEffectivePrice(p))}
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
