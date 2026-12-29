import {
  ArrowLeft,
  Heart,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Star,
  Store,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { useStore } from '../context/StoreContext.tsx';
import {
  formatDate,
  formatINR,
  getDiscountPercent,
  getEffectivePrice,
} from '../utils/format.ts';
import { MediaFrame } from './MediaFrame.tsx';
import { ProductCard } from './ProductCard.tsx';

export function ProductDetailView() {
  const {
    activeProductId,
    products,
    reviews,
    recentlyViewed,
    wishlist,
    toggleWishlist,
    addToCart,
    addReview,
    navigate,
    recordRecentlyViewed,
    customerUser,
  } = useStore();

  const product = products.find((p) => p.id === activeProductId) || products[0];
  const [activeImgIdx, setActiveImgIdx] = useState(0);
  const [selectedSize, setSelectedSize] = useState(product.sizes[0] || 'Standard');
  const [qty, setQty] = useState(1);

  // Review form
  const [revName, setRevName] = useState(customerUser?.fullName || '');
  const [revRating, setRevRating] = useState(5);
  const [revTitle, setRevTitle] = useState('');
  const [revComment, setRevComment] = useState('');
  const [revSubmitted, setRevSubmitted] = useState(false);

  useEffect(() => {
    setActiveImgIdx(0);
    setSelectedSize(product.sizes[0] || 'Standard');
    setQty(1);
    setRevSubmitted(false);
    recordRecentlyViewed(product.id);
  }, [product.id, product.sizes, recordRecentlyViewed]);

  const productReviews = useMemo(
    () => reviews.filter((r) => r.productId === product.id),
    [product.id, reviews]
  );

  const avgRating = useMemo(() => {
    if (productReviews.length === 0) return 0;
    return (
      productReviews.reduce((acc, r) => acc + r.rating, 0) / productReviews.length
    );
  }, [productReviews]);

  const related = useMemo(
    () =>
      products
        .filter((p) => p.id !== product.id && (p.category === product.category || p.material === product.material))
        .slice(0, 3),
    [product, products]
  );

  const recentProducts = useMemo(
    () =>
      recentlyViewed
        .filter((id) => id !== product.id)
        .map((id) => products.find((p) => p.id === id))
        .filter((p): p is NonNullable<typeof p> => Boolean(p))
        .slice(0, 3),
    [product.id, products, recentlyViewed]
  );

  const isSaved = wishlist.includes(product.id);
  const effectivePrice = getEffectivePrice(product);
  const discountPct = getDiscountPercent(product);
  const outOfStock = product.stock <= 0;

  const handleReviewSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!revName.trim() || !revComment.trim()) return;
    addReview({
      productId: product.id,
      authorName: revName.trim(),
      rating: revRating,
      title: revTitle.trim() || 'Client impression',
      comment: revComment.trim(),
    });
    setRevTitle('');
    setRevComment('');
    setRevRating(5);
    setRevSubmitted(true);
  };

  return (
    <div className="max-w-[1320px] mx-auto px-5 md:px-10 py-10 md:py-14 animate-enter">
      {/* Breadcrumb */}
      <button
        type="button"
        onClick={() => navigate('category', { category: product.category })}
        className="inline-flex items-center gap-2 text-[13px] text-[#6B6258] hover:text-[#191613] mb-8 cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" strokeWidth={1.6} />
        <span className="capitalize">Back to {product.category}</span>
      </button>

      {/* Main Split: Gallery Left + Contiguous Sticky Purchase Module Right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
        <div className="lg:col-span-7 space-y-4">
          <MediaFrame
            src={product.images[activeImgIdx] || product.images[0]}
            alt={product.name}
            aspectClass="aspect-[4/3]"
            priority
          />
          {product.images.length > 1 && (
            <div className="grid grid-cols-4 gap-3">
              {product.images.map((img, idx) => (
                <button
                  key={`${img}-${idx}`}
                  type="button"
                  onClick={() => setActiveImgIdx(idx)}
                  aria-label={`View image ${idx + 1}`}
                  className={`border transition-colors cursor-pointer ${
                    activeImgIdx === idx ? 'border-[#191613]' : 'border-transparent opacity-75 hover:opacity-100'
                  }`}
                >
                  <MediaFrame src={img} alt={`${product.name} view ${idx + 1}`} aspectClass="aspect-[4/3]" />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="lg:col-span-5 lg:sticky lg:top-24">
          <div className="flex items-center gap-2 text-xs text-[#6B6258]">
            <span className="capitalize">{product.category}</span>
            <span aria-hidden="true">·</span>
            <span>{product.material}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono">{product.sku}</span>
          </div>

          <h1 className="mt-2 font-serif text-[34px] md:text-[42px] leading-[1.1] text-[#191613]">
            {product.name}
          </h1>

          {productReviews.length > 0 && (
            <div className="mt-3 flex items-center gap-2 text-xs text-[#4A433B]">
              <div className="flex items-center gap-0.5 text-[#9A7434]">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star
                    key={i}
                    className="w-3.5 h-3.5"
                    fill={i < Math.round(avgRating) ? 'currentColor' : 'none'}
                  />
                ))}
              </div>
              <span className="font-mono tabular-nums">{avgRating.toFixed(1)}</span>
              <span aria-hidden="true">·</span>
              <span>{productReviews.length} review(s)</span>
            </div>
          )}

          <div className="mt-5 flex items-baseline gap-3 font-mono tabular-nums">
            <span className="text-[24px] font-medium text-[#191613]">
              {formatINR(effectivePrice)}
            </span>
            {discountPct > 0 && (
              <>
                <span className="text-[15px] line-through text-[#6B6258]">
                  {formatINR(product.priceInr)}
                </span>
                <span className="text-xs text-[#9A7434]">Save {discountPct}%</span>
              </>
            )}
          </div>
          <p className="mt-1 text-xs text-[#6B6258]">Inclusive of GST · Zero pickup charges</p>

          <p className="mt-6 text-[15px] leading-relaxed text-[#4A433B]">
            {product.description}
          </p>

          {/* Specifications hairline table */}
          <dl className="mt-6 py-4 border-y border-[#E2D8C8] space-y-2.5 text-[13px]">
            <div className="flex justify-between gap-4">
              <dt className="text-[#6B6258]">Material &amp; Purity</dt>
              <dd className="text-[#191613] text-right">{product.purity}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-[#6B6258]">Net Weight</dt>
              <dd className="font-mono tabular-nums text-[#191613]">{product.weightGrams} g</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-[#6B6258]">Availability</dt>
              <dd className={outOfStock ? 'text-[#8E2A2A]' : 'text-[#2D6A4F]'}>
                {outOfStock ? 'Out of stock' : `${product.stock} ready for boutique pickup`}
              </dd>
            </div>
          </dl>

          {/* Size selector */}
          <div className="mt-6">
            <p className="text-xs text-[#6B6258] mb-2">Size</p>
            <div className="flex flex-wrap gap-2">
              {product.sizes.map((size) => (
                <button
                  key={size}
                  type="button"
                  onClick={() => setSelectedSize(size)}
                  className={`px-4 py-2 text-[13px] font-mono border transition-colors cursor-pointer ${
                    selectedSize === size
                      ? 'border-[#191613] bg-[#191613] text-[#FAF8F4]'
                      : 'border-[#E2D8C8] bg-[#FFFFFF] text-[#191613] hover:border-[#191613]'
                  }`}
                >
                  {size}
                </button>
              ))}
            </div>
          </div>

          {/* Quantity & Actions */}
          <div className="mt-6 flex items-stretch gap-3">
            <div className="inline-flex items-center border border-[#E2D8C8] bg-[#FFFFFF]">
              <button
                type="button"
                onClick={() => setQty((q) => Math.max(1, q - 1))}
                aria-label="Decrease quantity"
                className="w-11 h-12 flex items-center justify-center hover:bg-[#F1ECE2] cursor-pointer"
              >
                <Minus className="w-4 h-4" />
              </button>
              <span className="w-10 text-center font-mono text-sm tabular-nums">{qty}</span>
              <button
                type="button"
                disabled={outOfStock || qty >= product.stock}
                onClick={() => setQty((q) => Math.min(product.stock, q + 1))}
                aria-label="Increase quantity"
                className="w-11 h-12 flex items-center justify-center hover:bg-[#F1ECE2] disabled:opacity-40 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>

            <button
              type="button"
              disabled={outOfStock}
              onClick={() => addToCart(product.id, selectedSize, qty, true)}
              className="flex-1 h-12 bg-[#191613] hover:bg-[#9A7434] disabled:bg-[#E2D8C8] disabled:text-[#6B6258] text-[#FAF8F4] text-[13px] font-medium tracking-wide flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <ShoppingBag className="w-4 h-4" strokeWidth={1.6} />
              <span>{outOfStock ? 'Out of Stock' : 'Add to Bag'}</span>
            </button>

            <button
              type="button"
              onClick={() => toggleWishlist(product.id)}
              aria-label={isSaved ? 'Remove from wishlist' : 'Add to wishlist'}
              className={`w-12 h-12 border border-[#E2D8C8] bg-[#FFFFFF] flex items-center justify-center hover:border-[#191613] transition-colors cursor-pointer ${
                isSaved ? 'text-[#9A7434]' : 'text-[#191613]'
              }`}
            >
              <Heart className="w-4 h-4" fill={isSaved ? 'currentColor' : 'none'} />
            </button>
          </div>

          <button
            type="button"
            disabled={outOfStock}
            onClick={() => {
              if (addToCart(product.id, selectedSize, qty, false)) {
                navigate('checkout');
              }
            }}
            className="mt-3 w-full h-12 border border-[#191613] text-[#191613] hover:bg-[#F1ECE2] disabled:opacity-40 text-[13px] font-medium tracking-wide transition-colors cursor-pointer"
          >
            Buy Now — Reserve for Store Pickup
          </button>

          {/* Store pickup & craft notes */}
          <div className="mt-8 space-y-4 text-[13px] text-[#4A433B]">
            <div className="flex items-start gap-3">
              <Store className="w-4 h-4 text-[#9A7434] shrink-0 mt-0.5" strokeWidth={1.6} />
              <p>
                <strong>Boutique Pickup:</strong> Available for scheduled collection in Mumbai,
                New Delhi, Bengaluru, and Hyderabad with photo ID verification.
              </p>
            </div>
            <div className="flex items-start gap-3">
              <ShieldCheck className="w-4 h-4 text-[#9A7434] shrink-0 mt-0.5" strokeWidth={1.6} />
              <p>
                <strong>Craft &amp; Care:</strong> {product.craftNotes} {product.careInstructions}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Reviews Section */}
      <section className="mt-20 pt-14 border-t border-[#E2D8C8] grid grid-cols-1 lg:grid-cols-12 gap-12">
        <div className="lg:col-span-5">
          <p className="text-xs text-[#6B6258] mb-1.5">Client Reflections</p>
          <h2 className="font-serif text-[32px] text-[#191613]">Reviews &amp; Ratings</h2>
          <p className="mt-2 text-[14px] text-[#6B6258]">
            Share your impression after viewing or collecting this piece.
          </p>

          <form onSubmit={handleReviewSubmit} className="mt-6 space-y-4">
            <div>
              <label className="block text-xs text-[#6B6258] mb-1.5">Your Name</label>
              <input
                type="text"
                required
                value={revName}
                onChange={(e) => setRevName(e.target.value)}
                className="w-full px-3.5 py-2.5 border border-[#E2D8C8] bg-[#FFFFFF] text-[14px] focus:outline-none focus:border-[#191613]"
              />
            </div>
            <div>
              <label className="block text-xs text-[#6B6258] mb-1.5">Rating</label>
              <div className="flex items-center gap-1.5">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setRevRating(star)}
                    aria-label={`Rate ${star} stars`}
                    className="p-1 text-[#9A7434] cursor-pointer"
                  >
                    <Star className="w-5 h-5" fill={star <= revRating ? 'currentColor' : 'none'} />
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="block text-xs text-[#6B6258] mb-1.5">Headline</label>
              <input
                type="text"
                value={revTitle}
                onChange={(e) => setRevTitle(e.target.value)}
                placeholder="Concise summary"
                className="w-full px-3.5 py-2.5 border border-[#E2D8C8] bg-[#FFFFFF] text-[14px] focus:outline-none focus:border-[#191613]"
              />
            </div>
            <div>
              <label className="block text-xs text-[#6B6258] mb-1.5">Review</label>
              <textarea
                rows={3}
                required
                value={revComment}
                onChange={(e) => setRevComment(e.target.value)}
                placeholder="Share details on finish, comfort, or boutique pickup..."
                className="w-full px-3.5 py-2.5 border border-[#E2D8C8] bg-[#FFFFFF] text-[14px] focus:outline-none focus:border-[#191613]"
              />
            </div>
            <button
              type="submit"
              className="px-6 py-2.5 bg-[#191613] hover:bg-[#9A7434] text-[#FAF8F4] text-[13px] font-medium transition-colors cursor-pointer"
            >
              Submit Review
            </button>
            {revSubmitted && (
              <p className="text-[13px] text-[#2D6A4F]">Your review has been published.</p>
            )}
          </form>
        </div>

        <div className="lg:col-span-7 divide-y divide-[#E2D8C8]">
          {productReviews.length === 0 ? (
            <p className="text-[14px] text-[#6B6258] py-8">
              No reviews yet for this piece. Be the first to share your thoughts.
            </p>
          ) : (
            productReviews.map((rev) => (
              <article key={rev.id} className="py-6 first:pt-0">
                <div className="flex items-center justify-between gap-4">
                  <div className="flex items-center gap-0.5 text-[#9A7434]">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        className="w-3.5 h-3.5"
                        fill={i < rev.rating ? 'currentColor' : 'none'}
                      />
                    ))}
                  </div>
                  <span className="text-xs text-[#6B6258]">{formatDate(rev.createdAt)}</span>
                </div>
                <h3 className="mt-2 font-serif text-[21px] text-[#191613]">{rev.title}</h3>
                <p className="mt-1.5 text-[14px] leading-relaxed text-[#4A433B]">{rev.comment}</p>
                <p className="mt-3 text-xs text-[#6B6258]">
                  {rev.authorName}
                  {rev.verifiedPurchase && ' · Verified Boutique Pickup'}
                </p>
              </article>
            ))
          )}
        </div>
      </section>

      {/* Related Products */}
      {related.length > 0 && (
        <section className="mt-20 pt-14 border-t border-[#E2D8C8]">
          <h2 className="font-serif text-[32px] text-[#191613] mb-8">Related Pieces</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
            {related.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}

      {/* Recently Viewed */}
      {recentProducts.length > 0 && (
        <section className="mt-20 pt-14 border-t border-[#E2D8C8]">
          <h2 className="font-serif text-[32px] text-[#191613] mb-8">Recently Viewed</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
            {recentProducts.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
