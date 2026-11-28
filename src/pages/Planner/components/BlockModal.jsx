import React, { useState, useEffect } from 'react';
import { X, Calendar, Clock, AlertCircle } from 'lucide-react';
import { Button } from '../../../components/common/Button/Button';
import { Badge } from '../../../components/common/Badge/Badge';
import {
  PLANNER_CATEGORIES,
  timeToMinutes,
  calculateDuration,
  checkBlockOverlap,
} from '../utils/plannerStorage';

const BlockModalInner = ({
  onClose,
  onSave,
  blockToEdit,
  currentDate,
  existingBlocks,
}) => {
  const [title, setTitle] = useState(blockToEdit?.title || '');
  const [category, setCategory] = useState(blockToEdit?.category || 'Deep Work');
  const [date, setDate] = useState(blockToEdit?.date || currentDate);
  const [startTime, setStartTime] = useState(blockToEdit?.startTime || '09:00');
  const [endTime, setEndTime] = useState(blockToEdit?.endTime || '11:00');
  const [description, setDescription] = useState(blockToEdit?.description || '');
  const [error, setError] = useState('');

  const currentDuration = calculateDuration(startTime, endTime);

  const handleSubmit = (e) => {
    e.preventDefault();

    // 1. Title validation
    if (!title.trim()) {
      setError('Block title is required.');
      return;
    }

    // 2. Start time before end time validation
    const startMins = timeToMinutes(startTime);
    const endMins = timeToMinutes(endTime);

    if (startMins >= endMins) {
      setError('Start time must be strictly before end time.');
      return;
    }

    // 3. Overlap collision validation
    const candidate = {
      date,
      startTime,
      endTime,
    };

    const overlapResult = checkBlockOverlap(
      candidate,
      existingBlocks,
      blockToEdit?.id || null
    );

    if (overlapResult.hasOverlap) {
      const conflict = overlapResult.conflictingBlock;
      setError(
        `Time block overlaps with existing block "${conflict.title}" (${conflict.startTime} – ${conflict.endTime}).`
      );
      return;
    }

    // Passed validation
    onSave({
      title: title.trim(),
      category,
      date,
      startTime,
      endTime,
      description: description.trim(),
    });
  };

  return (
    <div className="planner-modal-card" onClick={(e) => e.stopPropagation()}>
      {/* Modal Header */}
      <div className="planner-modal-header">
        <div className="modal-header-left">
          <Badge variant="violet" size="sm" dot>
            {blockToEdit ? 'Edit Block' : 'New Time Block'}
          </Badge>
          <h2 className="modal-title">
            {blockToEdit ? 'Edit 24-Hour Time Block' : 'Schedule 24-Hour Time Block'}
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

      {/* Form */}
      <form onSubmit={handleSubmit} className="planner-modal-form">
        {/* Block Title */}
        <div className="modal-field">
          <label htmlFor="block-title" className="modal-label">
            Block Title <span className="modal-required-mark">*</span>
          </label>
          <input
            id="block-title"
            type="text"
            value={title}
            onChange={(e) => {
              setTitle(e.target.value);
              if (error) setError('');
            }}
            placeholder="e.g., Deep Focus: Architecture Sprint"
            className="modal-input"
            autoFocus
            required
          />
        </div>

        {/* Category Selection */}
        <div className="modal-field">
          <label className="modal-label">Activity Category</label>
          <div className="category-chips-grid">
            {Object.keys(PLANNER_CATEGORIES).map((catKey) => {
              const catConfig = PLANNER_CATEGORIES[catKey];
              const isSelected = category === catKey;

              return (
                <button
                  key={catKey}
                  type="button"
                  className={`category-chip-btn ${isSelected ? 'selected' : ''}`}
                  onClick={() => setCategory(catKey)}
                  style={{
                    borderColor: isSelected ? catConfig.color : undefined,
                    background: isSelected ? catConfig.bgSubtle : undefined,
                  }}
                >
                  <span
                    className="category-chip-dot"
                    style={{ backgroundColor: catConfig.color }}
                  />
                  <span
                    className="category-chip-text"
                    style={{ color: isSelected ? catConfig.textColor : undefined }}
                  >
                    {catConfig.name}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Date Selector */}
        <div className="modal-field">
          <label htmlFor="block-date" className="modal-label">
            Scheduled Date
          </label>
          <div className="modal-input-icon-wrap">
            <Calendar size={15} className="input-field-icon" />
            <input
              id="block-date"
              type="date"
              value={date}
              onChange={(e) => {
                setDate(e.target.value);
                if (error) setError('');
              }}
              className="modal-input has-icon"
              required
            />
          </div>
        </div>

        {/* Start Time & End Time */}
        <div className="modal-grid-two">
          <div className="modal-field">
            <div className="time-label-row">
              <label htmlFor="block-start-time" className="modal-label">
                Start Time
              </label>
            </div>
            <div className="modal-input-icon-wrap">
              <Clock size={15} className="input-field-icon" />
              <input
                id="block-start-time"
                type="time"
                value={startTime}
                onChange={(e) => {
                  setStartTime(e.target.value);
                  if (error) setError('');
                }}
                className="modal-input has-icon"
                required
              />
            </div>
          </div>

          <div className="modal-field">
            <div className="time-label-row">
              <label htmlFor="block-end-time" className="modal-label">
                End Time
              </label>
              <span className="duration-preview-pill font-mono">
                {currentDuration.formatted}
              </span>
            </div>
            <div className="modal-input-icon-wrap">
              <Clock size={15} className="input-field-icon" />
              <input
                id="block-end-time"
                type="time"
                value={endTime}
                onChange={(e) => {
                  setEndTime(e.target.value);
                  if (error) setError('');
                }}
                className="modal-input has-icon"
                required
              />
            </div>
          </div>
        </div>

        {/* Description */}
        <div className="modal-field">
          <label htmlFor="block-desc" className="modal-label">
            Description <span className="modal-optional-mark">(Optional)</span>
          </label>
          <textarea
            id="block-desc"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Add key goals, sprint objectives or context for this interval..."
            rows={3}
            className="modal-textarea"
          />
        </div>

        {/* Modal Footer Actions */}
        <div className="planner-modal-footer">
          <Button type="button" variant="ghost" size="md" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" variant="primary" size="md">
            {blockToEdit ? 'Save Changes' : 'Add Time Block'}
          </Button>
        </div>
      </form>
    </div>
  );
};

export const BlockModal = ({
  isOpen,
  onClose,
  onSave,
  blockToEdit = null,
  currentDate,
  existingBlocks = [],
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
    <div className="planner-modal-overlay" onClick={onClose} role="dialog" aria-modal="true">
      <BlockModalInner
        key={blockToEdit?.id || 'new-block'}
        onClose={onClose}
        onSave={onSave}
        blockToEdit={blockToEdit}
        currentDate={currentDate}
        existingBlocks={existingBlocks}
      />
    </div>
  );
};
