import { useEffect, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { FiX } from 'react-icons/fi';
import Button from './Button';

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  icon?: ReactNode;
  children: ReactNode;
  maxWidthClassName?: string;
}

function Modal({
  open,
  onClose,
  title,
  description,
  icon,
  children,
  maxWidthClassName = 'max-w-2xl',
}: ModalProps) {
  useEffect(() => {
    if (!open) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [open, onClose]);

  if (!open || typeof document === 'undefined') return null;

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
      className="modal-backdrop-enter fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
      style={{
        backgroundColor: 'var(--color-backdrop)',
        backdropFilter: 'blur(4px)',
      }}
      onClick={onClose}
    >
      <div
        className={`modal-content-enter relative flex max-h-[86vh] w-full ${maxWidthClassName} flex-col overflow-hidden rounded-2xl border`}
        style={{
          backgroundColor: 'var(--color-surface)',
          borderColor: 'var(--color-border-strong)',
          boxShadow: 'var(--shadow-lg)',
        }}
        onClick={(event) => event.stopPropagation()}
      >
        <div
          className="flex shrink-0 items-start justify-between gap-4 border-b px-5 py-3.5"
          style={{
            backgroundColor: 'var(--color-surface-elevated)',
            borderColor: 'var(--color-border)',
          }}
        >
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              {icon && (
                <span
                  aria-hidden="true"
                  className="inline-flex shrink-0"
                  style={{ color: 'var(--color-primary-text)' }}
                >
                  {icon}
                </span>
              )}
              <h2
                id="modal-title"
                className="text-base font-bold"
                style={{ color: 'var(--color-text)' }}
              >
                {title}
              </h2>
            </div>

            {description && (
              <p
                className="mt-0.5 text-xs"
                style={{ color: 'var(--color-text-secondary)' }}
              >
                {description}
              </p>
            )}
          </div>

          <Button
            variant="secondary"
            onClick={onClose}
            aria-label="Close modal"
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border"
            style={{
              backgroundColor: 'var(--color-surface)',
              borderColor: 'var(--color-border)',
              color: 'var(--color-text-secondary)',
            }}
          >
            <FiX size={16} aria-hidden="true" />
          </Button>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto p-5">{children}</div>
      </div>
    </div>,
    document.body,
  );
}

export default Modal;
