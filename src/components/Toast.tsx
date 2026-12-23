import { AlertTriangle, CheckCircle2 } from 'lucide-react';
import type { ToastState } from '../types/campus';

interface ToastProps {
  toast: ToastState | null;
}

export function Toast({ toast }: ToastProps) {
  if (!toast) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className={`fixed bottom-6 left-1/2 z-[60] flex max-w-[92vw] -translate-x-1/2 items-center gap-2 rounded-full px-4 py-2.5 text-xs font-medium shadow-modal transition-all ${
        toast.isWarning
          ? 'border border-[#9F1239]/30 bg-[#9F1239] text-white'
          : 'border border-ink/20 bg-ink text-cream'
      }`}
    >
      {toast.isWarning ? (
        <AlertTriangle className="h-4 w-4 shrink-0" />
      ) : (
        <CheckCircle2 className="h-4 w-4 shrink-0 text-[#86EFAC]" />
      )}
      <span className="truncate">{toast.message}</span>
    </div>
  );
}
