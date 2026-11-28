import React, { useMemo } from 'react';
import {
  Clock,
  Plus,
  CheckCircle2,
  Circle,
  Edit3,
} from 'lucide-react';
import {
  getWeekDays,
  getUnifiedItemsForDate,
  EVENT_CATEGORIES,
} from '../utils/calendarStorage';
import { Badge } from '../../../components/common/Badge/Badge';

export const WeekView = ({
  centerDate,
  events = [],
  tasks = [],
  plannerBlocks = [],
  onSelectDate,
  onAddEvent,
  onEditEvent,
  onToggleTask,
}) => {
  // Get the 7 days of the week containing centerDate
  const weekDays = useMemo(() => {
    return getWeekDays(centerDate);
  }, [centerDate]);

  // Index items for each day
  const weekData = useMemo(() => {
    return weekDays.map((day) => {
      const items = getUnifiedItemsForDate(day.dateString, events, tasks, plannerBlocks);
      return {
        ...day,
        items,
      };
    });
  }, [weekDays, events, tasks, plannerBlocks]);

  return (
    <div className="calendar-week-view">
      <div className="calendar-week-grid">
        {weekData.map((col) => {
          return (
            <div
              key={col.dateString}
              className={`calendar-week-col ${col.isToday ? 'is-today' : ''}`}
            >
              {/* Day Column Header */}
              <div className="calendar-week-col-header">
                <div
                  className="calendar-week-col-date-wrap"
                  onClick={() => onSelectDate && onSelectDate(col.dateString)}
                  style={{ cursor: 'pointer' }}
                  title={`Select ${col.dateString}`}
                >
                  <span className="calendar-week-day-name">{col.dayName}</span>
                  <span
                    className={`calendar-week-day-number ${
                      col.isToday ? 'today-pill' : ''
                    }`}
                  >
                    {col.dayNumber}
                  </span>
                </div>

                <button
                  type="button"
                  className="calendar-week-add-btn"
                  onClick={() => onAddEvent(col.dateString)}
                  title={`Add event on ${col.dateString}`}
                  aria-label={`Add event on ${col.dateString}`}
                >
                  <Plus size={14} />
                </button>
              </div>

              {/* Day Column Items List */}
              <div className="calendar-week-items-container">
                {col.items.length === 0 ? (
                  <div
                    className="calendar-week-empty-slot"
                    onClick={() => onAddEvent(col.dateString)}
                    role="button"
                    tabIndex={0}
                  >
                    <span>+ Add activity</span>
                  </div>
                ) : (
                  col.items.map((item) => {
                    if (item.type === 'event') {
                      const catConfig =
                        EVENT_CATEGORIES[item.category] ||
                        EVENT_CATEGORIES.Meeting;

                      return (
                        <div
                          key={item.id}
                          className="calendar-week-card card-event"
                          style={{
                            borderLeftColor: catConfig.color,
                            backgroundColor: catConfig.bgSubtle,
                          }}
                        >
                          <div className="calendar-week-card-top">
                            <span
                              className="calendar-week-cat-pill"
                              style={{ color: catConfig.textColor }}
                            >
                              <span
                                className="calendar-cat-dot"
                                style={{ backgroundColor: catConfig.color }}
                              />
                              {item.category}
                            </span>
                            <button
                              type="button"
                              className="calendar-week-card-edit-btn"
                              onClick={() => onEditEvent(item.raw)}
                              title="Edit Event"
                              aria-label="Edit Event"
                            >
                              <Edit3 size={13} />
                            </button>
                          </div>

                          <h5 className="calendar-week-card-title">
                            {item.title}
                          </h5>

                          <div className="calendar-week-card-time">
                            <Clock size={11} />
                            <span>
                              {item.startTime} – {item.endTime}
                            </span>
                          </div>
                        </div>
                      );
                    }

                    if (item.type === 'task') {
                      return (
                        <div
                          key={item.id}
                          className={`calendar-week-card card-task ${
                            item.completed ? 'completed' : ''
                          }`}
                        >
                          <div className="calendar-week-card-top">
                            <span className="calendar-week-task-tag">Task</span>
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

                          <div className="calendar-week-task-content">
                            <button
                              type="button"
                              className={`calendar-week-task-checkbox ${
                                item.completed ? 'completed' : ''
                              }`}
                              onClick={() => onToggleTask(item.rawId)}
                              aria-label={`Toggle task "${item.title}"`}
                            >
                              {item.completed ? (
                                <CheckCircle2 size={14} />
                              ) : (
                                <Circle size={14} />
                              )}
                            </button>
                            <h5
                              className={`calendar-week-card-title ${
                                item.completed ? 'completed' : ''
                              }`}
                            >
                              {item.title}
                            </h5>
                          </div>

                          {item.startTime && item.startTime !== 'Task Due' && (
                            <div className="calendar-week-card-time">
                              <Clock size={11} />
                              <span>{item.startTime}</span>
                            </div>
                          )}
                        </div>
                      );
                    }

                    if (item.type === 'planner') {
                      return (
                        <div
                          key={item.id}
                          className="calendar-week-card card-planner"
                        >
                          <div className="calendar-week-card-top">
                            <span className="calendar-week-planner-tag">
                              24h: {item.category}
                            </span>
                          </div>

                          <h5 className="calendar-week-card-title">
                            {item.title}
                          </h5>

                          <div className="calendar-week-card-time">
                            <Clock size={11} />
                            <span>
                              {item.startTime} – {item.endTime}
                            </span>
                          </div>
                        </div>
                      );
                    }

                    return null;
                  })
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default WeekView;
