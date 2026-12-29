import { SlidersHorizontal, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useStore } from '../context/StoreContext.tsx';
import type { CategorySlug, MaterialName } from '../types.ts';
import { getDiscountPercent, getEffectivePrice } from '../utils/format.ts';
import { ProductCard } from './ProductCard.tsx';

const MATERIALS: MaterialName[] = ['Gold', 'Silver', 'Diamond', 'Platinum'];
type SortOption = 'popular' | 'newest' | 'bestselling' | 'price-asc' | 'price-desc';

interface CatalogViewProps {
  mode: 'shop' | 'collections' | 'category';
}

export function CatalogView({ mode }: CatalogViewProps) {
  const { products, categories, activeCategory, navigate } = useStore();

  const [selectedMaterials, setSelectedMaterials] = useState<MaterialName[]>([]);
  const [minPrice, setMinPrice] = useState<string>('');
  const [maxPrice, setMaxPrice] = useState<string>('');
  const [inStockOnly, setInStockOnly] = useState(false);
  const [discountedOnly, setDiscountedOnly] = useState(false);
  const [sortBy, setSortBy] = useState<SortOption>('popular');
  const [filtersOpenMobile, setFiltersOpenMobile] = useState(false);

  const currentCategoryObj =
    activeCategory !== 'all'
      ? categories.find((c) => c.slug === activeCategory) || null
      : null;

  const toggleMaterial = (mat: MaterialName) => {
    setSelectedMaterials((prev) =>
      prev.includes(mat) ? prev.filter((m) => m !== mat) : [...prev, mat]
    );
  };

  const resetFilters = () => {
    setSelectedMaterials([]);
    setMinPrice('');
    setMaxPrice('');
    setInStockOnly(false);
    setDiscountedOnly(false);
    setSortBy('popular');
  };

  const filtered = useMemo(() => {
    const minVal = minPrice.trim() !== '' ? Number(minPrice) : 0;
    const maxVal = maxPrice.trim() !== '' ? Number(maxPrice) : Number.POSITIVE_INFINITY;

    const list = products.filter((p) => {
      if (activeCategory !== 'all' && p.category !== activeCategory) return false;
      if (selectedMaterials.length > 0 && !selectedMaterials.includes(p.material)) return false;
      const eff = getEffectivePrice(p);
      if (Number.isFinite(minVal) && eff < minVal) return false;
      if (Number.isFinite(maxVal) && eff > maxVal) return false;
      if (inStockOnly && p.stock <= 0) return false;
      if (discountedOnly && getDiscountPercent(p) <= 0) return false;
      return true;
    });

    return [...list].sort((a, b) => {
      switch (sortBy) {
        case 'price-asc':
          return getEffectivePrice(a) - getEffectivePrice(b);
        case 'price-desc':
          return getEffectivePrice(b) - getEffectivePrice(a);
        case 'newest':
          return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
        case 'bestselling':
          return Number(b.isBestSeller) - Number(a.isBestSeller) || b.popularityScore - a.popularityScore;
        case 'popular':
        default:
          return b.popularityScore - a.popularityScore;
      }
    });
  }, [activeCategory, discountedOnly, inStockOnly, maxPrice, minPrice, products, selectedMaterials, sortBy]);

  const hasActiveFilters =
    selectedMaterials.length > 0 ||
    minPrice !== '' ||
    maxPrice !== '' ||
    inStockOnly ||
    discountedOnly;

  const filterPanelContent = (
    <div className="space-y-7">
      {/* Category */}
      <div>
        <h3 className="text-[13px] font-semibold text-[#191613] mb-3">Category</h3>
        <div className="flex flex-col gap-1.5 text-[14px]">
          <button
            type="button"
            onClick={() => navigate('shop', { category: 'all' })}
            className={`text-left py-1 transition-colors cursor-pointer ${
              activeCategory === 'all'
                ? 'text-[#9A7434] font-medium'
                : 'text-[#4A433B] hover:text-[#191613]'
            }`}
          >
            All Jewellery ({products.length})
          </button>
          {categories.map((cat) => {
            const count = products.filter((p) => p.category === cat.slug).length;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => navigate('category', { category: cat.slug as CategorySlug })}
                className={`text-left py-1 transition-colors cursor-pointer ${
                  activeCategory === cat.slug
                    ? 'text-[#9A7434] font-medium'
                    : 'text-[#4A433B] hover:text-[#191613]'
                }`}
              >
                {cat.name} ({count})
              </button>
            );
          })}
        </div>
      </div>

      {/* Material */}
      <div className="pt-6 border-t border-[#E2D8C8]">
        <h3 className="text-[13px] font-semibold text-[#191613] mb-3">Material</h3>
        <div className="space-y-2">
          {MATERIALS.map((mat) => (
            <label
              key={mat}
              className="flex items-center gap-2.5 text-[14px] text-[#4A433B] cursor-pointer"
            >
              <input
                type="checkbox"
                checked={selectedMaterials.includes(mat)}
                onChange={() => toggleMaterial(mat)}
                className="w-4 h-4 accent-[#9A7434] cursor-pointer"
              />
              <span>{mat}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Price range */}
      <div className="pt-6 border-t border-[#E2D8C8]">
        <h3 className="text-[13px] font-semibold text-[#191613] mb-3">Price Range (INR)</h3>
        <div className="grid grid-cols-2 gap-2">
          <input
            type="number"
            min={0}
            value={minPrice}
            onChange={(e) => setMinPrice(e.target.value)}
            placeholder="Min ₹"
            aria-label="Minimum price in INR"
            className="w-full px-3 py-2 border border-[#E2D8C8] bg-[#FFFFFF] text-[13px] font-mono tabular-nums focus:outline-none focus:border-[#191613]"
          />
          <input
            type="number"
            min={0}
            value={maxPrice}
            onChange={(e) => setMaxPrice(e.target.value)}
            placeholder="Max ₹"
            aria-label="Maximum price in INR"
            className="w-full px-3 py-2 border border-[#E2D8C8] bg-[#FFFFFF] text-[13px] font-mono tabular-nums focus:outline-none focus:border-[#191613]"
          />
        </div>
      </div>

      {/* Availability & Offers */}
      <div className="pt-6 border-t border-[#E2D8C8] space-y-2.5">
        <h3 className="text-[13px] font-semibold text-[#191613] mb-2">Availability &amp; Offers</h3>
        <label className="flex items-center gap-2.5 text-[14px] text-[#4A433B] cursor-pointer">
          <input
            type="checkbox"
            checked={inStockOnly}
            onChange={(e) => setInStockOnly(e.target.checked)}
            className="w-4 h-4 accent-[#9A7434] cursor-pointer"
          />
          <span>In Stock Only</span>
        </label>
        <label className="flex items-center gap-2.5 text-[14px] text-[#4A433B] cursor-pointer">
          <input
            type="checkbox"
            checked={discountedOnly}
            onChange={(e) => setDiscountedOnly(e.target.checked)}
            className="w-4 h-4 accent-[#9A7434] cursor-pointer"
          />
          <span>Special Offers</span>
        </label>
      </div>

      {hasActiveFilters && (
        <button
          type="button"
          onClick={resetFilters}
          className="text-[13px] underline underline-offset-4 text-[#8E2A2A] cursor-pointer"
        >
          Clear all filters
        </button>
      )}
    </div>
  );

  return (
    <div className="max-w-[1320px] mx-auto px-5 md:px-10 py-12 md:py-16 animate-enter">
      {/* Header */}
      <div className="pb-8 border-b border-[#E2D8C8] flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <p className="text-xs text-[#6B6258] mb-2">
            {mode === 'collections' ? 'Curated Edit' : 'LUXORA Catalogue'}
            {currentCategoryObj ? ` · ${currentCategoryObj.name}` : ''}
          </p>
          <h1 className="font-serif text-[38px] md:text-[48px] leading-[1.08] text-[#191613]">
            {currentCategoryObj
              ? currentCategoryObj.name
              : mode === 'collections'
                ? 'Signature Collections'
                : 'All Fine Jewellery'}
          </h1>
          <p className="mt-3 text-[15px] text-[#4A433B] max-w-2xl">
            {currentCategoryObj
              ? currentCategoryObj.description
              : 'Filter ready-made pieces by category, precious metal, price range, and live boutique availability.'}
          </p>
        </div>

        {/* Sort & mobile filter toggle */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => setFiltersOpenMobile(true)}
            className="lg:hidden inline-flex items-center gap-2 px-4 py-2.5 border border-[#E2D8C8] bg-[#FFFFFF] text-[13px] text-[#191613] cursor-pointer"
          >
            <SlidersHorizontal className="w-4 h-4" />
            <span>Filters</span>
          </button>

          <label className="flex items-center gap-2 text-[13px] text-[#6B6258]">
            <span className="hidden sm:inline">Sort:</span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              className="px-3.5 py-2.5 border border-[#E2D8C8] bg-[#FFFFFF] text-[13px] text-[#191613] focus:outline-none focus:border-[#191613] cursor-pointer"
            >
              <option value="popular">Popularity</option>
              <option value="newest">Newest Arrivals</option>
              <option value="bestselling">Best Selling</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
            </select>
          </label>
        </div>
      </div>

      {/* Body grid */}
      <div className="pt-10 grid grid-cols-1 lg:grid-cols-12 gap-10">
        <aside className="hidden lg:block lg:col-span-3 pr-4 border-r border-[#E2D8C8]/70">
          {filterPanelContent}
        </aside>

        <div className="lg:col-span-9">
          <div className="flex items-center justify-between mb-6 text-[13px] text-[#6B6258]">
            <span className="font-mono tabular-nums">
              {filtered.length} {filtered.length === 1 ? 'piece' : 'pieces'} displayed
            </span>
          </div>

          {filtered.length === 0 ? (
            <div className="py-20 text-center border border-[#E2D8C8] bg-[#FFFFFF] px-6">
              <h2 className="font-serif text-[26px] text-[#191613]">
                No pieces match these filters
              </h2>
              <p className="mt-2 text-[14px] text-[#6B6258]">
                Adjust your price range or clear selected materials to view available jewellery.
              </p>
              <button
                type="button"
                onClick={resetFilters}
                className="mt-6 px-6 py-3 bg-[#191613] text-[#FAF8F4] text-[13px] hover:bg-[#9A7434] transition-colors cursor-pointer"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-x-7 gap-y-12">
              {filtered.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Mobile Filter Drawer */}
      {filtersOpenMobile && (
        <div className="fixed inset-0 z-50 lg:hidden flex justify-start">
          <div
            className="absolute inset-0 bg-[#191613]/40"
            onClick={() => setFiltersOpenMobile(false)}
          />
          <div className="relative z-10 w-full max-w-xs bg-[#FAF8F4] h-full overflow-y-auto p-6 border-r border-[#E2D8C8] animate-enter">
            <div className="flex items-center justify-between mb-6 pb-4 border-b border-[#E2D8C8]">
              <h2 className="font-serif text-[24px] text-[#191613]">Filters</h2>
              <button
                type="button"
                onClick={() => setFiltersOpenMobile(false)}
                aria-label="Close filters"
                className="p-1.5 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            {filterPanelContent}
            <button
              type="button"
              onClick={() => setFiltersOpenMobile(false)}
              className="mt-8 w-full py-3 bg-[#191613] text-[#FAF8F4] text-[13px] font-medium cursor-pointer"
            >
              Show {filtered.length} Results
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
