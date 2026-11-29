// Lightweight toast store using zustand.
import { create } from "zustand";
import { CheckCircle2, AlertCircle, Info, XCircle, X } from "lucide-react";
import { useEffect } from "react";
import { cn } from "@/lib/utils";

export type ToastVariant = "success" | "error" | "info" | "warning";

export interface Toast {
  id: string;
  title?: string;
  description?: string;
  variant: ToastVariant;
  duration: number;
}

interface ToastState {
  toasts: Toast[];
  add: (t: Omit<Toast, "id">) => void;
  dismiss: (id: string) => void;
}

export const useToastStore = create<ToastState>((set) => ({
  toasts: [],
  add: (t) => {
    const id = crypto.randomUUID();
    set((state) => ({ toasts: [...state.toasts, { ...t, id }] }));
    if (t.duration > 0) {
      setTimeout(() => {
        set((state) => ({ toasts: state.toasts.filter((x) => x.id !== id) }));
      }, t.duration);
    }
  },
  dismiss: (id) => set((state) => ({ toasts: state.toasts.filter((x) => x.id !== id) })),
}));

export function toast(opts: {
  title?: string;
  description?: string;
  variant?: ToastVariant;
  duration?: number;
}) {
  useToastStore.getState().add({
    title: opts.title,
    description: opts.description,
    variant: opts.variant ?? "info",
    duration: opts.duration ?? 4000,
  });
}

const variantConfig = {
  success: { icon: CheckCircle2, className: "border-emerald-200 bg-emerald-50 text-emerald-900" },
  error: { icon: XCircle, className: "border-red-200 bg-red-50 text-red-900" },
  warning: { icon: AlertCircle, className: "border-amber-200 bg-amber-50 text-amber-900" },
  info: { icon: Info, className: "border-navy-200 bg-navy-50 text-navy-900" },
};

export function Toaster() {
  const { toasts, dismiss } = useToastStore();
  return (
    <div className="pointer-events-none fixed bottom-4 right-4 z-[100] flex w-full max-w-sm flex-col gap-2">
      {toasts.map((t) => {
        const cfg = variantConfig[t.variant];
        const Icon = cfg.icon;
        return (
          <ToastItem
            key={t.id}
            toast={t}
            icon={<Icon className="h-5 w-5" />}
            className={cfg.className}
            onDismiss={() => dismiss(t.id)}
          />
        );
      })}
    </div>
  );
}

function ToastItem({
  toast,
  icon,
  className,
  onDismiss,
}: {
  toast: Toast;
  icon: React.ReactNode;
  className: string;
  onDismiss: () => void;
}) {
  useEffect(() => {
    // unused; store handles timeout
  }, []);
  return (
    <div
      className={cn(
        "pointer-events-auto flex items-start gap-3 rounded-lg border p-4 shadow-lg animate-fade-in",
        className,
      )}
      role="alert"
    >
      <div className="shrink-0">{icon}</div>
      <div className="flex-1 min-w-0">
        {toast.title && <p className="text-sm font-semibold">{toast.title}</p>}
        {toast.description && <p className="text-sm opacity-90">{toast.description}</p>}
      </div>
      <button
        onClick={onDismiss}
        className="shrink-0 rounded-md p-1 opacity-60 hover:opacity-100"
        aria-label="Dismiss"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  );
}
