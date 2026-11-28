import React, { useEffect } from 'react';
import { AlertTriangle, X } from 'lucide-react';
import { Button } from '../../../components/common/Button/Button';

export const DeleteSessionModal = ({
  isOpen,
  onClose,
  onConfirm,
  sessionTitle,
  sessionDuration,
}) => {
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="tracking-modal-overlay"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      <div
        className="tracking-delete-modal-card"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="tracking-delete-modal-header">
          <div className="tracking-delete-icon-wrap">
            <AlertTriangle size={20} className="tracking-delete-icon" />
          </div>
          <button
            type="button"
            className="tracking-modal-close-btn"
            onClick={onClose}
            aria-label="Close modal"
          >
            <X size={18} />
          </button>
        </div>

        <div className="tracking-delete-modal-body">
          <h3 className="tracking-delete-modal-title">Delete Session Record?</h3>
          <p className="tracking-delete-modal-text">
            Are you sure you want to delete session{' '}
            <strong className="text-white">"{sessionTitle}"</strong>
            {sessionDuration ? ` (${sessionDuration})` : ''}? This time log will be permanently removed from your focus history.
          </p>
        </div>

        <div className="tracking-delete-modal-footer">
          <Button type="button" variant="ghost" size="md" onClick={onClose}>
            Cancel
          </Button>
          <Button type="button" variant="danger" size="md" onClick={onConfirm}>
            Delete Session
          </Button>
        </div>
      </div>
    </div>
  );
};

export default DeleteSessionModal;
