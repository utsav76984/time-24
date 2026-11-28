import React, { useState, useEffect } from 'react';
import { X, Calendar, Clock, AlertCircle, Trash2, Tag, Flag } from 'lucide-react';
import { Button } from '../../../components/common/Button/Button';
import { EVENT_CATEGORIES, PRIORITY_CONFIG } from '../utils/calendarStorage';

const EventModalInner = ({
  onClose,
  onSave,
  onDelete,
  eventToEdit,
  defaultDate,
}) => {
  const [title, setTitle] = useState(eventToEdit?.title || '');
  const [description, setDescription] = useState(eventToEdit?.description || '');
  const [date, setDate] = useState(eventToEdit?.date || defaultDate);
  const [startTime, setStartTime] = useState(eventToEdit?.startTime || '09:00');
  const [endTime, setEndTime] = useState(eventToEdit?.endTime || '10:00');
  const [category, setCategory] = useState(eventToEdit?.category || 'Meeting');
  const [priority, setPriority] = useState(eventToEdit?.priority || 'Medium');
  const [error, setError] = useState('');

  const isEditing = Boolean(eventToEdit);

  const handleSubmit = (e) => {
    e.preventDefault();

    // 1. Title validation
    if (!title.trim()) {
      setError('Event title is required.');
      return;
    }

    // 2. Date validation
    if (!date) {
      setError('Event date is required.');
      return;
    }

    // 3. Time comparison validation if both exist
    if (startTime && endTime) {
      const [sh, sm] = startTime.split(':').map(Number);
      const [eh, em] = endTime.split(':').map(Number);
      const startMins = sh * 60 + sm;
      const endMins = eh * 60 + em;

      if (startMins > endMins) {
        setError('Start time cannot be after end time.');
        return;
      }
    }

    setError('');
    onSave({
      title: title.trim(),
      description: description.trim(),
      date,
      startTime,
      endTime,
      category,
      priority,
    });
  };

  return (
    <div className="calendar-modal-card" onClick={(e) => e.stopPropagation()}>
      {/* Modal Header */}
      <div className="calendar-modal-header">
        <div className="calendar-modal-header-left">
          <div className="calendar-modal-icon-wrap">
            <Calendar size={18} />
          </div>
          <div>
            <h3 className="calendar-modal-title">
              {isEditing ? 'Edit Calendar Event' : 'Add New Event'}
            </h3>
            <p className="calendar-modal-subtitle">
              {isEditing
                ? 'Update event details and schedule timing.'
                : 'Plan an appointment, meeting or milestone.'}
            </p>
          </div>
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

      {/* Modal Form */}
      <form onSubmit={handleSubmit} className="calendar-modal-form">
        {/* Title Field */}
        <div className="modal-field">
          <label className="modal-label" htmlFor="calendar-event-title">
            Event Title <span className="modal-required-mark">*</span>
          </label>
          <input
            id="calendar-event-title"
            type="text"
            className="modal-input"
            placeholder="e.g. Sprint Architecture Sync"
            value={title}
            onChange={(e) => {
              setTitle(e.target.value);
              if (error) setError('');
            }}
            autoFocus
          />
        </div>

        {/* Category Selection */}
        <div className="modal-field">
          <label className="modal-label">
            <Tag size={12} style={{ display: 'inline', marginRight: '4px' }} />
            Category
          </label>
          <div className="calendar-category-pills">
            {Object.keys(EVENT_CATEGORIES).map((catKey) => {
              const cat = EVENT_CATEGORIES[catKey];
              const isSelected = category === catKey;
              return (
                <button
                  key={catKey}
                  type="button"
                  className={`calendar-category-pill ${isSelected ? 'selected' : ''}`}
                  style={
                    isSelected
                      ? {
                          backgroundColor: cat.bgSubtle,
                          borderColor: cat.color,
                          color: '#FFFFFF',
                        }
                      : {}
                  }
                  onClick={() => setCategory(catKey)}
                >
                  <span
                    className="calendar-cat-dot"
                    style={{ backgroundColor: cat.color }}
                  />
                  <span>{cat.name}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Priority Selection */}
        <div className="modal-field">
          <label className="modal-label">
            <Flag size={12} style={{ display: 'inline', marginRight: '4px' }} />
            Priority Level
          </label>
          <div className="calendar-priority-pills">
            {Object.keys(PRIORITY_CONFIG).map((pKey) => {
              const pConfig = PRIORITY_CONFIG[pKey];
              const isSelected = priority === pKey;
              return (
                <button
                  key={pKey}
                  type="button"
                  className={`calendar-priority-pill ${isSelected ? 'selected' : ''}`}
                  style={
                    isSelected
                      ? {
                          backgroundColor: pConfig.bg,
                          borderColor: pConfig.color,
                          color: pConfig.color,
                        }
                      : {}
                  }
                  onClick={() => setPriority(pKey)}
                >
                  <span
                    className="calendar-p-dot"
                    style={{ backgroundColor: pConfig.color }}
                  />
                  <span>{pConfig.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Date and Time Grid */}
        <div className="modal-grid-3col">
          <div className="modal-field">
            <label className="modal-label" htmlFor="calendar-event-date">
              Date <span className="modal-required-mark">*</span>
            </label>
            <div className="modal-input-icon-wrap">
              <Calendar size={14} className="input-field-icon" />
              <input
                id="calendar-event-date"
                type="date"
                className="modal-input has-icon"
                value={date}
                onChange={(e) => setDate(e.target.value)}
              />
            </div>
          </div>

          <div className="modal-field">
            <label className="modal-label" htmlFor="calendar-event-start-time">
              Start Time
            </label>
            <div className="modal-input-icon-wrap">
              <Clock size={14} className="input-field-icon" />
              <input
                id="calendar-event-start-time"
                type="time"
                className="modal-input has-icon"
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
              />
            </div>
          </div>

          <div className="modal-field">
            <label className="modal-label" htmlFor="calendar-event-end-time">
              End Time
            </label>
            <div className="modal-input-icon-wrap">
              <Clock size={14} className="input-field-icon" />
              <input
                id="calendar-event-end-time"
                type="time"
                className="modal-input has-icon"
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
              />
            </div>
          </div>
        </div>

        {/* Description Field */}
        <div className="modal-field">
          <label className="modal-label" htmlFor="calendar-event-desc">
            Description <span className="modal-optional-mark">(optional)</span>
          </label>
          <textarea
            id="calendar-event-desc"
            className="modal-textarea"
            placeholder="Add context, meeting links, or agenda items..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={3}
          />
        </div>

        {/* Error Banner */}
        {error && (
          <div className="calendar-error-banner" role="alert">
            <AlertCircle size={15} />
            <span>{error}</span>
          </div>
        )}

        {/* Modal Footer */}
        <div className="calendar-modal-footer">
          {isEditing && onDelete ? (
            <Button
              type="button"
              variant="danger"
              size="md"
              icon={<Trash2 size={16} />}
              onClick={() => onDelete(eventToEdit)}
            >
              Delete
            </Button>
          ) : (
            <div />
          )}

          <div className="calendar-modal-actions-right">
            <Button type="button" variant="ghost" size="md" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" size="md">
              {isEditing ? 'Save Changes' : 'Create Event'}
            </Button>
          </div>
        </div>
      </form>
    </div>
  );
};

export const EventModal = ({
  isOpen,
  onClose,
  onSave,
  onDelete,
  eventToEdit = null,
  defaultDate,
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
    <div className="calendar-modal-overlay" onClick={onClose} role="dialog" aria-modal="true">
      <EventModalInner
        key={eventToEdit?.id || 'new-event'}
        onClose={onClose}
        onSave={onSave}
        onDelete={onDelete}
        eventToEdit={eventToEdit}
        defaultDate={defaultDate}
      />
    </div>
  );
};

export default EventModal;
