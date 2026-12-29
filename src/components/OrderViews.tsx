import { Check, Printer, Search, Store } from 'lucide-react';
import { useState } from 'react';
import { useStore } from '../context/StoreContext.tsx';
import { ORDER_STATUS_SEQUENCE, type Order } from '../types.ts';
import { formatDate, formatDateTime, formatINR } from '../utils/format.ts';

function DigitalReceipt({ order }: { order: Order }) {
  const currentIdx = ORDER_STATUS_SEQUENCE.indexOf(order.orderStatus);

  return (
    <div className="print-receipt border border-[#E2D8C8] bg-[#FFFFFF] p-6 md:p-10 space-y-8">
      {/* Receipt Header */}
      <div className="pb-6 border-b border-[#E2D8C8] flex flex-col sm:flex-row sm:items-start justify-between gap-4">
        <div>
          <span className="font-serif text-[28px] tracking-[0.18em] text-[#191613]">LUXORA</span>
          <p className="mt-1 text-xs text-[#6B6258]">Digital Boutique Pickup Receipt</p>
        </div>
        <div className="sm:text-right text-[13px] space-y-1">
          <p className="font-mono font-medium text-[#191613]">{order.orderId}</p>
          <p className="text-xs text-[#6B6258]">{formatDateTime(order.createdAt)}</p>
          <p className="text-xs text-[#2D6A4F] font-medium">
            {order.paymentStatus} · {order.orderStatus}
          </p>
        </div>
      </div>

      {/* 6-Step Progress Tracker */}
      <div className="no-print">
        <p className="text-xs text-[#6B6258] mb-4">Fulfillment Progress</p>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {ORDER_STATUS_SEQUENCE.map((status, idx) => {
            const completed = idx <= currentIdx;
            const current = idx === currentIdx;
            return (
              <div key={status} className="space-y-1.5">
                <div className="flex items-center gap-2">
                  <span
                    className={`w-5 h-5 flex items-center justify-center border text-[10px] font-mono ${
                      completed
                        ? 'border-[#2D6A4F] bg-[#2D6A4F] text-[#FAF8F4]'
                        : 'border-[#E2D8C8] text-[#6B6258]'
                    }`}
                  >
                    {completed ? <Check className="w-3 h-3" /> : idx + 1}
                  </span>
                  <div
                    className={`h-px flex-1 ${
                      idx < ORDER_STATUS_SEQUENCE.length - 1
                        ? idx < currentIdx
                          ? 'bg-[#2D6A4F]'
                          : 'bg-[#E2D8C8]'
                        : 'bg-transparent'
                    }`}
                  />
                </div>
                <p
                  className={`text-[12px] leading-snug ${
                    current
                      ? 'font-semibold text-[#191613]'
                      : completed
                        ? 'text-[#4A433B]'
                        : 'text-[#8A8075]'
                  }`}
                >
                  {status}
                </p>
              </div>
            );
          })}
        </div>
      </div>

      {/* Customer, Payment & Pickup Details */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-2 text-[13px]">
        <div>
          <h3 className="font-semibold text-[#191613] mb-1.5">Customer</h3>
          <p className="text-[#4A433B]">{order.customerName}</p>
          <p className="text-[#6B6258]">{order.customerEmail}</p>
          <p className="font-mono text-xs text-[#6B6258] mt-0.5">{order.customerPhone}</p>
        </div>
        <div>
          <h3 className="font-semibold text-[#191613] mb-1.5">Store Pickup</h3>
          <p className="text-[#4A433B] font-medium">{order.storeName}</p>
          <p className="text-[#6B6258] text-xs leading-relaxed mt-0.5">{order.storeAddress}</p>
          <p className="text-[#191613] font-mono text-xs mt-1.5">
            {formatDate(order.pickupDate)} · {order.pickupSlot}
          </p>
        </div>
        <div>
          <h3 className="font-semibold text-[#191613] mb-1.5">Payment Reference</h3>
          <p className="text-[#4A433B]">{order.paymentMethod}</p>
          <p className="font-mono text-xs text-[#6B6258] mt-0.5 break-all">
            Order: {order.razorpayOrderId || '—'}
          </p>
          <p className="font-mono text-xs text-[#6B6258] mt-0.5 break-all">
            Txn: {order.razorpayPaymentId || '—'}
          </p>
        </div>
      </div>

      {/* Items table */}
      <div className="overflow-x-auto border-t border-[#E2D8C8] pt-6">
        <table className="w-full text-left text-[13px] min-w-[520px]">
          <thead>
            <tr className="border-b border-[#E2D8C8] text-[#6B6258]">
              <th className="py-2 font-medium">Piece</th>
              <th className="py-2 font-medium">SKU</th>
              <th className="py-2 font-medium">Size</th>
              <th className="py-2 font-medium text-right">Qty</th>
              <th className="py-2 font-medium text-right">Unit</th>
              <th className="py-2 font-medium text-right">Total</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E2D8C8]/60">
            {order.items.map((item) => (
              <tr key={`${item.productId}-${item.selectedSize}`}>
                <td className="py-3 pr-3">
                  <p className="font-medium text-[#191613]">{item.name}</p>
                  <p className="text-xs text-[#6B6258]">{item.purity}</p>
                </td>
                <td className="py-3 font-mono text-xs text-[#4A433B]">{item.sku}</td>
                <td className="py-3 font-mono text-xs text-[#4A433B]">{item.selectedSize}</td>
                <td className="py-3 font-mono tabular-nums text-right">{item.quantity}</td>
                <td className="py-3 font-mono tabular-nums text-right">
                  {formatINR(item.unitPriceInr)}
                </td>
                <td className="py-3 font-mono tabular-nums text-right font-medium text-[#191613]">
                  {formatINR(item.lineTotalInr)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Totals */}
      <div className="flex flex-col sm:flex-row justify-between gap-6 pt-4 border-t border-[#E2D8C8]">
        <div className="flex items-start gap-2.5 text-xs text-[#6B6258] max-w-md">
          <Store className="w-4 h-4 text-[#9A7434] shrink-0 mt-0.5" />
          <p>{order.pickupInstructions}</p>
        </div>

        <div className="w-full sm:w-64 space-y-1.5 text-[13px]">
          <div className="flex justify-between text-[#4A433B]">
            <span>MRP Subtotal</span>
            <span className="font-mono tabular-nums">{formatINR(order.subtotalInr)}</span>
          </div>
          {order.productDiscountInr > 0 && (
            <div className="flex justify-between text-[#2D6A4F]">
              <span>Catalogue Savings</span>
              <span className="font-mono tabular-nums">−{formatINR(order.productDiscountInr)}</span>
            </div>
          )}
          {order.couponDiscountInr > 0 && (
            <div className="flex justify-between text-[#2D6A4F]">
              <span>Promo ({order.couponCode})</span>
              <span className="font-mono tabular-nums">−{formatINR(order.couponDiscountInr)}</span>
            </div>
          )}
          <div className="pt-2 border-t border-[#E2D8C8] flex justify-between items-baseline text-[15px] font-medium text-[#191613]">
            <span>Total Paid</span>
            <span className="font-mono tabular-nums">{formatINR(order.totalInr)}</span>
          </div>
        </div>
      </div>

      {/* Timeline log */}
      <div className="pt-6 border-t border-[#E2D8C8]">
        <h3 className="text-xs font-semibold text-[#191613] mb-3">Status History</h3>
        <ul className="space-y-2 text-[12px] text-[#4A433B]">
          {[...order.statusHistory].reverse().map((entry, idx) => (
            <li key={`${entry.status}-${idx}`} className="flex flex-col sm:flex-row sm:items-baseline gap-1 sm:gap-4">
              <span className="font-mono text-[#6B6258] shrink-0 w-44">
                {formatDateTime(entry.timestamp)}
              </span>
              <span>
                <strong className="text-[#191613]">{entry.status}</strong> — {entry.note}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export function OrderConfirmationView() {
  const { orders, activeOrderId, navigate } = useStore();
  const order = orders.find((o) => o.orderId === activeOrderId) || orders[0];

  if (!order) {
    return (
      <div className="max-w-[760px] mx-auto px-5 py-24 text-center">
        <h1 className="font-serif text-[34px] text-[#191613]">No recent order found</h1>
        <button
          type="button"
          onClick={() => navigate('shop', { category: 'all' })}
          className="mt-6 px-7 py-3 bg-[#191613] text-[#FAF8F4] text-[13px] cursor-pointer"
        >
          Browse Jewellery
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-[1040px] mx-auto px-5 md:px-10 py-12 md:py-16 animate-enter">
      <div className="no-print pb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs text-[#2D6A4F] mb-1.5">Order Confirmed · Payment Verified</p>
          <h1 className="font-serif text-[36px] md:text-[44px] leading-tight text-[#191613]">
            Thank you, {order.customerName.split(' ')[0]}.
          </h1>
          <p className="mt-2 text-[14px] text-[#6B6258]">
            Your piece(s) are reserved at <strong>{order.storeName}</strong> for{' '}
            {formatDate(order.pickupDate)} ({order.pickupSlot}).
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => window.print()}
            className="px-5 py-2.5 border border-[#191613] text-[#191613] hover:bg-[#191613] hover:text-[#FAF8F4] text-[13px] inline-flex items-center gap-2 transition-colors cursor-pointer"
          >
            <Printer className="w-4 h-4" />
            <span>Print Receipt</span>
          </button>
          <button
            type="button"
            onClick={() => navigate('shop', { category: 'all' })}
            className="px-5 py-2.5 bg-[#191613] text-[#FAF8F4] hover:bg-[#9A7434] text-[13px] transition-colors cursor-pointer"
          >
            Continue Shopping
          </button>
        </div>
      </div>

      <DigitalReceipt order={order} />
    </div>
  );
}

export function TrackOrderView() {
  const { orders, activeOrderId } = useStore();
  const [query, setQuery] = useState(activeOrderId || '');
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(activeOrderId || orders[0]?.orderId || null);

  const handleLookup = (e: React.FormEvent) => {
    e.preventDefault();
    const q = query.trim().toLowerCase();
    const found = orders.find(
      (o) =>
        o.orderId.toLowerCase() === q ||
        o.customerEmail.toLowerCase() === q ||
        (o.razorpayPaymentId && o.razorpayPaymentId.toLowerCase() === q)
    );
    setSelectedOrderId(found ? found.orderId : null);
  };

  const activeOrder = orders.find((o) => o.orderId === selectedOrderId) || null;

  return (
    <div className="max-w-[1040px] mx-auto px-5 md:px-10 py-12 md:py-16 animate-enter">
      <div className="no-print pb-8 border-b border-[#E2D8C8]">
        <p className="text-xs text-[#6B6258] mb-1">Boutique Pickup Status</p>
        <h1 className="font-serif text-[36px] md:text-[44px] leading-tight text-[#191613]">
          Track Your Order
        </h1>
        <form onSubmit={handleLookup} className="mt-6 flex flex-col sm:flex-row gap-3 max-w-xl">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#6B6258] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Order ID (e.g. LUX-2026-1042) or email"
              className="w-full pl-10 pr-4 py-3 border border-[#E2D8C8] bg-[#FFFFFF] text-[14px] focus:outline-none focus:border-[#191613]"
            />
          </div>
          <button
            type="submit"
            className="px-6 py-3 bg-[#191613] hover:bg-[#9A7434] text-[#FAF8F4] text-[13px] font-medium transition-colors cursor-pointer"
          >
            Find Order
          </button>
        </form>

        <div className="mt-4 flex flex-wrap gap-3 text-xs text-[#6B6258]">
          <span>Recent orders:</span>
          {orders.slice(0, 4).map((o) => (
            <button
              key={o.orderId}
              type="button"
              onClick={() => {
                setQuery(o.orderId);
                setSelectedOrderId(o.orderId);
              }}
              className="font-mono underline underline-offset-2 hover:text-[#191613] cursor-pointer"
            >
              {o.orderId}
            </button>
          ))}
        </div>
      </div>

      <div className="pt-8">
        {!activeOrder ? (
          <div className="py-16 text-center border border-[#E2D8C8] bg-[#FFFFFF]">
            <p className="font-serif text-[24px] text-[#191613]">Order not found</p>
            <p className="mt-2 text-[14px] text-[#6B6258]">
              Confirm your LUXORA order ID (for example LUX-2026-1042) and try again.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="no-print flex justify-end">
              <button
                type="button"
                onClick={() => window.print()}
                className="px-4 py-2 border border-[#E2D8C8] bg-[#FFFFFF] hover:border-[#191613] text-[13px] inline-flex items-center gap-2 cursor-pointer"
              >
                <Printer className="w-4 h-4" />
                <span>Print Digital Receipt</span>
              </button>
            </div>
            <DigitalReceipt order={activeOrder} />
          </div>
        )}
      </div>
    </div>
  );
}
