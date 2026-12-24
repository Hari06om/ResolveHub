import { TriangleAlert } from 'lucide-react';
import Button from './Button.jsx';
import Modal from './Modal.jsx';

/** Confirms destructive or high-impact actions (deactivate, close, reassign…). */
export default function ConfirmDialog({
  open,
  onClose,
  onConfirm,
  title,
  message,
  confirmLabel = 'Confirm',
  tone = 'danger',
  loading = false,
  children,
}) {
  return (
    <Modal
      open={open}
      onClose={loading ? () => {} : onClose}
      title={title}
      size="sm"
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={loading}>
            Cancel
          </Button>
          <Button variant={tone === 'danger' ? 'danger' : 'primary'} onClick={onConfirm} loading={loading} data-autofocus>
            {confirmLabel}
          </Button>
        </>
      }
    >
      <div className="flex gap-3">
        {tone === 'danger' && (
          <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-[#fbe4d8] text-danger">
            <TriangleAlert className="size-5" aria-hidden />
          </span>
        )}
        <div className="space-y-3 text-sm text-ink/70">
          {message && <p>{message}</p>}
          {children}
        </div>
      </div>
    </Modal>
  );
}
