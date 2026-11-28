import React, { useState, useEffect } from 'react';
import { AlertTriangle, X } from 'lucide-react';
import { Button } from '../../../components/common/Button/Button';

export const ClearDataModal = ({ isOpen, onClose, onConfirmClear }) => {
  const [confirmationInput, setConfirmationInput] = useState('');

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

  const isConfirmed = confirmationInput.trim().toUpperCase() === 'CLEAR';

  return (
    <div className="settings-modal-overlay" onClick={onClose} role="dialog" aria-modal="true">
      <div className="settings-delete-modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="settings-delete-modal-header">
          <div className="settings-delete-icon-wrap">
            <AlertTriangle size={20} className="settings-delete-icon" />
          </div>
          <button type="button" className="settings-modal-close-btn" onClick={onClose} aria-label="Close modal">
            <X size={18} />
          </button>
        </div>

        <div className="settings-delete-modal-body">
          <h3 className="settings-delete-modal-title">Clear All Application Data?</h3>
          <p className="settings-delete-modal-text">
            This destructive operation will permanently erase all locally stored tasks, 24-hour planner schedules, calendar events, focus session logs, and personal projects.
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', marginTop: '8px' }}>
            <label style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-secondary)' }} htmlFor="clear-confirm-input">
              Type <strong style={{ color: '#EF4444' }}>CLEAR</strong> to confirm:
            </label>
            <input
              id="clear-confirm-input"
              type="text"
              className="settings-input"
              placeholder="CLEAR"
              value={confirmationInput}
              onChange={(e) => setConfirmationInput(e.target.value)}
              autoFocus
            />
          </div>
        </div>

        <div className="settings-delete-modal-footer">
          <Button type="button" variant="ghost" size="md" onClick={onClose}>
            Cancel
          </Button>
          <Button
            type="button"
            variant="danger"
            size="md"
            disabled={!isConfirmed}
            onClick={onConfirmClear}
          >
            Permanently Clear Data
          </Button>
        </div>
      </div>
    </div>
  );
};

export default ClearDataModal;
