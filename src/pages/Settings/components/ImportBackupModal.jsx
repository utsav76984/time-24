import React, { useState, useEffect } from 'react';
import { Upload, X, CheckCircle2, AlertCircle } from 'lucide-react';
import { Button } from '../../../components/common/Button/Button';
import { validateBackupFile } from '../utils/settingsStorage';

export const ImportBackupModal = ({ isOpen, onClose, onApplyImport }) => {
  const [fileName, setFileName] = useState('');
  const [validationResult, setValidationResult] = useState(null);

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

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setFileName(file.name);
    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target?.result;
      if (typeof text === 'string') {
        const result = validateBackupFile(text);
        setValidationResult(result);
      }
    };
    reader.readAsText(file);
  };

  const handleConfirm = () => {
    if (validationResult?.isValid && validationResult.data) {
      onApplyImport(validationResult.data);
    }
  };

  return (
    <div className="settings-modal-overlay" onClick={onClose} role="dialog" aria-modal="true">
      <div className="settings-modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="settings-modal-header">
          <div className="settings-modal-header-left">
            <div className="settings-modal-icon-wrap">
              <Upload size={18} />
            </div>
            <div>
              <h3 className="settings-modal-title">Import 24horc Backup</h3>
              <p className="settings-modal-subtitle">
                Restore tasks, planner blocks, events and sessions from a valid JSON backup.
              </p>
            </div>
          </div>
          <button type="button" className="settings-modal-close-btn" onClick={onClose} aria-label="Close modal">
            <X size={18} />
          </button>
        </div>

        <div className="settings-modal-body">
          {/* File Upload Box */}
          <div className="settings-upload-dropzone">
            <Upload size={28} className="text-violet-400" />
            <span style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-primary)' }}>
              {fileName || 'Choose a 24horc JSON Backup File'}
            </span>
            <input
              type="file"
              accept=".json,application/json"
              className="settings-upload-input"
              onChange={handleFileChange}
            />
          </div>

          {/* Validation Feedback */}
          {validationResult && (
            <div>
              {validationResult.isValid ? (
                <div className="settings-import-summary-box">
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#34D399', fontWeight: 600, fontSize: '13px' }}>
                    <CheckCircle2 size={16} />
                    <span>Backup Verified Successfully</span>
                  </div>
                  <div className="settings-import-grid">
                    <span>Tasks: {validationResult.summary.tasksCount}</span>
                    <span>Planner Blocks: {validationResult.summary.plannerCount}</span>
                    <span>Calendar Events: {validationResult.summary.eventsCount}</span>
                    <span>Focus Sessions: {validationResult.summary.sessionsCount}</span>
                    <span>Projects: {validationResult.summary.projectsCount}</span>
                    <span>Settings: {validationResult.summary.hasSettings ? 'Included' : 'Default'}</span>
                  </div>
                  <p style={{ margin: '8px 0 0 0', fontSize: '11.5px', color: '#FBBF24' }}>
                    Notice: Applying this backup will replace current local records with the imported state.
                  </p>
                </div>
              ) : (
                <div className="settings-error-banner" role="alert">
                  <AlertCircle size={16} />
                  <span>{validationResult.error}</span>
                </div>
              )}
            </div>
          )}
        </div>

        <div className="settings-modal-footer">
          <Button type="button" variant="ghost" size="md" onClick={onClose}>
            Cancel
          </Button>
          <Button
            type="button"
            variant="primary"
            size="md"
            disabled={!validationResult?.isValid}
            onClick={handleConfirm}
          >
            Apply Backup
          </Button>
        </div>
      </div>
    </div>
  );
};

export default ImportBackupModal;
