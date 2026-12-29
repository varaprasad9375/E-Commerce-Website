import { useState } from 'react';
import { useStore } from '../context/StoreContext.tsx';
import { FacebookIcon, InstagramIcon, YouTubeIcon } from './icons/LuxoraIcons.tsx';

export function Footer() {
  const { navigate, subscribeNewsletter, stores } = useStore();
  const [email, setEmail] = useState('');
  const [feedback, setFeedback] = useState<{ ok: boolean; message: string } | null>(null);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    const res = subscribeNewsletter(email);
    setFeedback(res);
    if (res.ok) setEmail('');
  };

  return (
    <footer className="no-print bg-[#191613] text-[#EAE3D7] border-t border-[#2E2923]">
      <div className="max-w-[1320px] mx-auto px-5 md:px-10 py-16 md:py-20">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-12">
          {/* Brand column */}
          <div className="md:col-span-4">
            <span className="font-serif text-[28px] tracking-[0.18em] text-[#FAF8F4]">
              LUXORA
            </span>
            <p className="mt-4 text-[14px] leading-relaxed text-[#C9C0B3] max-w-sm">
              Ready-made fine jewellery in BIS hallmarked gold, IGI-certified diamonds, PT950
              platinum, and 925 sterling silver — reserved online and collected personally at our
              boutiques.
            </p>
            <p className="mt-5 text-[13px] text-[#B3A898]">
              Concierge · concierge@luxora.in · +91 22 4092 8810
            </p>
            <div className="mt-5 flex items-center gap-4 text-[#C6A15B]">
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="LUXORA on Instagram"
                className="hover:text-[#FAF8F4] transition-colors"
              >
                <InstagramIcon size={19} strokeWidth={1.35} />
              </a>
              <a
                href="https://facebook.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="LUXORA on Facebook"
                className="hover:text-[#FAF8F4] transition-colors"
              >
                <FacebookIcon size={19} strokeWidth={1.35} />
              </a>
              <a
                href="https://youtube.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="LUXORA on YouTube"
                className="hover:text-[#FAF8F4] transition-colors"
              >
                <YouTubeIcon size={20} strokeWidth={1.35} />
              </a>
            </div>
          </div>

          {/* Categories */}
          <div className="md:col-span-2">
            <h3 className="text-[13px] font-semibold tracking-wide text-[#FAF8F4] mb-4">
              Jewellery
            </h3>
            <ul className="space-y-2.5 text-[14px] text-[#C9C0B3]">
              <li>
                <button
                  type="button"
                  onClick={() => navigate('category', { category: 'rings' })}
                  className="hover:text-[#E2C285] transition-colors cursor-pointer"
                >
                  Rings
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate('category', { category: 'necklaces' })}
                  className="hover:text-[#E2C285] transition-colors cursor-pointer"
                >
                  Necklaces
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate('category', { category: 'earrings' })}
                  className="hover:text-[#E2C285] transition-colors cursor-pointer"
                >
                  Earrings
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate('category', { category: 'bracelets' })}
                  className="hover:text-[#E2C285] transition-colors cursor-pointer"
                >
                  Bracelets
                </button>
              </li>
            </ul>
          </div>

          {/* Client services */}
          <div className="md:col-span-2">
            <h3 className="text-[13px] font-semibold tracking-wide text-[#FAF8F4] mb-4">
              Client Services
            </h3>
            <ul className="space-y-2.5 text-[14px] text-[#C9C0B3]">
              <li>
                <button
                  type="button"
                  onClick={() => navigate('track-order')}
                  className="hover:text-[#E2C285] transition-colors cursor-pointer"
                >
                  Track Order
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate('about')}
                  className="hover:text-[#E2C285] transition-colors cursor-pointer"
                >
                  About &amp; Boutiques
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate('contact')}
                  className="hover:text-[#E2C285] transition-colors cursor-pointer"
                >
                  Contact Concierge
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate('icons')}
                  className="hover:text-[#E2C285] transition-colors cursor-pointer"
                >
                  Icon Library
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate('admin')}
                  className="hover:text-[#E2C285] transition-colors cursor-pointer"
                >
                  Admin Console
                </button>
              </li>
            </ul>
          </div>

          {/* Newsletter */}
          <div className="md:col-span-4">
            <h3 className="text-[13px] font-semibold tracking-wide text-[#FAF8F4] mb-4">
              Seasonal Dispatches
            </h3>
            <p className="text-[14px] text-[#C9C0B3] leading-relaxed mb-4">
              Receive private invitations to new releases, trunk shows, and boutique appointments.
            </p>
            <form onSubmit={handleSubscribe} className="flex flex-col sm:flex-row gap-2">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email address"
                aria-label="Email address for newsletter"
                className="flex-1 bg-[#24201B] border border-[#3B342C] px-4 py-2.5 text-[14px] text-[#FAF8F4] placeholder:text-[#8E8375] focus:outline-none focus:border-[#C6A15B]"
              />
              <button
                type="submit"
                className="px-5 py-2.5 bg-[#C6A15B] hover:bg-[#B08D4A] text-[#191613] font-medium text-[13px] whitespace-nowrap shrink-0 transition-colors cursor-pointer"
              >
                Subscribe
              </button>
            </form>
            {feedback && (
              <p
                className={`mt-2.5 text-[13px] ${
                  feedback.ok ? 'text-[#C6A15B]' : 'text-[#E39A9A]'
                }`}
              >
                {feedback.message}
              </p>
            )}
          </div>
        </div>

        {/* Boutiques summary & bottom copyright */}
        <div className="mt-14 pt-8 border-t border-[#2E2923] flex flex-col md:flex-row items-start md:items-center justify-between gap-4 text-[13px] text-[#A89E8F]">
          <p>
            Boutiques: {stores.filter((s) => s.isActive).map((s) => s.city).join(' · ')}
          </p>
          <p>© {new Date().getFullYear()} LUXORA Fine Jewellery. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
