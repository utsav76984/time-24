import React, { useEffect } from 'react';
import { AlertTriangle, X } from 'lucide-react';
import { Button } from '../../../components/common/Button/Button';

export const DeleteProjectModal = ({
  isOpen,
  onClose,
  onConfirm,
  projectName,
  taskCount = 0,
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
      className="project-modal-overlay"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      <div
        className="project-delete-modal-card"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="project-delete-modal-header">
          <div className="project-delete-icon-wrap">
            <AlertTriangle size={20} className="project-delete-icon" />
          </div>
          <button
            type="button"
            className="project-modal-close-btn"
            onClick={onClose}
            aria-label="Close modal"
          >
            <X size={18} />
          </button>
        </div>

        <div className="project-delete-modal-body">
          <h3 className="project-delete-modal-title">Delete Project?</h3>
          <p className="project-delete-modal-text">
            Are you sure you want to delete <strong className="text-white">"{projectName}"</strong>?
          </p>
          <div className="project-delete-notice">
            <strong>Task Preservation Guarantee:</strong> The {taskCount} {taskCount === 1 ? 'task' : 'tasks'} linked to this project will <em>not</em> be deleted. They will remain safely in your workspace and be reassigned to "General".
          </div>
        </div>

        <div className="project-delete-modal-footer">
          <Button type="button" variant="ghost" size="md" onClick={onClose}>
            Cancel
          </Button>
          <Button type="button" variant="danger" size="md" onClick={onConfirm}>
            Delete Project
          </Button>
        </div>
      </div>
    </div>
  );
};

export default DeleteProjectModal;
