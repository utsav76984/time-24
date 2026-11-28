import React, { useState, useEffect } from 'react';
import { X, Calendar, Clock, FolderKanban, AlertCircle } from 'lucide-react';
import { Button } from '../../../components/common/Button/Button';
import { Badge } from '../../../components/common/Badge/Badge';
import { getTodayString } from '../utils/taskStorage';

const TaskModalInner = ({
  onClose,
  onSave,
  taskToEdit,
  availableProjects,
}) => {
  const isCustomExisting =
    taskToEdit?.project && !availableProjects.includes(taskToEdit.project);

  const [title, setTitle] = useState(taskToEdit?.title || '');
  const [description, setDescription] = useState(taskToEdit?.description || '');
  const [priority, setPriority] = useState(taskToEdit?.priority || 'Medium');
  const [dueDate, setDueDate] = useState(taskToEdit?.dueDate || getTodayString());
  const [dueTime, setDueTime] = useState(taskToEdit?.dueTime || '');
  const [project, setProject] = useState(
    isCustomExisting
      ? '__custom__'
      : taskToEdit?.project || availableProjects[0] || '24horc Core'
  );
  const [customProject, setCustomProject] = useState(
    isCustomExisting ? taskToEdit.project : ''
  );
  const [isCustomProject, setIsCustomProject] = useState(Boolean(isCustomExisting));
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title.trim()) {
      setError('Task title is required.');
      return;
    }

    const finalProject = isCustomProject
      ? customProject.trim() || 'General'
      : project;

    const taskData = {
      title: title.trim(),
      description: description.trim(),
      priority,
      dueDate,
      dueTime,
      project: finalProject,
    };

    onSave(taskData);
  };

  const handleProjectSelect = (e) => {
    const val = e.target.value;
    if (val === '__custom__') {
      setIsCustomProject(true);
      setProject('__custom__');
    } else {
      setIsCustomProject(false);
      setProject(val);
    }
  };

  return (
    <div className="task-modal-card" onClick={(e) => e.stopPropagation()}>
      {/* Modal Header */}
      <div className="task-modal-header">
        <div className="modal-header-left">
          <Badge variant="violet" size="sm" dot>
            {taskToEdit ? 'Edit Mode' : 'New Task'}
          </Badge>
          <h2 className="modal-title">
            {taskToEdit ? 'Edit Task Details' : 'Create New Priority Task'}
          </h2>
        </div>
        <button
          type="button"
          className="modal-close-btn"
          onClick={onClose}
          aria-label="Close modal"
        >
          <X size={18} />
        </button>
      </div>

      {/* Error alert banner */}
      {error && (
        <div className="modal-error-banner" role="alert">
          <AlertCircle size={15} className="shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Modal Form */}
      <form onSubmit={handleSubmit} className="task-modal-form">
        {/* Task Title (Required) */}
        <div className="modal-field">
          <label htmlFor="task-title" className="modal-label">
            Task Title <span className="modal-required-mark">*</span>
          </label>
          <input
            id="task-title"
            type="text"
            value={title}
            onChange={(e) => {
              setTitle(e.target.value);
              if (error) setError('');
            }}
            placeholder="e.g., Audit deep focus weekly sprint velocity"
            className="modal-input"
            autoFocus
            required
          />
        </div>

        {/* Description */}
        <div className="modal-field">
          <label htmlFor="task-desc" className="modal-label">
            Description <span className="modal-optional-mark">(Optional)</span>
          </label>
          <textarea
            id="task-desc"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Add key context, acceptance criteria or actionable steps..."
            rows={3}
            className="modal-textarea"
          />
        </div>

        {/* Priority Selection */}
        <div className="modal-field">
          <label className="modal-label">Priority Level</label>
          <div className="priority-pills-row">
            <button
              type="button"
              className={`priority-pill pill-high ${priority === 'High' ? 'selected' : ''}`}
              onClick={() => setPriority('High')}
            >
              <span className="priority-indicator dot-high" />
              <span>High</span>
            </button>
            <button
              type="button"
              className={`priority-pill pill-medium ${priority === 'Medium' ? 'selected' : ''}`}
              onClick={() => setPriority('Medium')}
            >
              <span className="priority-indicator dot-medium" />
              <span>Medium</span>
            </button>
            <button
              type="button"
              className={`priority-pill pill-low ${priority === 'Low' ? 'selected' : ''}`}
              onClick={() => setPriority('Low')}
            >
              <span className="priority-indicator dot-low" />
              <span>Low</span>
            </button>
          </div>
        </div>

        {/* Due Date & Time (2 Columns) */}
        <div className="modal-grid-two">
          <div className="modal-field">
            <label htmlFor="task-due-date" className="modal-label">
              Due Date
            </label>
            <div className="modal-input-icon-wrap">
              <Calendar size={15} className="input-field-icon" />
              <input
                id="task-due-date"
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="modal-input has-icon"
              />
            </div>
          </div>

          <div className="modal-field">
            <label htmlFor="task-due-time" className="modal-label">
              Due Time <span className="modal-optional-mark">(Optional)</span>
            </label>
            <div className="modal-input-icon-wrap">
              <Clock size={15} className="input-field-icon" />
              <input
                id="task-due-time"
                type="time"
                value={dueTime}
                onChange={(e) => setDueTime(e.target.value)}
                className="modal-input has-icon"
              />
            </div>
          </div>
        </div>

        {/* Project / Category */}
        <div className="modal-field">
          <label htmlFor="task-project" className="modal-label">
            Project Category
          </label>
          <div className="modal-input-icon-wrap">
            <FolderKanban size={15} className="input-field-icon" />
            <select
              id="task-project"
              value={project}
              onChange={handleProjectSelect}
              className="modal-select has-icon"
            >
              {availableProjects.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
              <option value="__custom__">+ Custom Project...</option>
            </select>
          </div>

          {isCustomProject && (
            <input
              type="text"
              value={customProject}
              onChange={(e) => setCustomProject(e.target.value)}
              placeholder="Enter custom project name..."
              className="modal-input custom-project-input"
              autoFocus
            />
          )}
        </div>

        {/* Modal Footer Actions */}
        <div className="task-modal-footer">
          <Button type="button" variant="ghost" size="md" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" variant="primary" size="md">
            {taskToEdit ? 'Save Changes' : 'Create Task'}
          </Button>
        </div>
      </form>
    </div>
  );
};

export const TaskModal = ({
  isOpen,
  onClose,
  onSave,
  taskToEdit = null,
  availableProjects = [],
}) => {
  // Handle escape key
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
    <div className="task-modal-overlay" onClick={onClose} role="dialog" aria-modal="true">
      <TaskModalInner
        key={taskToEdit?.id || 'new-task'}
        onClose={onClose}
        onSave={onSave}
        taskToEdit={taskToEdit}
        availableProjects={availableProjects}
      />
    </div>
  );
};

