import { X } from 'lucide-react';
import { type SubmitEvent, type ReactNode, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { cn } from '@/lib/utils';

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title?: ReactNode;
  description?: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  /** Hide the close (X) button. */
  hideClose?: boolean;
  /** Wraps the modal in a <form>: Enter or a `type="submit"` footer button calls this. */
  onSubmit?: () => void;
}

const sizes = {
  sm: 'max-w-sm',
  md: 'max-w-lg',
  lg: 'max-w-2xl',
  xl: 'max-w-4xl',
};

export function Modal({
  open,
  onClose,
  title,
  description,
  children,
  footer,
  size = 'md',
  hideClose = false,
  onSubmit,
}: ModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prev;
    };
  }, [open, onClose]);

  if (!open) return null;

  const Container = onSubmit ? 'form' : 'div';

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto p-4 sm:p-6">
      <div
        className="fixed inset-0 animate-overlay-in bg-ink-950/70 backdrop-blur-sm"
        onClick={onClose}
        aria-hidden
      />
      <Container
        role="dialog"
        aria-modal="true"
        className={cn(
          'relative z-10 mt-[6vh] w-full animate-pop-in rounded-card border border-border-strong bg-surface shadow-pop',
          sizes[size],
        )}
        onSubmit={
          onSubmit &&
          ((e: SubmitEvent) => {
            e.preventDefault();
            onSubmit();
          })
        }
      >
        {(title || !hideClose) && (
          <div className="flex items-start justify-between gap-4 border-b border-border px-5 py-4">
            <div className="min-w-0">
              {title && (
                <h2 className="font-display text-2xl font-semibold leading-tight text-content">
                  {title}
                </h2>
              )}
              {description && <p className="mt-0.5 text-sm text-content-muted">{description}</p>}
            </div>
            {!hideClose && (
              <button
                type="button"
                onClick={onClose}
                className="-mr-1.5 -mt-1 rounded-lg p-1.5 text-content-faint transition-colors hover:bg-surface-hover hover:text-content"
                aria-label="Fermer"
              >
                <X className="size-5" />
              </button>
            )}
          </div>
        )}
        <div className="px-5 py-4">{children}</div>
        {footer && (
          <div className="flex items-center justify-end gap-2 border-t border-border bg-surface/60 px-5 py-3.5">
            {footer}
          </div>
        )}
      </Container>
    </div>,
    document.body,
  );
}
