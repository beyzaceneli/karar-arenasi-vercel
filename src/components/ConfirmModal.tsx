
import { TriangleAlert } from 'lucide-react';

import Modal from './Modal';
import Button from './Button';

interface ConfirmModalProps {
  isOpen: boolean;
  title: string;
  description: string;
  confirmText?: string;
  cancelText?: string;
  onConfirm: () => void;
  onCancel: () => void;
}

function ConfirmModal({
  isOpen,
  title,
  description,
  confirmText = 'Onayla',
  cancelText = 'Vazgeç',
  onConfirm,
  onCancel,
}: ConfirmModalProps) {
  return (
    <Modal
      isOpen={isOpen}
      title={title}
      onClose={onCancel}
    >
      <div className="flex flex-col items-center gap-4">
        <div
          className="
            flex size-16 items-center
            justify-center rounded-2xl
            border-2 border-dark
            bg-soft-yellow shadow-brutal-sm
          "
        >
          <TriangleAlert
            size={32}
            aria-hidden="true"
          />
        </div>

        <p className="wrap-anywhere text-center text-sm leading-relaxed text-muted sm:text-base">
          {description}
        </p>
      </div>

      <div className="flex flex-col gap-3">
        <Button
          autoFocus
          fullWidth
          size="lg"
          onClick={onCancel}
        >
          {cancelText}
        </Button>

        <Button
          variant="danger"
          fullWidth
          size="lg"
          onClick={onConfirm}
        >
          {confirmText}
        </Button>
      </div>
    </Modal>
  );
}

export default ConfirmModal;
