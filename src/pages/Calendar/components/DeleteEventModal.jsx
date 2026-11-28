import React, { useEffect } from 'react';
import { AlertTriangle, X } from 'lucide-react';
import { Button } from '../../../components/common/Button/Button';

export const DeleteEventModal = ({
  isOpen,
  onClose,
  onConfirm,
  eventTitle,
  eventDate,
  eventTime,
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
      className="calendar-modal-overlay"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      <div
        className="calendar-delete-modal-card"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="calendar-delete-modal-header">
          <div className="calendar-delete-icon-wrap">
            <AlertTriangle size={20} className="calendar-delete-icon" />
          </div>
          <button
            type="button"
            className="calendar-modal-close-btn"
            onClick={onClose}
            aria-label="Close modal"
          >
            <X size={18} />
          </button>
        </div>

        <div className="calendar-delete-modal-body">
          <h3 className="calendar-delete-modal-title">Delete Event?</h3>
          <p className="calendar-delete-modal-text">
            Are you sure you want to delete{' '}
            <strong className="text-white">"{eventTitle}"</strong>
            {eventDate ? ` scheduled for ${eventDate}` : ''}
            {eventTime ? ` at ${eventTime}` : ''}? This event will be removed from your calendar.
          </p>
        </div>

        <div className="calendar-delete-modal-footer">
          <Button type="button" variant="ghost" size="md" onClick={onClose}>
            Cancel
          </Button>
          <Button type="button" variant="danger" size="md" onClick={onConfirm}>
            Delete Event
          </Button>
        </div>
      </div>
    </div>
  );
};

export default DeleteEventModal;
