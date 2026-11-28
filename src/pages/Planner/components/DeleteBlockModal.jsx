import React, { useEffect } from 'react';
import { AlertTriangle, X } from 'lucide-react';
import { Button } from '../../../components/common/Button/Button';

export const DeleteBlockModal = ({
  isOpen,
  onClose,
  onConfirm,
  blockTitle,
  blockTime,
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
      className="planner-modal-overlay"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      <div
        className="planner-delete-modal-card"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="planner-delete-modal-header">
          <div className="planner-delete-icon-wrap">
            <AlertTriangle size={20} className="planner-delete-icon" />
          </div>
          <button
            type="button"
            className="planner-modal-close-btn"
            onClick={onClose}
            aria-label="Close modal"
          >
            <X size={18} />
          </button>
        </div>

        <div className="planner-delete-modal-body">
          <h3 className="planner-delete-modal-title">Delete Time Block?</h3>
          <p className="planner-delete-modal-text">
            Are you sure you want to delete{' '}
            <strong className="text-white">"{blockTitle}"</strong>
            {blockTime ? ` (${blockTime})` : ''}? This time interval will return
            to available free hours.
          </p>
        </div>

        <div className="planner-delete-modal-footer">
          <Button type="button" variant="ghost" size="md" onClick={onClose}>
            Cancel
          </Button>
          <Button type="button" variant="danger" size="md" onClick={onConfirm}>
            Delete Block
          </Button>
        </div>
      </div>
    </div>
  );
};

export default DeleteBlockModal;
