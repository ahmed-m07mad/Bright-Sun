import { useEffect } from 'react';
import { useApp } from '../context/AppContext';

export default function ConfirmModal({
  isOpen,
  title,
  message,
  confirmLabel,
  loading = false,
  onConfirm,
  onCancel
}) {
  const { dict } = useApp();

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape' && !loading) onCancel();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, loading, onCancel]);

  if (!isOpen) return null;

  return (
    <div
      className="modal-backdrop open"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirmModalTitle"
      onClick={(e) => {
        if (e.target === e.currentTarget && !loading) onCancel();
      }}
    >
      <div className="modal-dialog confirm-dialog">
        <button
          type="button"
          className="modal-close"
          onClick={onCancel}
          disabled={loading}
          aria-label="Close"
        >
          &times;
        </button>

        <div className="confirm-icon-wrap" aria-hidden="true">
          <svg
            width="26"
            height="26"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <polyline points="3 6 5 6 21 6" />
            <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
            <path d="M10 11v6" />
            <path d="M14 11v6" />
            <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
          </svg>
        </div>

        <h2 className="confirm-title" id="confirmModalTitle">
          {title}
        </h2>
        <p className="confirm-message">{message}</p>

        <div className="confirm-actions">
          <button
            type="button"
            className="btn-ghost"
            onClick={onCancel}
            disabled={loading}
          >
            {dict.admin.cancelBtn}
          </button>
          <button
            type="button"
            className="btn-danger-solid"
            onClick={onConfirm}
            disabled={loading}
          >
            {loading ? dict.admin.deletingBtn : confirmLabel || dict.admin.deleteBtn}
          </button>
        </div>
      </div>
    </div>
  );
}
