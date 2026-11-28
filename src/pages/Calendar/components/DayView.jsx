import React, { useMemo } from 'react';
import {
  Clock,
  Plus,
  ExternalLink,
  CheckCircle2,
  Circle,
  Edit3,
  Calendar,
  Layers,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../../../components/common/Button/Button';
import { Badge } from '../../../components/common/Badge/Badge';
import {
  formatDisplayDate,
  getUnifiedItemsForDate,
  EVENT_CATEGORIES,
  PRIORITY_CONFIG,
} from '../utils/calendarStorage';

export const DayView = ({
  selectedDate,
  events = [],
  tasks = [],
  plannerBlocks = [],
  onAddEvent,
  onEditEvent,
  onToggleTask,
}) => {
  const navigate = useNavigate();

  // Get items for the selected day
  const items = useMemo(() => {
    return getUnifiedItemsForDate(selectedDate, events, tasks, plannerBlocks);
  }, [selectedDate, events, tasks, plannerBlocks]);

  // Hourly slots array (00:00 to 23:00)
  const hours = useMemo(() => {
    return Array.from({ length: 24 }, (_, i) => {
      const hStr = String(i).padStart(2, '0');
      return `${hStr}:00`;
    });
  }, []);

  // Map items to the hour they start in
  const itemsByHour = useMemo(() => {
    const map = new Map();
    hours.forEach((h) => map.set(h, []));

    // Also a bucket for untimed tasks
    const untimed = [];

    items.forEach((item) => {
      if (!item.startTime || item.startTime === 'Task Due') {
        untimed.push(item);
      } else {
        const h = item.startTime.split(':')[0] || '09';
        const hourKey = `${h.padStart(2, '0')}:00`;
        const list = map.get(hourKey) || [];
        list.push(item);
        map.set(hourKey, list);
      }
    });

    return { hourly: map, untimed };
  }, [items, hours]);

  const eventCount = items.filter((i) => i.type === 'event').length;
  const taskCount = items.filter((i) => i.type === 'task').length;
  const plannerCount = items.filter((i) => i.type === 'planner').length;

  return (
    <div className="calendar-day-view">
      {/* Day Overview Header Card */}
      <div className="calendar-day-header-card">
        <div className="calendar-day-header-left">
          <div className="calendar-day-icon-wrap">
            <Calendar size={20} />
          </div>
          <div>
            <h3 className="calendar-day-heading">{formatDisplayDate(selectedDate)}</h3>
            <div className="calendar-day-badges-row">
              <Badge variant="violet" size="sm">
                {eventCount} {eventCount === 1 ? 'Event' : 'Events'}
              </Badge>
              <Badge variant="default" size="sm">
                {taskCount} {taskCount === 1 ? 'Task' : 'Tasks'}
              </Badge>
              <Badge variant="default" size="sm">
                {plannerCount} {plannerCount === 1 ? 'Planner Block' : 'Planner Blocks'}
              </Badge>
            </div>
          </div>
        </div>

        <div className="calendar-day-header-actions">
          <Button
            variant="outline"
            size="md"
            icon={<ExternalLink size={16} />}
            onClick={() => navigate('/planner')}
            title="Open 24-Hour Planner page"
          >
            Open in 24-Hour Planner
          </Button>
          <Button
            variant="primary"
            size="md"
            icon={<Plus size={16} />}
            onClick={() => onAddEvent(selectedDate)}
          >
            Add Event
          </Button>
        </div>
      </div>

      {/* Untimed / All-Day Tasks Section if any */}
      {itemsByHour.untimed.length > 0 && (
        <div className="calendar-day-untimed-section">
          <h4 className="calendar-day-untimed-label">Tasks Due Today (All Day)</h4>
          <div className="calendar-day-untimed-grid">
            {itemsByHour.untimed.map((item) => (
              <div key={item.id} className="calendar-day-untimed-card">
                <button
                  type="button"
                  className={`calendar-task-check ${item.completed ? 'completed' : ''}`}
                  onClick={() => onToggleTask(item.rawId)}
                  aria-label={`Toggle task "${item.title}"`}
                >
                  {item.completed ? <CheckCircle2 size={16} /> : <Circle size={16} />}
                </button>
                <div className="calendar-day-untimed-info">
                  <span className={`calendar-day-untimed-title ${item.completed ? 'completed' : ''}`}>
                    {item.title}
                  </span>
                  {item.project && <span className="calendar-task-project">{item.project}</span>}
                </div>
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
            ))}
          </div>
        </div>
      )}

      {/* 24-Hour Timeline Stream */}
      <div className="calendar-day-timeline-card">
        <div className="calendar-day-timeline-stream">
          {hours.map((hourStr) => {
            const hourItems = itemsByHour.hourly.get(hourStr) || [];
            const hasItems = hourItems.length > 0;

            return (
              <div
                key={hourStr}
                className={`calendar-day-hour-row ${hasItems ? 'has-activity' : ''}`}
              >
                {/* Time Rail Label */}
                <div className="calendar-day-hour-label">
                  <span className="calendar-hour-text">{hourStr}</span>
                </div>

                {/* Activity Slot */}
                <div className="calendar-day-hour-slot">
                  {hourItems.length === 0 ? (
                    <div
                      className="calendar-hour-empty-line"
                      onClick={() => onAddEvent(selectedDate)}
                      title={`Click to schedule event around ${hourStr}`}
                    />
                  ) : (
                    <div className="calendar-hour-items-wrap">
                      {hourItems.map((item) => {
                        if (item.type === 'event') {
                          const catConfig =
                            EVENT_CATEGORIES[item.category] || EVENT_CATEGORIES.Meeting;
                          const priConfig =
                            PRIORITY_CONFIG[item.priority] || PRIORITY_CONFIG.Medium;

                          return (
                            <div
                              key={item.id}
                              className="calendar-timeline-item timeline-event"
                              style={{
                                borderLeftColor: catConfig.color,
                                backgroundColor: catConfig.bgSubtle,
                              }}
                            >
                              <div className="calendar-timeline-item-header">
                                <div className="calendar-timeline-item-tags">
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
                                  <span
                                    className="calendar-priority-tag"
                                    style={{ color: priConfig.color }}
                                  >
                                    {item.priority}
                                  </span>
                                </div>

                                <div className="calendar-timeline-item-actions">
                                  <span className="calendar-timeline-time-badge">
                                    <Clock size={12} />
                                    {item.startTime} – {item.endTime}
                                  </span>
                                  <button
                                    type="button"
                                    className="calendar-timeline-edit-btn"
                                    onClick={() => onEditEvent(item.raw)}
                                    title="Edit Event"
                                    aria-label="Edit Event"
                                  >
                                    <Edit3 size={14} />
                                  </button>
                                </div>
                              </div>

                              <h4 className="calendar-timeline-title">{item.title}</h4>
                              {item.description && (
                                <p className="calendar-timeline-desc">{item.description}</p>
                              )}
                            </div>
                          );
                        }

                        if (item.type === 'task') {
                          return (
                            <div
                              key={item.id}
                              className={`calendar-timeline-item timeline-task ${
                                item.completed ? 'completed' : ''
                              }`}
                            >
                              <div className="calendar-timeline-item-header">
                                <span className="calendar-item-tag tag-task">
                                  Scheduled Task
                                </span>
                                <span className="calendar-timeline-time-badge">
                                  <Clock size={12} />
                                  {item.startTime}
                                </span>
                              </div>

                              <div className="calendar-task-row">
                                <button
                                  type="button"
                                  className={`calendar-task-check ${
                                    item.completed ? 'completed' : ''
                                  }`}
                                  onClick={() => onToggleTask(item.rawId)}
                                  aria-label={`Toggle task "${item.title}"`}
                                >
                                  {item.completed ? (
                                    <CheckCircle2 size={16} />
                                  ) : (
                                    <Circle size={16} />
                                  )}
                                </button>
                                <h4
                                  className={`calendar-timeline-title ${
                                    item.completed ? 'completed' : ''
                                  }`}
                                >
                                  {item.title}
                                </h4>
                              </div>
                              {item.project && (
                                <span className="calendar-task-project">{item.project}</span>
                              )}
                            </div>
                          );
                        }

                        if (item.type === 'planner') {
                          return (
                            <div
                              key={item.id}
                              className="calendar-timeline-item timeline-planner"
                            >
                              <div className="calendar-timeline-item-header">
                                <span className="calendar-item-tag tag-planner">
                                  24h Planner: {item.category}
                                </span>
                                <span className="calendar-timeline-time-badge">
                                  <Clock size={12} />
                                  {item.startTime} – {item.endTime}
                                </span>
                              </div>

                              <h4 className="calendar-timeline-title">{item.title}</h4>
                              {item.description && (
                                <p className="calendar-timeline-desc">{item.description}</p>
                              )}
                            </div>
                          );
                        }

                        return null;
                      })}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {items.length === 0 && (
          <div className="calendar-day-empty-footer">
            <Layers size={22} className="text-zinc-500" />
            <span>No activities scheduled across the full 24 hours.</span>
          </div>
        )}
      </div>
    </div>
  );
};

export default DayView;
