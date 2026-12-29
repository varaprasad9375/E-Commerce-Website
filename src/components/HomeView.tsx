import { ArrowRight } from 'lucide-react';
import { useState } from 'react';
import { useStore } from '../context/StoreContext.tsx';
import { ATELIER_IMAGE, HERO_IMAGE, TESTIMONIALS } from '../data/seed.ts';
import {
  DiamondIcon,
  LuxoraIcon,
  SecurityIcon,
  StorePickupIcon,
} from './icons/LuxoraIcons.tsx';
import { MediaFrame } from './MediaFrame.tsx';
import { ProductCard } from './ProductCard.tsx';

export function HomeView() {
  const { categories, products, navigate } = useStore();
  const [showcaseTab, setShowcaseTab] = useState<'featured' | 'arrivals' | 'bestsellers'>(
    'featured'
  );

  const showcaseProducts = products
    .filter((p) => {
      if (showcaseTab === 'arrivals') return p.isNewArrival;
      if (showcaseTab === 'bestsellers') return p.isBestSeller;
      return p.isFeatured;
    })
    .slice(0, 6);

  return (
    <div className="animate-enter">
      {/* 1. Editorial Campaign Hero */}
      <section className="relative w-full h-[78vh] min-h-[540px] max-h-[760px] bg-[#191613] overflow-hidden">
        <img
          src={HERO_IMAGE}
          alt="LUXORA 22K gold collar necklace and diamond solitaire ring arranged on ivory travertine"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover object-center"
        />
        <div
          className="absolute inset-0 bg-gradient-to-t from-[#191613]/85 via-[#191613]/38 to-[#191613]/15"
          aria-hidden="true"
        />
        <div className="relative z-10 h-full max-w-[1320px] mx-auto px-5 md:px-10 flex flex-col justify-end pb-14 md:pb-20">
          <p className="text-[13px] tracking-wide text-[#E2C285] mb-3">
            Fine Jewellery · Online Purchase &amp; Private Boutique Pickup
          </p>
          <h1 className="font-serif text-[clamp(2.5rem,5vw,4.25rem)] leading-[1.06] text-[#FAF8F4] max-w-2xl font-normal">
            Timeless gold &amp; diamond pieces, reserved for you in person.
          </h1>
          <p className="mt-4 text-[15px] md:text-[16px] leading-relaxed text-[#E6DDD0] max-w-xl">
            Browse ready-made BIS hallmarked creations, pay securely in INR via Razorpay, and
            inspect your piece under loupe at a LUXORA boutique.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={() => navigate('shop', { category: 'all' })}
              className="px-7 py-3.5 bg-[#FAF8F4] text-[#191613] hover:bg-[#E2C285] text-[13px] font-medium tracking-wide inline-flex items-center gap-2 transition-colors cursor-pointer"
            >
              <span>Shop Collection</span>
              <ArrowRight className="w-4 h-4" strokeWidth={1.6} />
            </button>
            <button
              type="button"
              onClick={() => navigate('collections')}
              className="px-6 py-3.5 border border-[#FAF8F4]/50 text-[#FAF8F4] hover:border-[#FAF8F4] text-[13px] tracking-wide transition-colors cursor-pointer"
            >
              View Categories
            </button>
          </div>
        </div>
      </section>

      {/* 2. Shop by Category (4 core categories) */}
      <section className="max-w-[1320px] mx-auto px-5 md:px-10 py-20 md:py-24">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
          <div>
            <p className="text-xs text-[#6B6258] mb-1.5">Shop by Category</p>
            <h2 className="font-serif text-[34px] md:text-[40px] leading-tight text-[#191613]">
              Four Signature Silhouettes
            </h2>
          </div>
          <button
            type="button"
            onClick={() => navigate('shop', { category: 'all' })}
            className="text-[13px] text-[#191613] underline underline-offset-4 hover:text-[#9A7434] self-start md:self-auto cursor-pointer"
          >
            Browse all {products.length} pieces
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {categories.map((cat) => {
            const count = products.filter((p) => p.category === cat.slug).length;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => navigate('category', { category: cat.slug })}
                className="group text-left flex flex-col cursor-pointer"
              >
                <MediaFrame
                  src={cat.image}
                  alt={cat.name}
                  aspectClass="aspect-[4/3]"
                />
                <div className="pt-4 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <LuxoraIcon
                      name={cat.slug}
                      size={18}
                      strokeWidth={1.35}
                      variant="gold"
                    />
                    <h3 className="font-serif text-[24px] text-[#191613] group-hover:text-[#C6A15B] transition-colors">
                      {cat.name}
                    </h3>
                  </div>
                  <span className="text-xs font-mono tabular-nums text-[#6B6258]">
                    {count} pieces
                  </span>
                </div>
                <p className="mt-1 text-[13px] text-[#6B6258]">{cat.tagline}</p>
              </button>
            );
          })}
        </div>
      </section>

      {/* 3. Curated Showcase (Featured / New Arrivals / Best Sellers tabs) */}
      <section className="border-t border-[#E2D8C8] bg-[#FFFFFF]">
        <div className="max-w-[1320px] mx-auto px-5 md:px-10 py-20 md:py-24">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
            <div>
              <p className="text-xs text-[#6B6258] mb-1.5">Curated Ready-Made</p>
              <h2 className="font-serif text-[34px] md:text-[40px] leading-tight text-[#191613]">
                Pieces Ready for Pickup
              </h2>
            </div>

            <div className="inline-flex items-center gap-1 p-1 bg-[#F1ECE2] self-start">
              {(
                [
                  { id: 'featured', label: 'Featured' },
                  { id: 'arrivals', label: 'New Arrivals' },
                  { id: 'bestsellers', label: 'Best Sellers' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setShowcaseTab(tab.id)}
                  className={`px-4 py-2 text-[13px] transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    showcaseTab === tab.id
                      ? 'bg-[#FFFFFF] text-[#191613] font-medium'
                      : 'text-[#6B6258] hover:text-[#191613]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-7 gap-y-12">
            {showcaseProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>

          <div className="mt-14 pt-8 border-t border-[#E2D8C8] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <p className="text-[14px] text-[#4A433B]">
              Complimentary hallmark inspection and sizing adjustment included with every boutique
              pickup.
            </p>
            <button
              type="button"
              onClick={() => navigate('shop', { category: 'all' })}
              className="px-6 py-3 border border-[#191613] text-[#191613] hover:bg-[#191613] hover:text-[#FAF8F4] text-[13px] font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Filter Full Catalogue
            </button>
          </div>
        </div>
      </section>

      {/* 4. Atelier Craftsmanship, Why Choose LUXORA & Attributable Testimonials */}
      <section className="max-w-[1320px] mx-auto px-5 md:px-10 py-20 md:py-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:items-stretch">
          <div className="lg:col-span-6">
            <MediaFrame
              src={ATELIER_IMAGE}
              alt="LUXORA boutique atelier counter with brass loupe, ring trays, and goldsmith sketches"
              aspectClass="aspect-[4/3] lg:aspect-auto lg:h-full"
            />
          </div>
          <div className="lg:col-span-6 flex flex-col justify-center">
            <p className="text-xs text-[#6B6258] mb-2">The LUXORA Standard</p>
            <h2 className="font-serif text-[34px] md:text-[42px] leading-tight text-[#191613]">
              Crafted with transparency, collected with confidence.
            </h2>
            <p className="mt-4 text-[15px] leading-relaxed text-[#4A433B]">
              Every LUXORA design lists its exact net weight, purity hallmark, and studio SKU
              upfront. Reserve your piece online through verified Razorpay checkout and collect it
              at your convenience from our Mumbai, New Delhi, Bengaluru, or Hyderabad salons.
            </p>

            <div className="mt-8 pt-8 border-t border-[#E2D8C8] space-y-6">
              <div className="flex items-start gap-4">
                <SecurityIcon variant="gold" size={22} strokeWidth={1.35} className="shrink-0 mt-0.5" />
                <div>
                  <h3 className="text-[15px] font-semibold text-[#191613]">
                    BIS HUID Hallmarked &amp; IGI Certified
                  </h3>
                  <p className="mt-1 text-[14px] text-[#6B6258]">
                    Every gold and diamond piece ships to the boutique with verifiable hallmark
                    documentation and server-verified digital receipt.
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-4">
                <StorePickupIcon variant="gold" size={22} strokeWidth={1.35} className="shrink-0 mt-0.5" />
                <div>
                  <h3 className="text-[15px] font-semibold text-[#191613]">
                    Scheduled Private Boutique Pickup
                  </h3>
                  <p className="mt-1 text-[14px] text-[#6B6258]">
                    Skip courier anxiety — choose a date and time window to inspect under daylight
                    loupe with complimentary ring or bangle fitting.
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-4">
                <DiamondIcon variant="gold" size={22} strokeWidth={1.35} className="shrink-0 mt-0.5" />
                <div>
                  <h3 className="text-[15px] font-semibold text-[#191613]">
                    Lifetime Care &amp; Re-Polishing
                  </h3>
                  <p className="mt-1 text-[14px] text-[#6B6258]">
                    Annual prong checks, ultrasonic cleaning, and satin re-finishing remain
                    complimentary across all four boutiques.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Testimonials row adjacent to the craft claims */}
        <div className="mt-20 pt-14 border-t border-[#E2D8C8] grid grid-cols-1 md:grid-cols-3 gap-10">
          {TESTIMONIALS.map((t) => (
            <figure key={t.name} className="flex flex-col">
              <blockquote className="font-serif text-[21px] leading-snug text-[#191613] flex-1">
                “{t.quote}”
              </blockquote>
              <figcaption className="mt-5 text-xs text-[#6B6258]">
                <span className="font-medium text-[#191613]">{t.name}</span>
                <span aria-hidden="true"> · </span>
                <span>{t.role}</span>
                <span aria-hidden="true"> · </span>
                <span>{t.city}</span>
              </figcaption>
            </figure>
          ))}
        </div>
      </section>
    </div>
  );
}
