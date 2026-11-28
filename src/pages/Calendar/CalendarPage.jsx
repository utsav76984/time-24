import React, { useState, useMemo, useEffect, useCallback } from 'react';
import {
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  Plus,
} from 'lucide-react';
import { Button } from '../../components/common/Button/Button';
import { Badge } from '../../components/common/Badge/Badge';
import { MonthView } from './components/MonthView';
import { WeekView } from './components/WeekView';
import { DayView } from './components/DayView';
import { EventModal } from './components/EventModal';
import { DeleteEventModal } from './components/DeleteEventModal';
import { DayScheduleModal } from './components/DayScheduleModal';
import {
  getTodayString,
  parseDateString,
  offsetDateString,
  offsetMonth,
  offsetWeek,
  formatMonthYear,
  formatWeekRange,
  formatDisplayDate,
  getWeekDays,
  loadCalendarEvents,
  saveCalendarEvents,
  loadTasksFromStorage,
  loadPlannerFromStorage,
  getUnifiedItemsForDate,
  TASKS_STORAGE_KEY,
} from './utils/calendarStorage';
import './Calendar.css';

export const CalendarPage = () => {
  // 1. Active View: 'month' | 'week' | 'day'
  const [activeView, setActiveView] = useState('month');

  // 2. Selected focal date (defaults to today)
  const [selectedDate, setSelectedDate] = useState(() => getTodayString());

  // 3. Current Month & Year for Month View
  const [viewYearMonth, setViewYearMonth] = useState(() => {
    const today = getTodayString();
    const { year, month } = parseDateString(today);
    return { year, month };
  });

  // 4. Stored Data Sources (Events, Tasks, Planner Blocks)
  const [events, setEvents] = useState(() => loadCalendarEvents());
  const [tasks, setTasks] = useState(() => loadTasksFromStorage());
  const [plannerBlocks, setPlannerBlocks] = useState(() => loadPlannerFromStorage());

  // 5. Modal States
  const [isEventModalOpen, setIsEventModalOpen] = useState(false);
  const [eventToEdit, setEventToEdit] = useState(null);
  const [eventModalDefaultDate, setEventModalDefaultDate] = useState(selectedDate);

  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [eventToDelete, setEventToDelete] = useState(null);

  const [isDayDetailOpen, setIsDayDetailOpen] = useState(false);
  const [dayDetailDate, setDayDetailDate] = useState(selectedDate);

  // Sync events to localStorage on change
  useEffect(() => {
    saveCalendarEvents(events);
  }, [events]);

  // Sync external changes (tasks, planner, events modified elsewhere)
  const reloadAllData = useCallback(() => {
    setEvents(loadCalendarEvents());
    setTasks(loadTasksFromStorage());
    setPlannerBlocks(loadPlannerFromStorage());
  }, []);

  useEffect(() => {
    window.addEventListener('storage', reloadAllData);
    return () => window.removeEventListener('storage', reloadAllData);
  }, [reloadAllData]);

  // Derived today status
  const todayStr = useMemo(() => getTodayString(), []);
  const isCurrentToday = useMemo(() => {
    if (activeView === 'month') {
      const todayParts = parseDateString(todayStr);
      return (
        viewYearMonth.year === todayParts.year &&
        viewYearMonth.month === todayParts.month
      );
    }
    return selectedDate === todayStr;
  }, [activeView, selectedDate, todayStr, viewYearMonth]);

  // Week days for week view
  const currentWeekDays = useMemo(() => {
    return getWeekDays(selectedDate);
  }, [selectedDate]);

  // Formatted period title based on active view
  const periodTitle = useMemo(() => {
    if (activeView === 'month') {
      return formatMonthYear(viewYearMonth.year, viewYearMonth.month);
    }
    if (activeView === 'week') {
      return formatWeekRange(currentWeekDays);
    }
    return formatDisplayDate(selectedDate);
  }, [activeView, viewYearMonth, currentWeekDays, selectedDate]);

  // Navigation handlers
  const handlePrev = () => {
    if (activeView === 'month') {
      setViewYearMonth((prev) => offsetMonth(prev.year, prev.month, -1));
    } else if (activeView === 'week') {
      setSelectedDate((prev) => offsetWeek(prev, -1));
    } else {
      setSelectedDate((prev) => offsetDateString(prev, -1));
    }
  };

  const handleNext = () => {
    if (activeView === 'month') {
      setViewYearMonth((prev) => offsetMonth(prev.year, prev.month, 1));
    } else if (activeView === 'week') {
      setSelectedDate((prev) => offsetWeek(prev, 1));
    } else {
      setSelectedDate((prev) => offsetDateString(prev, 1));
    }
  };

  const handleToday = () => {
    const today = getTodayString();
    setSelectedDate(today);
    const { year, month } = parseDateString(today);
    setViewYearMonth({ year, month });
  };

  // Jump to specific date from date picker input
  const handleDatePicked = (e) => {
    const newDate = e.target.value;
    if (newDate) {
      setSelectedDate(newDate);
      const { year, month } = parseDateString(newDate);
      setViewYearMonth({ year, month });
    }
  };

  // Open Event Modal for Add
  const handleOpenAddEvent = (date = selectedDate) => {
    setEventToEdit(null);
    setEventModalDefaultDate(date);
    setIsEventModalOpen(true);
  };

  // Open Event Modal for Edit
  const handleOpenEditEvent = (event) => {
    setEventToEdit(event);
    setEventModalDefaultDate(event.date);
    setIsEventModalOpen(true);
  };

  // Save Event (Add or Update)
  const handleSaveEvent = (eventData) => {
    if (eventToEdit) {
      setEvents((prev) =>
        prev.map((e) =>
          e.id === eventToEdit.id
            ? { ...e, ...eventData, updatedAt: new Date().toISOString() }
            : e
        )
      );
    } else {
      const newEvent = {
        ...eventData,
        id: `event-${Date.now()}-${Math.random().toString(36).substr(2, 6)}`,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      setEvents((prev) => [...prev, newEvent]);
    }
    setIsEventModalOpen(false);
    setEventToEdit(null);
  };

  // Trigger Delete confirmation modal from edit form or card
  const handleOpenDeleteEvent = (event) => {
    setIsEventModalOpen(false);
    setEventToDelete(event);
    setIsDeleteModalOpen(true);
  };

  // Confirm Event Delete
  const handleConfirmDeleteEvent = () => {
    if (eventToDelete) {
      setEvents((prev) => prev.filter((e) => e.id !== eventToDelete.id));
    }
    setIsDeleteModalOpen(false);
    setEventToDelete(null);
  };

  // Toggle Task Completion
  const handleToggleTask = (taskId) => {
    const updated = tasks.map((t) =>
      t.id === taskId
        ? { ...t, completed: !t.completed, updatedAt: new Date().toISOString() }
        : t
    );
    setTasks(updated);
    try {
      localStorage.setItem(TASKS_STORAGE_KEY, JSON.stringify(updated));
    } catch (err) {
      console.error('Failed to update task:', err);
    }
  };

  // Open Day Schedule Modal from Month View
  const handleOpenDayDetail = (dateStr) => {
    setDayDetailDate(dateStr);
    setIsDayDetailOpen(true);
  };

  // Switch to Day View from Day Schedule Modal
  const handleSwitchToDayView = (dateStr) => {
    setSelectedDate(dateStr);
    const { year, month } = parseDateString(dateStr);
    setViewYearMonth({ year, month });
    setActiveView('day');
  };

  // Unified items for currently inspected day in DayDetailModal
  const dayDetailItems = useMemo(() => {
    return getUnifiedItemsForDate(dayDetailDate, events, tasks, plannerBlocks);
  }, [dayDetailDate, events, tasks, plannerBlocks]);

  return (
    <div className="calendar-view">
      {/* ====================================================================
          1. PAGE HEADER
          ==================================================================== */}
      <header className="calendar-page-header">
        <div className="calendar-header-left">
          <div className="calendar-badge-row">
            <Badge variant="violet" dot>
              Unified Schedule
            </Badge>
          </div>
          <h1 className="calendar-page-title">My Calendar</h1>
          <p className="calendar-page-subtitle">
            See your tasks, plans and important dates in one place.
          </p>
        </div>

        <div className="calendar-header-actions">
          <Button
            variant="primary"
            size="md"
            icon={<Plus size={18} />}
            onClick={() => handleOpenAddEvent(selectedDate)}
          >
            Add Event
          </Button>
        </div>
      </header>

      {/* ====================================================================
          2. NAVIGATION TOOLBAR (PREV / NEXT, TODAY, PERIOD, VIEW SWITCHER)
          ==================================================================== */}
      <section className="calendar-toolbar-card" aria-label="Calendar Navigation">
        {/* Navigation Group: Chevrons, Today, Period Title */}
        <div className="calendar-nav-group">
          <div className="calendar-btn-group">
            <button
              type="button"
              className="calendar-nav-arrow-btn"
              onClick={handlePrev}
              title="Previous Period"
              aria-label="Previous Period"
            >
              <ChevronLeft size={16} />
            </button>
            <button
              type="button"
              className={`calendar-today-btn ${isCurrentToday ? 'active' : ''}`}
              onClick={handleToday}
            >
              Today
            </button>
            <button
              type="button"
              className="calendar-nav-arrow-btn"
              onClick={handleNext}
              title="Next Period"
              aria-label="Next Period"
            >
              <ChevronRight size={16} />
            </button>
          </div>

          <h2 className="calendar-current-period-title">{periodTitle}</h2>
        </div>

        {/* View Switcher Tabs & Date Picker */}
        <div className="calendar-header-actions">
          {/* Quick Date Picker */}
          <div className="calendar-date-picker-wrap">
            <div className="calendar-date-picker-trigger">
              <CalendarIcon size={14} />
              <span>Jump to Date</span>
            </div>
            <input
              type="date"
              className="calendar-hidden-input"
              value={selectedDate}
              onChange={handleDatePicked}
              aria-label="Select date"
            />
          </div>

          {/* View Switcher */}
          <div className="calendar-view-switcher" role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={activeView === 'month'}
              className={`calendar-view-btn ${activeView === 'month' ? 'active' : ''}`}
              onClick={() => setActiveView('month')}
            >
              Month
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeView === 'week'}
              className={`calendar-view-btn ${activeView === 'week' ? 'active' : ''}`}
              onClick={() => setActiveView('week')}
            >
              Week
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeView === 'day'}
              className={`calendar-view-btn ${activeView === 'day' ? 'active' : ''}`}
              onClick={() => setActiveView('day')}
            >
              Day
            </button>
          </div>
        </div>
      </section>

      {/* ====================================================================
          3. ACTIVE VIEW CONTAINER
          ==================================================================== */}
      <main className="calendar-main-content">
        {activeView === 'month' && (
          <MonthView
            year={viewYearMonth.year}
            month={viewYearMonth.month}
            events={events}
            tasks={tasks}
            plannerBlocks={plannerBlocks}
            selectedDate={selectedDate}
            onSelectDate={setSelectedDate}
            onOpenDayDetail={handleOpenDayDetail}
            onAddEvent={handleOpenAddEvent}
          />
        )}

        {activeView === 'week' && (
          <WeekView
            centerDate={selectedDate}
            events={events}
            tasks={tasks}
            plannerBlocks={plannerBlocks}
            onSelectDate={setSelectedDate}
            onAddEvent={handleOpenAddEvent}
            onEditEvent={handleOpenEditEvent}
            onToggleTask={handleToggleTask}
          />
        )}

        {activeView === 'day' && (
          <DayView
            selectedDate={selectedDate}
            events={events}
            tasks={tasks}
            plannerBlocks={plannerBlocks}
            onAddEvent={handleOpenAddEvent}
            onEditEvent={handleOpenEditEvent}
            onToggleTask={handleToggleTask}
          />
        )}
      </main>

      {/* ====================================================================
          4. MODALS (ADD / EDIT EVENT, DELETE CONFIRMATION, DAY SCHEDULE DETAIL)
          ==================================================================== */}
      <EventModal
        isOpen={isEventModalOpen}
        onClose={() => {
          setIsEventModalOpen(false);
          setEventToEdit(null);
        }}
        onSave={handleSaveEvent}
        onDelete={handleOpenDeleteEvent}
        eventToEdit={eventToEdit}
        defaultDate={eventModalDefaultDate}
      />

      <DeleteEventModal
        isOpen={isDeleteModalOpen}
        onClose={() => {
          setIsDeleteModalOpen(false);
          setEventToDelete(null);
        }}
        onConfirm={handleConfirmDeleteEvent}
        eventTitle={eventToDelete?.title || ''}
        eventDate={eventToDelete?.date || ''}
        eventTime={
          eventToDelete?.startTime
            ? `${eventToDelete.startTime} – ${eventToDelete.endTime}`
            : ''
        }
      />

      <DayScheduleModal
        isOpen={isDayDetailOpen}
        onClose={() => setIsDayDetailOpen(false)}
        dateStr={dayDetailDate}
        items={dayDetailItems}
        onAddEvent={handleOpenAddEvent}
        onEditEvent={handleOpenEditEvent}
        onToggleTask={handleToggleTask}
        onSwitchToDayView={handleSwitchToDayView}
      />
    </div>
  );
};

export default CalendarPage;
