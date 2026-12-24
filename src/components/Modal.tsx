
import { useEffect, useId, useRef } from 'react';
import type { ReactNode } from 'react';
import { X } from 'lucide-react';

interface ModalProps {
  isOpen: boolean;
  title: string;
  children: ReactNode;
  onClose: () => void;
}

function Modal({
  isOpen,
  title,
  children,
  onClose,
}: ModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;

    if (!dialog || !isOpen) return;

    const previousOverflow =
      document.body.style.overflow;

    if (!dialog.open) {
      dialog.showModal();
    }

    document.body.style.overflow = 'hidden';

    return () => {
      if (dialog.open) {
        dialog.close();
      }

      document.body.style.overflow =
        previousOverflow;
    };
  }, [isOpen]);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
      className="
        fixed inset-0 m-auto
        w-[calc(100%-2rem)] max-w-md
        max-h-[calc(100dvh-2rem)]
        overflow-y-auto
        rounded-2xl border-2 border-dark
        bg-surface p-0 text-dark
        shadow-brutal-lg
        backdrop:bg-dark/60
        backdrop:backdrop-blur-sm
        sm:rounded-3xl
      "
    >
      <div className="relative flex min-w-0 flex-col gap-5 p-4 sm:p-6">
        <div className="flex justify-end">
          <button
            type="button"
            aria-label="Pencereyi kapat"
            onClick={onClose}
            className="
              flex size-11 items-center
              justify-center rounded-xl
              text-muted transition-colors
              hover:bg-soft-purple
              hover:text-dark
            "
          >
            <X size={22} aria-hidden="true" />
          </button>
        </div>

        <h2
          id={titleId}
          className="text-center text-xl leading-tight sm:text-2xl"
        >
          {title}
        </h2>

        {children}
      </div>
    </dialog>
  );
}

export default Modal;
