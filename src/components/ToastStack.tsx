import { CheckCircle2, Info, X, AlertCircle } from 'lucide-react';
import { useStore } from '../context/StoreContext.tsx';

export function ToastStack() {
  const { toasts, dismissToast } = useStore();
  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      className="fixed bottom-5 right-5 z-50 no-print flex flex-col gap-2 max-w-sm w-[calc(100%-2.5rem)]"
    >
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={`flex items-start gap-3 px-4 py-3 border text-[13px] animate-enter ${
            toast.tone === 'error'
              ? 'bg-[#FFF9F9] border-[#8E2A2A]/35 text-[#8E2A2A]'
              : toast.tone === 'success'
                ? 'bg-[#191613] border-[#2E2923] text-[#FAF8F4]'
                : 'bg-[#FAF8F4] border-[#E2D8C8] text-[#191613]'
          }`}
        >
          {toast.tone === 'error' ? (
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" strokeWidth={1.7} />
          ) : toast.tone === 'success' ? (
            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-[#C6A669]" strokeWidth={1.7} />
          ) : (
            <Info className="w-4 h-4 shrink-0 mt-0.5 text-[#9A7434]" strokeWidth={1.7} />
          )}
          <span className="flex-1 leading-snug">{toast.message}</span>
          <button
            type="button"
            onClick={() => dismissToast(toast.id)}
            aria-label="Dismiss notification"
            className="opacity-70 hover:opacity-100 cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      ))}
    </div>
  );
}
