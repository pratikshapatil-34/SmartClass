import { AlertCircle, CheckCircle2, X } from 'lucide-react';
import { Spinner } from './Feedback';

export type ToastType = 'success' | 'error';

export function Toast({
  type,
  message,
  onClose,
}: {
  type: ToastType;
  message: string;
  onClose: () => void;
}) {
  return (
    <div
      role="alert"
      className={`fixed bottom-5 right-5 z-50 flex max-w-sm items-start gap-3 rounded-lg border px-4 py-3 shadow-lg transition-all ${
        type === 'success'
          ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
          : 'border-red-200 bg-red-50 text-red-800'
      }`}
    >
      {type === 'success' ? (
        <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-500" />
      ) : (
        <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-500" />
      )}
      <p className="text-sm leading-relaxed">{message}</p>
      <button
        onClick={onClose}
        className="ml-2 shrink-0 rounded p-0.5 opacity-60 transition-opacity hover:opacity-100"
        aria-label="Dismiss notification"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  );
}

export function InlineSpinner({ label }: { label: string }) {
  return (
    <span className="inline-flex items-center gap-2">
      <Spinner className="h-4 w-4" />
      {label}
    </span>
  );
}
