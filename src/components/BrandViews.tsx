import { Clock, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { useState } from 'react';
import { useStore } from '../context/StoreContext.tsx';
import { ATELIER_IMAGE, HERO_IMAGE } from '../data/seed.ts';
import { MediaFrame } from './MediaFrame.tsx';

export function AboutView() {
  const { stores, navigate } = useStore();
  return (
    <div className="animate-enter">
      <section className="max-w-[1320px] mx-auto px-5 md:px-10 py-14 md:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-center">
            <p className="text-xs text-[#6B6258] mb-2">About LUXORA</p>
            <h1 className="font-serif text-[40px] md:text-[52px] leading-[1.08] text-[#191613]">
              Quiet luxury, shaped by master karigars.
            </h1>
            <p className="mt-5 text-[15px] leading-relaxed text-[#4A433B]">
              Founded with a conviction that fine jewellery deserves the same honesty online as at
              a private salon table, LUXORA publishes exact purity hallmarks, gram weights, and
              fixed pricing across every piece.
            </p>
            <p className="mt-4 text-[15px] leading-relaxed text-[#4A433B]">
              Rather than entrusting heirlooms to rushed parcel couriers, every online reservation
              is prepared for personal handover at our four flagship boutiques—where you inspect
              stone fire under daylight loupe and confirm sizing before stepping out.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => navigate('shop', { category: 'all' })}
                className="px-7 py-3 bg-[#191613] text-[#FAF8F4] hover:bg-[#9A7434] text-[13px] font-medium transition-colors cursor-pointer"
              >
                Explore the Collection
              </button>
              <button
                type="button"
                onClick={() => navigate('contact')}
                className="px-7 py-3 border border-[#191613] text-[#191613] hover:bg-[#F1ECE2] text-[13px] transition-colors cursor-pointer"
              >
                Contact Concierge
              </button>
            </div>
          </div>
          <div className="lg:col-span-6">
            <MediaFrame
              src={ATELIER_IMAGE}
              alt="LUXORA atelier bench"
              aspectClass="aspect-[4/3] lg:aspect-auto lg:h-full"
            />
          </div>
        </div>
      </section>

      <section className="border-t border-[#E2D8C8] bg-[#FFFFFF]">
        <div className="max-w-[1320px] mx-auto px-5 md:px-10 py-16 md:py-20">
          <div className="mb-10">
            <p className="text-xs text-[#6B6258] mb-1">Flagship Salons</p>
            <h2 className="font-serif text-[34px] text-[#191613]">Boutique Pickup Locations</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {stores.filter((s) => s.isActive).map((store) => (
              <article key={store.id} className="pb-6 border-b border-[#E2D8C8]">
                <h3 className="font-serif text-[25px] text-[#191613]">{store.name}</h3>
                <p className="mt-2 text-[14px] text-[#4A433B]">{store.address}</p>
                <p className="mt-2 text-xs text-[#6B6258]">
                  {store.timings} · <span className="font-mono">{store.phone}</span>
                </p>
                <p className="mt-3 text-[13px] text-[#6B6258]">{store.pickupInstructions}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="max-w-[1320px] mx-auto px-5 md:px-10 py-16">
        <MediaFrame src={HERO_IMAGE} alt="LUXORA heritage gold collar" aspectClass="aspect-[16/7]" />
      </section>
    </div>
  );
}

export function ContactView() {
  const { stores, submitContactMessage } = useStore();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [topic, setTopic] = useState('Boutique Pickup Inquiry');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    submitContactMessage({ name, email, phone, topic, message });
    setName('');
    setEmail('');
    setPhone('');
    setMessage('');
    setSubmitted(true);
  };

  return (
    <div className="max-w-[1200px] mx-auto px-5 md:px-10 py-14 md:py-20 animate-enter">
      <div className="pb-8 border-b border-[#E2D8C8]">
        <p className="text-xs text-[#6B6258] mb-1">Client Care</p>
        <h1 className="font-serif text-[38px] md:text-[48px] text-[#191613]">Contact LUXORA</h1>
        <p className="mt-2 text-[15px] text-[#4A433B] max-w-2xl">
          Speak with a jewellery specialist regarding sizing, hallmark certificates, existing pickup
          orders, or private salon appointments.
        </p>
      </div>

      <div className="pt-12 grid grid-cols-1 lg:grid-cols-12 gap-12">
        <form onSubmit={handleSubmit} className="lg:col-span-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-[#6B6258] mb-1.5">Full Name</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-3.5 py-2.5 border border-[#E2D8C8] bg-[#FFFFFF] text-[14px] focus:outline-none focus:border-[#191613]"
              />
            </div>
            <div>
              <label className="block text-xs text-[#6B6258] mb-1.5">Mobile Number</label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full px-3.5 py-2.5 border border-[#E2D8C8] bg-[#FFFFFF] text-[14px] font-mono focus:outline-none focus:border-[#191613]"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs text-[#6B6258] mb-1.5">Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-3.5 py-2.5 border border-[#E2D8C8] bg-[#FFFFFF] text-[14px] focus:outline-none focus:border-[#191613]"
            />
          </div>
          <div>
            <label className="block text-xs text-[#6B6258] mb-1.5">Subject</label>
            <select
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              className="w-full px-3.5 py-2.5 border border-[#E2D8C8] bg-[#FFFFFF] text-[14px] focus:outline-none focus:border-[#191613]"
            >
              <option>Boutique Pickup Inquiry</option>
              <option>Sizing &amp; Engraving</option>
              <option>Payment or Receipt Assistance</option>
              <option>Private Salon Appointment</option>
            </select>
          </div>
          <div>
            <label className="block text-xs text-[#6B6258] mb-1.5">Message</label>
            <textarea
              rows={4}
              required
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="w-full px-3.5 py-2.5 border border-[#E2D8C8] bg-[#FFFFFF] text-[14px] focus:outline-none focus:border-[#191613]"
            />
          </div>
          <button
            type="submit"
            className="px-7 py-3 bg-[#191613] hover:bg-[#9A7434] text-[#FAF8F4] text-[13px] font-medium transition-colors cursor-pointer"
          >
            Send Inquiry
          </button>
          {submitted && (
            <p className="text-[13px] text-[#2D6A4F]">
              Thank you — our concierge team has received your inquiry.
            </p>
          )}
        </form>

        <div className="lg:col-span-6 space-y-6">
          <div className="space-y-3 text-[14px] text-[#4A433B] pb-6 border-b border-[#E2D8C8]">
            <p className="flex items-center gap-2.5">
              <Mail className="w-4 h-4 text-[#9A7434]" /> concierge@luxora.in
            </p>
            <p className="flex items-center gap-2.5 font-mono text-[13px]">
              <Phone className="w-4 h-4 text-[#9A7434]" /> +91 22 4092 8810
            </p>
            <p className="flex items-center gap-2.5">
              <Clock className="w-4 h-4 text-[#9A7434]" /> Mon – Sun, 11:00 AM – 8:00 PM IST
            </p>
            <a
              href="https://wa.me/912240928810?text=Hello%20LUXORA%20Concierge"
              target="_blank"
              rel="noopener noreferrer"
              className="mt-2 inline-flex items-center gap-2 px-5 py-2.5 border border-[#2D6A4F] text-[#2D6A4F] hover:bg-[#2D6A4F] hover:text-[#FAF8F4] text-[13px] transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
              <span>Chat on WhatsApp</span>
            </a>
          </div>

          <div className="space-y-4">
            <h2 className="font-serif text-[26px] text-[#191613]">Boutiques</h2>
            {stores.filter((s) => s.isActive).map((s) => (
              <div key={s.id} className="flex items-start gap-2.5 text-[13px]">
                <MapPin className="w-4 h-4 text-[#9A7434] shrink-0 mt-0.5" />
                <div>
                  <p className="font-medium text-[#191613]">{s.name}</p>
                  <p className="text-[#6B6258]">{s.address}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
