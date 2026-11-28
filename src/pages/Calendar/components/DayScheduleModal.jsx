import React, { useEffect } from 'react';
import {
  X,
  Calendar,
  Clock,
  Plus,
  ArrowRight,
  CheckCircle2,
  Circle,
  ExternalLink,
  Edit3,
  Layers,
} from 'lucide-react';
import { Button } from '../../../components/common/Button/Button';
import { Badge } from '../../../components/common/Badge/Badge';
import {
  formatDisplayDate,
  EVENT_CATEGORIES,
  PRIORITY_CONFIG,
} from '../utils/calendarStorage';
import { useNavigate } from 'react-router-dom';

export const DayScheduleModal = ({
  isOpen,
  onClose,
  dateStr,
  items = [],
  onAddEvent,
  onEditEvent,
  onToggleTask,
  onSwitchToDayView,
}) => {
  const navigate = useNavigate();

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen || !dateStr) return null;

  const eventCount = items.filter((i) => i.type === 'event').length;
  const taskCount = items.filter((i) => i.type === 'task').length;
  const plannerCount = items.filter((i) => i.type === 'planner').length;

  return (
    <div className="calendar-modal-overlay" onClick={onClose} role="dialog" aria-modal="true">
      <div className="calendar-day-modal-card" onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className="calendar-modal-header">
          <div className="calendar-modal-header-left">
            <div className="calendar-modal-icon-wrap">
              <Calendar size={18} />
            </div>
            <div>
              <h3 className="calendar-modal-title">{formatDisplayDate(dateStr)}</h3>
              <div className="calendar-day-modal-summary-pills">
                <span className="calendar-summary-pill">
                  {eventCount} {eventCount === 1 ? 'event' : 'events'}
                </span>
                <span className="calendar-summary-pill">
                  {taskCount} {taskCount === 1 ? 'task' : 'tasks'}
                </span>
                <span className="calendar-summary-pill">
                  {plannerCount} {plannerCount === 1 ? 'block' : 'blocks'}
                </span>
              </div>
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

        {/* Content Body */}
        <div className="calendar-day-modal-body">
          {items.length === 0 ? (
            <div className="calendar-day-empty-state">
              <Layers size={28} className="text-zinc-500" />
              <p className="calendar-day-empty-title">No activities scheduled</p>
              <p className="calendar-day-empty-desc">
                Your schedule is completely clear for this date.
              </p>
              <Button
                variant="primary"
                size="sm"
                icon={<Plus size={15} />}
                onClick={() => {
                  onClose();
                  onAddEvent(dateStr);
                }}
              >
                Schedule Event
              </Button>
            </div>
          ) : (
            <div className="calendar-day-items-list">
              {items.map((item) => {
                if (item.type === 'event') {
                  const catConfig = EVENT_CATEGORIES[item.category] || EVENT_CATEGORIES.Meeting;
                  const priConfig = PRIORITY_CONFIG[item.priority] || PRIORITY_CONFIG.Medium;

                  return (
                    <div key={item.id} className="calendar-day-item item-event">
                      <div
                        className="calendar-item-strip"
                        style={{ backgroundColor: catConfig.color }}
                      />
                      <div className="calendar-item-main">
                        <div className="calendar-item-top">
                          <span
                            className="calendar-item-tag"
                            style={{
                              backgroundColor: catConfig.bgSubtle,
                              color: catConfig.textColor,
                              border: `1px solid ${catConfig.border}`,
                            }}
                          >
                            <span
                              className="calendar-cat-dot"
                              style={{ backgroundColor: catConfig.color }}
                            />
                            {item.category}
                          </span>
                          <span className="calendar-item-time">
                            <Clock size={12} style={{ display: 'inline', marginRight: '3px' }} />
                            {item.startTime} – {item.endTime}
                          </span>
                          <span
                            className="calendar-priority-tag"
                            style={{ color: priConfig.color }}
                          >
                            {item.priority}
                          </span>
                        </div>
                        <h4 className="calendar-item-title">{item.title}</h4>
                        {item.description && (
                          <p className="calendar-item-desc">{item.description}</p>
                        )}
                      </div>
                      <button
                        type="button"
                        className="calendar-item-action-btn"
                        onClick={() => {
                          onClose();
                          onEditEvent(item.raw);
                        }}
                        title="Edit Event"
                        aria-label="Edit Event"
                      >
                        <Edit3 size={15} />
                      </button>
                    </div>
                  );
                }

                if (item.type === 'task') {
                  return (
                    <div key={item.id} className="calendar-day-item item-task">
                      <div className="calendar-item-strip strip-task" />
                      <div className="calendar-item-main">
                        <div className="calendar-item-top">
                          <span className="calendar-item-tag tag-task">
                            Task Due
                          </span>
                          {item.startTime && item.startTime !== 'Task Due' && (
                            <span className="calendar-item-time">
                              <Clock size={12} style={{ display: 'inline', marginRight: '3px' }} />
                              {item.startTime}
                            </span>
                          )}
                          <Badge
                            variant={
                              item.priority === 'High'
                                ? 'danger'
                                : item.priority === 'Medium'
                                ? 'warning'
                                : 'default'
                            }
                            size="sm"
                          >
                            {item.priority}
                          </Badge>
                        </div>
                        <div className="calendar-task-row">
                          <button
                            type="button"
                            className={`calendar-task-check ${item.completed ? 'completed' : ''}`}
                            onClick={() => onToggleTask(item.rawId)}
                            aria-label={`Toggle task "${item.title}"`}
                          >
                            {item.completed ? <CheckCircle2 size={16} /> : <Circle size={16} />}
                          </button>
                          <h4 className={`calendar-item-title ${item.completed ? 'completed' : ''}`}>
                            {item.title}
                          </h4>
                        </div>
                        {item.project && (
                          <span className="calendar-task-project">{item.project}</span>
                        )}
                      </div>
                    </div>
                  );
                }

                if (item.type === 'planner') {
                  return (
                    <div key={item.id} className="calendar-day-item item-planner">
                      <div className="calendar-item-strip strip-planner" />
                      <div className="calendar-item-main">
                        <div className="calendar-item-top">
                          <span className="calendar-item-tag tag-planner">
                            24h Block: {item.category}
                          </span>
                          <span className="calendar-item-time">
                            <Clock size={12} style={{ display: 'inline', marginRight: '3px' }} />
                            {item.startTime} – {item.endTime}
                          </span>
                        </div>
                        <h4 className="calendar-item-title">{item.title}</h4>
                        {item.description && (
                          <p className="calendar-item-desc">{item.description}</p>
                        )}
                      </div>
                    </div>
                  );
                }

                return null;
              })}
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="calendar-day-modal-footer">
          <div className="calendar-day-modal-links">
            <Button
              type="button"
              variant="outline"
              size="sm"
              icon={<ExternalLink size={14} />}
              onClick={() => {
                onClose();
                navigate('/planner');
              }}
            >
              Open in 24-Hour Planner
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              icon={<ArrowRight size={14} />}
              onClick={() => {
                onClose();
                onSwitchToDayView(dateStr);
              }}
            >
              View Full Timeline
            </Button>
          </div>

          <Button
            type="button"
            variant="primary"
            size="sm"
            icon={<Plus size={15} />}
            onClick={() => {
              onClose();
              onAddEvent(dateStr);
            }}
          >
            Add Event
          </Button>
        </div>
      </div>
    </div>
  );
};

export default DayScheduleModal;
