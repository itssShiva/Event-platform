import { Loader2 } from 'lucide-react';
import { btnDanger, btnSecondary } from '../lib/styles';
import Modal from './Modal';

export default function ConfirmDialog({
    open,
    title,
    description,
    confirmLabel = 'Confirm',
    onConfirm,
    onClose,
    loading = false,
    danger = true,
}) {
    return (
        <Modal
            open={open}
            onClose={onClose}
            title={title}
            description={description}
            size="sm"
            footer={
                <>
                    <button
                        type="button"
                        onClick={onClose}
                        className={btnSecondary}
                        disabled={loading}
                    >
                        Cancel
                    </button>
                    <button
                        type="button"
                        onClick={onConfirm}
                        className={danger ? btnDanger : btnSecondary}
                        disabled={loading}
                    >
                        {loading && <Loader2 className="h-4 w-4 animate-spin" />}
                        {confirmLabel}
                    </button>
                </>
            }
        >
            <p className="text-sm text-slate-600">
                This action cannot be undone.
            </p>
        </Modal>
    );
}
