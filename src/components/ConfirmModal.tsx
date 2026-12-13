import React from 'react';
import { AlertTriangle } from 'lucide-react';

interface ConfirmModalProps {
  open: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  onConfirm: () => void;
  onCancel: () => void;
}

export const ConfirmModal: React.FC<ConfirmModalProps> = ({
  open,
  title,
  message,
  confirmLabel = 'Clear',
  onConfirm,
  onCancel,
}) => {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-obsidian-950/70 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-modal-title"
    >
      <div className="w-full max-w-sm rounded-2xl border border-gold-300 bg-ivory-50 p-5 shadow-2xl dark:border-gold-800/70 dark:bg-obsidian-900">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-velvet-100 text-velvet-700 dark:bg-red-950 dark:text-red-400">
            <AlertTriangle className="h-5 w-5" />
          </div>
          <div>
            <h2
              id="confirm-modal-title"
              className="font-serif text-base font-bold text-stone-900 dark:text-gold-100"
            >
              {title}
            </h2>
            <p className="mt-1 text-sm text-stone-600 dark:text-stone-300">{message}</p>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={onCancel}
            className="min-h-[46px] rounded-xl border border-gold-300 bg-ivory-100 px-4 text-sm font-semibold text-stone-800 active:scale-[0.98] dark:border-gold-800/60 dark:bg-obsidian-800 dark:text-gold-100"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="min-h-[46px] rounded-xl bg-velvet-700 px-4 text-sm font-semibold text-white active:scale-[0.98] dark:bg-red-700"
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
};
