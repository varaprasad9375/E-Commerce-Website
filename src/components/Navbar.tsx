import { useState } from 'react';
import { useStore } from '../context/StoreContext.tsx';
import type { AppView } from '../types.ts';
import {
  CloseIcon,
  MenuIcon,
  SearchIcon,
  ShoppingCartIcon,
  UserAccountIcon,
  WishlistIcon,
} from './icons/LuxoraIcons.tsx';

const NAV_ITEMS: { label: string; view: AppView }[] = [
  { label: 'Home', view: 'home' },
  { label: 'Shop', view: 'shop' },
  { label: 'Collections', view: 'collections' },
  { label: 'About', view: 'about' },
  { label: 'Contact', view: 'contact' },
];

export function Navbar() {
  const {
    view,
    navigate,
    cartCount,
    wishlist,
    setBagOpen,
    setSearchOpen,
    customerUser,
  } = useStore();
  const [bannerOpen, setBannerOpen] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 no-print bg-[#FAF8F4]/95 backdrop-blur-md border-b border-[#E2D8C8]">
      {/* Slim optional announcement strip (<= 34px) */}
      {bannerOpen && (
        <div className="hidden sm:flex items-center justify-center relative bg-[#191613] text-[#FAF8F4] text-[12px] h-8 px-10">
          <p className="truncate tracking-wide">
            Insured boutique pickup across Mumbai, New Delhi, Bengaluru &amp; Hyderabad · Code{' '}
            <span className="font-mono text-[#E2C285]">LUXORA10</span> for 10% savings
          </p>
          <button
            type="button"
            onClick={() => setBannerOpen(false)}
            aria-label="Dismiss announcement"
            className="absolute right-3 p-1 text-[#FAF8F4]/70 hover:text-[#FAF8F4] cursor-pointer"
          >
            <CloseIcon size={14} strokeWidth={1.5} />
          </button>
        </div>
      )}

      {/* Three-Zone Top Bar Contract */}
      <div className="max-w-[1320px] mx-auto px-5 md:px-10 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single text element wordmark */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-label="Toggle navigation menu"
            className="md:hidden p-1.5 -ml-1.5 text-[#191613] hover:text-[#C6A15B] cursor-pointer"
          >
            {mobileMenuOpen ? <CloseIcon size={20} /> : <MenuIcon size={20} />}
          </button>
          <button
            type="button"
            onClick={() => navigate('home')}
            className="font-serif text-[26px] font-medium tracking-[0.18em] text-[#191613] whitespace-nowrap shrink-0 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C6A15B]"
          >
            LUXORA
          </button>
        </div>

        {/* Zone 2: 5 concise single-line nav links */}
        <nav
          aria-label="Primary"
          className="hidden md:flex items-center gap-8 text-[14px] font-normal text-[#4A433B]"
        >
          {NAV_ITEMS.map((item) => {
            const active =
              view === item.view ||
              (item.view === 'shop' && view === 'category');
            return (
              <button
                key={item.view}
                type="button"
                data-active={active ? 'true' : 'false'}
                onClick={() =>
                  navigate(item.view, item.view === 'shop' ? { category: 'all' } : undefined)
                }
                className={`nav-link whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  active ? 'text-[#191613]' : 'hover:text-[#191613]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Compact shopping utilities */}
        <div className="flex items-center gap-3 md:gap-4 shrink-0">
          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            aria-label="Search jewellery"
            className="p-2 text-[#191613] hover:text-[#C6A15B] transition-colors cursor-pointer"
          >
            <SearchIcon size={19} strokeWidth={1.35} />
          </button>

          <button
            type="button"
            onClick={() => navigate('wishlist')}
            aria-label={`Wishlist (${wishlist.length} items)`}
            className="relative p-2 text-[#191613] hover:text-[#C6A15B] transition-colors cursor-pointer flex items-center"
          >
            <WishlistIcon size={19} strokeWidth={1.35} />
            {wishlist.length > 0 && (
              <span className="ml-0.5 text-[11px] font-mono tabular-nums text-[#C6A15B]">
                {wishlist.length}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setBagOpen(true)}
            aria-label={`Shopping bag (${cartCount} items)`}
            className="flex items-center gap-1.5 py-2 px-2.5 text-[#191613] hover:text-[#C6A15B] transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <ShoppingCartIcon size={19} strokeWidth={1.35} />
            <span className="text-[12px] font-mono tabular-nums">{cartCount}</span>
          </button>

          <button
            type="button"
            onClick={() => navigate('account')}
            className="hidden sm:inline-flex items-center gap-1.5 py-2 px-4 text-[13px] font-medium bg-[#191613] text-[#FAF8F4] hover:bg-[#C6A15B] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <UserAccountIcon size={15} strokeWidth={1.4} />
            <span>{customerUser ? customerUser.fullName.split(' ')[0] : 'Account'}</span>
          </button>
        </div>
      </div>

      {/* Mobile slide-down nav */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-[#E2D8C8] bg-[#FAF8F4] px-5 py-4 flex flex-col gap-1">
          {NAV_ITEMS.map((item) => (
            <button
              key={item.view}
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                navigate(item.view, item.view === 'shop' ? { category: 'all' } : undefined);
              }}
              className={`py-2.5 text-left text-[15px] border-b border-[#E2D8C8]/60 last:border-0 cursor-pointer ${
                view === item.view ? 'text-[#9A7434]' : 'text-[#191613]'
              }`}
            >
              {item.label}
            </button>
          ))}
          <div className="pt-3 flex items-center gap-4">
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                navigate('account');
              }}
              className="py-2.5 px-4 text-[13px] font-medium bg-[#191613] text-[#FAF8F4] flex-1 text-center cursor-pointer"
            >
              {customerUser ? 'My Account' : 'Sign In / Register'}
            </button>
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                navigate('track-order');
              }}
              className="py-2.5 px-4 text-[13px] border border-[#E2D8C8] text-[#191613] flex-1 text-center cursor-pointer"
            >
              Track Order
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
