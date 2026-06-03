'use client';

import { useToastStore } from '@/lib/store/useToastStore';
import { X, CheckCircle, AlertCircle, Info } from 'lucide-react';

export function Toaster() {
  const { toasts, removeToast } = useToastStore();

  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-4 right-4 z-[100] flex flex-col gap-2 w-full max-w-sm pointer-events-none">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={`pointer-events-auto flex items-center justify-between gap-3 rounded-lg border p-4 shadow-lg animate-in slide-in-from-right-full duration-300 ${
            toast.type === 'success'
              ? 'bg-green-50 text-green-800 border-green-200'
              : toast.type === 'error'
              ? 'bg-destructive/10 text-destructive border-destructive/20'
              : 'bg-background text-foreground border-border'
          }`}
        >
          <div className="flex items-center gap-3">
            {toast.type === 'success' && <CheckCircle className="size-5" />}
            {toast.type === 'error' && <AlertCircle className="size-5" />}
            {toast.type === 'info' && <Info className="size-5" />}
            <p className="text-sm font-medium">{toast.message}</p>
          </div>
          <button
            onClick={() => removeToast(toast.id)}
            className="rounded-full p-1 hover:bg-black/5"
          >
            <X className="size-4" />
          </button>
        </div>
      ))}
    </div>
  );
}
