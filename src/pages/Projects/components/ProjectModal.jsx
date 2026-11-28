import React, { useState, useEffect } from 'react';
import { X, FolderKanban, Calendar, AlertCircle } from 'lucide-react';
import { Button } from '../../../components/common/Button/Button';
import { PROJECT_STATUSES, PROJECT_COLORS } from '../utils/projectsStorage';

const ProjectModalInner = ({ onClose, onSave, projectToEdit }) => {
  const [name, setName] = useState(projectToEdit?.name || '');
  const [description, setDescription] = useState(projectToEdit?.description || '');
  const [startDate, setStartDate] = useState(projectToEdit?.startDate || '');
  const [deadline, setDeadline] = useState(projectToEdit?.deadline || '');
  const [status, setStatus] = useState(projectToEdit?.status || 'Active');
  const [priority, setPriority] = useState(projectToEdit?.priority || 'High');
  const [color, setColor] = useState(projectToEdit?.color || PROJECT_COLORS[0]);
  const [budgetHours, setBudgetHours] = useState(projectToEdit?.budgetHours || 40);
  const [notes, setNotes] = useState(projectToEdit?.notes || '');
  const [error, setError] = useState('');

  const isEditing = Boolean(projectToEdit);

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!name.trim()) {
      setError('Project name is required.');
      return;
    }

    onSave({
      name: name.trim(),
      description: description.trim(),
      startDate,
      deadline,
      status,
      priority,
      color,
      budgetHours: Number(budgetHours) || 0,
      notes: notes.trim(),
    });
  };

  return (
    <div className="project-modal-card" onClick={(e) => e.stopPropagation()}>
      <div className="project-modal-header">
        <div className="project-modal-header-left">
          <div
            className="project-modal-icon-wrap"
            style={{ backgroundColor: `${color}25`, color }}
          >
            <FolderKanban size={18} />
          </div>
          <div>
            <h3 className="project-modal-title">
              {isEditing ? 'Edit Project' : 'Create New Project'}
            </h3>
            <p className="project-modal-subtitle">
              {isEditing
                ? 'Update timeline, goals and allocated hours.'
                : 'Organize related tasks and track overall delivery progress.'}
            </p>
          </div>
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

      <form onSubmit={handleSubmit} className="project-modal-form">
        {/* Project Name */}
        <div className="modal-field">
          <label className="modal-label" htmlFor="project-name-input">
            Project Name <span className="modal-required-mark">*</span>
          </label>
          <input
            id="project-name-input"
            type="text"
            className="modal-input"
            placeholder="e.g. 24horc Core Engine"
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              if (error) setError('');
            }}
            autoFocus
          />
        </div>

        {/* Description */}
        <div className="modal-field">
          <label className="modal-label" htmlFor="project-desc-input">
            Description
          </label>
          <textarea
            id="project-desc-input"
            className="modal-textarea"
            placeholder="Key deliverables and scope of work..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={2}
          />
        </div>

        {/* Status, Priority & Budget Grid */}
        <div className="modal-grid-3col">
          <div className="modal-field">
            <label className="modal-label" htmlFor="project-status-select">
              Status
            </label>
            <select
              id="project-status-select"
              className="modal-select"
              value={status}
              onChange={(e) => setStatus(e.target.value)}
            >
              {Object.keys(PROJECT_STATUSES).map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
          </div>

          <div className="modal-field">
            <label className="modal-label" htmlFor="project-priority-select">
              Priority
            </label>
            <select
              id="project-priority-select"
              className="modal-select"
              value={priority}
              onChange={(e) => setPriority(e.target.value)}
            >
              <option value="High">High</option>
              <option value="Medium">Medium</option>
              <option value="Low">Low</option>
            </select>
          </div>

          <div className="modal-field">
            <label className="modal-label" htmlFor="project-budget-input">
              Budget Hours
            </label>
            <input
              id="project-budget-input"
              type="number"
              min="0"
              className="modal-input"
              value={budgetHours}
              onChange={(e) => setBudgetHours(e.target.value)}
            />
          </div>
        </div>

        {/* Dates Grid */}
        <div className="modal-grid-2col">
          <div className="modal-field">
            <label className="modal-label" htmlFor="project-start-date">
              Start Date
            </label>
            <div className="modal-input-icon-wrap">
              <Calendar size={14} className="input-field-icon" />
              <input
                id="project-start-date"
                type="date"
                className="modal-input has-icon"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
              />
            </div>
          </div>

          <div className="modal-field">
            <label className="modal-label" htmlFor="project-deadline-date">
              Deadline Target
            </label>
            <div className="modal-input-icon-wrap">
              <Calendar size={14} className="input-field-icon" />
              <input
                id="project-deadline-date"
                type="date"
                className="modal-input has-icon"
                value={deadline}
                onChange={(e) => setDeadline(e.target.value)}
              />
            </div>
          </div>
        </div>

        {/* Accent Color Selection */}
        <div className="modal-field">
          <label className="modal-label">Accent Theme Color</label>
          <div className="project-color-row">
            {PROJECT_COLORS.map((c) => (
              <button
                key={c}
                type="button"
                className={`project-color-circle ${color === c ? 'selected' : ''}`}
                style={{ backgroundColor: c }}
                onClick={() => setColor(c)}
                aria-label={`Select color ${c}`}
              />
            ))}
          </div>
        </div>

        {/* Notes */}
        <div className="modal-field">
          <label className="modal-label" htmlFor="project-notes-input">
            Strategic Notes
          </label>
          <textarea
            id="project-notes-input"
            className="modal-textarea"
            placeholder="Milestone checkpoints, technical dependencies..."
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            rows={2}
          />
        </div>

        {error && (
          <div className="project-error-banner" role="alert">
            <AlertCircle size={15} />
            <span>{error}</span>
          </div>
        )}

        <div className="project-modal-footer">
          <Button type="button" variant="ghost" size="md" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" variant="primary" size="md">
            {isEditing ? 'Save Changes' : 'Create Project'}
          </Button>
        </div>
      </form>
    </div>
  );
};

export const ProjectModal = ({ isOpen, onClose, onSave, projectToEdit = null }) => {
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
    <div className="project-modal-overlay" onClick={onClose} role="dialog" aria-modal="true">
      <ProjectModalInner
        key={projectToEdit?.id || 'new-project'}
        onClose={onClose}
        onSave={onSave}
        projectToEdit={projectToEdit}
      />
    </div>
  );
};

export default ProjectModal;
