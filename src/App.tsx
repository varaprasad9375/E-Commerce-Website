import { AccountView } from './components/AccountView.tsx';
import { AdminView } from './components/AdminView.tsx';
import { BagDrawer } from './components/BagDrawer.tsx';
import { AboutView, ContactView } from './components/BrandViews.tsx';
import { CartView } from './components/CartView.tsx';
import { CatalogView } from './components/CatalogView.tsx';
import { CheckoutView } from './components/CheckoutView.tsx';
import { Footer } from './components/Footer.tsx';
import { HomeView } from './components/HomeView.tsx';
import { IconSystemView } from './components/IconSystemView.tsx';
import { WhatsAppIcon } from './components/icons/LuxoraIcons.tsx';
import { Navbar } from './components/Navbar.tsx';
import { OrderConfirmationView, TrackOrderView } from './components/OrderViews.tsx';
import { ProductDetailView } from './components/ProductDetailView.tsx';
import { QuickViewModal } from './components/QuickViewModal.tsx';
import { SearchOverlay } from './components/SearchOverlay.tsx';
import { ToastStack } from './components/ToastStack.tsx';
import { WishlistView } from './components/WishlistView.tsx';
import { StoreProvider, useStore } from './context/StoreContext.tsx';

function LuxoraShell() {
  const { view } = useStore();
  const isAdmin = view === 'admin';

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF8F4] text-[#191613]">
      <Navbar />

      <main className="flex-1">
        {view === 'home' && <HomeView />}
        {view === 'shop' && <CatalogView mode="shop" />}
        {view === 'collections' && <CatalogView mode="collections" />}
        {view === 'category' && <CatalogView mode="category" />}
        {view === 'product' && <ProductDetailView />}
        {view === 'cart' && <CartView />}
        {view === 'wishlist' && <WishlistView />}
        {view === 'checkout' && <CheckoutView />}
        {view === 'confirmation' && <OrderConfirmationView />}
        {view === 'track-order' && <TrackOrderView />}
        {view === 'account' && <AccountView />}
        {view === 'about' && <AboutView />}
        {view === 'contact' && <ContactView />}
        {view === 'admin' && <AdminView />}
        {view === 'icons' && <IconSystemView />}
      </main>

      {!isAdmin && <Footer />}

      {/* Discreet WhatsApp concierge button on storefront */}
      {!isAdmin && (
        <a
          href="https://wa.me/912240928810?text=Hello%20LUXORA%20Concierge"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Contact LUXORA on WhatsApp"
          className="no-print fixed bottom-5 left-5 z-30 w-11 h-11 bg-[#191613] hover:bg-[#2D6A4F] text-[#C6A15B] hover:text-[#FAF8F4] flex items-center justify-center transition-colors border border-[#2E2923]"
        >
          <WhatsAppIcon size={20} strokeWidth={1.35} />
        </a>
      )}

      <BagDrawer />
      <SearchOverlay />
      <QuickViewModal />
      <ToastStack />
    </div>
  );
}

export default function App() {
  return (
    <StoreProvider>
      <LuxoraShell />
    </StoreProvider>
  );
}
