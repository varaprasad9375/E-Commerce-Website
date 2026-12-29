import type { Coupon, Product } from '../types.ts';

export function formatINR(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(Math.round(amount));
}

export function formatDate(isoString: string): string {
  const d = new Date(isoString);
  if (Number.isNaN(d.getTime())) return isoString;
  return d.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function formatDateTime(isoString: string): string {
  const d = new Date(isoString);
  if (Number.isNaN(d.getTime())) return isoString;
  return d.toLocaleString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function getEffectivePrice(product: Product): number {
  if (
    typeof product.discountPriceInr === 'number' &&
    product.discountPriceInr > 0 &&
    product.discountPriceInr < product.priceInr
  ) {
    return product.discountPriceInr;
  }
  return product.priceInr;
}

export function getDiscountPercent(product: Product): number {
  if (
    typeof product.discountPriceInr === 'number' &&
    product.discountPriceInr > 0 &&
    product.discountPriceInr < product.priceInr
  ) {
    return Math.round(((product.priceInr - product.discountPriceInr) / product.priceInr) * 100);
  }
  return 0;
}

export function computeCouponDiscount(subtotalInr: number, coupon: Coupon | null): number {
  if (!coupon || !coupon.active) return 0;
  if (subtotalInr < coupon.minOrderInr) return 0;
  if (coupon.type === 'percent') {
    const raw = Math.round((subtotalInr * coupon.value) / 100);
    return coupon.maxDiscountInr ? Math.min(raw, coupon.maxDiscountInr) : raw;
  }
  return Math.min(coupon.value, subtotalInr);
}

/**
 * Validates image/link URLs to prevent unsafe javascript: or unexpected schemes.
 * Allows relative paths starting with '/', https://, http://, and raster data:image/ URLs.
 */
export function isSafeMediaUrl(url: string): boolean {
  const trimmed = url.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith('/')) return true;
  if (
    /^data:image\/(jpeg|jpg|png|webp|avif);base64,/i.test(trimmed)
  ) {
    return true;
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function getUpcomingDates(days = 7): { value: string; label: string }[] {
  const dates: { value: string; label: string }[] = [];
  const base = new Date();
  for (let i = 1; i <= days; i += 1) {
    const d = new Date(base);
    d.setDate(base.getDate() + i);
    const value = d.toISOString().split('T')[0];
    const label = d.toLocaleDateString('en-IN', {
      weekday: 'short',
      day: 'numeric',
      month: 'short',
    });
    dates.push({ value, label });
  }
  return dates;
}

export function downloadCSV(filename: string, rows: (string | number)[][]): void {
  const csv = rows
    .map((row) =>
      row
        .map((cell) => {
          const str = String(cell ?? '');
          const escaped = str.replace(/"/g, '""');
          return /[",\n]/.test(escaped) ? `"${escaped}"` : escaped;
        })
        .join(',')
    )
    .join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
