import React, { useMemo } from 'react';
import { CheckSquare, Clock } from 'lucide-react';
import {
  getMonthMatrix,
  getUnifiedItemsForDate,
  EVENT_CATEGORIES,
} from '../utils/calendarStorage';

const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export const MonthView = ({
  year,
  month,
  events = [],
  tasks = [],
  plannerBlocks = [],
  selectedDate,
  onSelectDate,
  onOpenDayDetail,
}) => {
  // Generate the 35 or 42 grid cells
  const matrix = useMemo(() => {
    return getMonthMatrix(year, month);
  }, [year, month]);

  // Pre-index items by date for efficient lookup
  const itemsByDate = useMemo(() => {
    const map = new Map();
    matrix.forEach((cell) => {
      const items = getUnifiedItemsForDate(cell.dateString, events, tasks, plannerBlocks);
      map.set(cell.dateString, items);
    });
    return map;
  }, [matrix, events, tasks, plannerBlocks]);

  return (
    <div className="calendar-month-view">
      {/* Weekday Header Row */}
      <div className="calendar-month-weekdays-row">
        {WEEKDAYS.map((wd) => (
          <div key={wd} className="calendar-month-weekday-cell">
            {wd}
          </div>
        ))}
      </div>

      {/* Grid of Days */}
      <div className="calendar-month-grid">
        {matrix.map((cell) => {
          const items = itemsByDate.get(cell.dateString) || [];
          const isSelected = cell.dateString === selectedDate;
          const displayItems = items.slice(0, 3);
          const hiddenCount = items.length - 3;

          return (
            <div
              key={cell.dateString}
              className={`calendar-month-cell ${cell.isCurrentMonth ? 'in-month' : 'out-month'} ${
                cell.isToday ? 'is-today' : ''
              } ${isSelected ? 'is-selected' : ''}`}
              onClick={() => {
                onSelectDate(cell.dateString);
                onOpenDayDetail(cell.dateString);
              }}
            >
              {/* Day Cell Header */}
              <div className="calendar-month-cell-header">
                <span className={`calendar-month-day-number ${cell.isToday ? 'today-pill' : ''}`}>
                  {cell.dayNumber}
                </span>

                {items.length > 0 && (
                  <span className="calendar-month-item-count-dot" title={`${items.length} items`}>
                    {items.length}
                  </span>
                )}
              </div>

              {/* Day Cell Items (Max 3 visible) */}
              <div className="calendar-month-cell-items">
                {displayItems.map((item) => {
                  if (item.type === 'event') {
                    const catConfig = EVENT_CATEGORIES[item.category] || EVENT_CATEGORIES.Meeting;
                    return (
                      <div
                        key={item.id}
                        className="calendar-chip chip-event"
                        style={{
                          backgroundColor: catConfig.bgSubtle,
                          borderLeftColor: catConfig.color,
                        }}
                        title={`Event: ${item.title} (${item.startTime})`}
                      >
                        <span
                          className="calendar-chip-dot"
                          style={{ backgroundColor: catConfig.color }}
                        />
                        <span className="calendar-chip-title">{item.title}</span>
                      </div>
                    );
                  }

                  if (item.type === 'task') {
                    return (
                      <div
                        key={item.id}
                        className={`calendar-chip chip-task ${item.completed ? 'completed' : ''}`}
                        title={`Task: ${item.title}`}
                      >
                        <CheckSquare size={11} className="calendar-chip-icon" />
                        <span className="calendar-chip-title">{item.title}</span>
                      </div>
                    );
                  }

                  if (item.type === 'planner') {
                    return (
                      <div
                        key={item.id}
                        className="calendar-chip chip-planner"
                        title={`Planner Block: ${item.title} (${item.startTime} – ${item.endTime})`}
                      >
                        <Clock size={11} className="calendar-chip-icon" />
                        <span className="calendar-chip-title">{item.title}</span>
                      </div>
                    );
                  }

                  return null;
                })}

                {/* More indicator */}
                {hiddenCount > 0 && (
                  <div className="calendar-chip-more">
                    +{hiddenCount} more
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default MonthView;
