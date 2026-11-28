import React, { useState, useMemo, useEffect, useCallback } from 'react';
import {
  Clock,
  Sparkles,
  Briefcase,
  Smile,
  Moon,
  ChevronLeft,
  ChevronRight,
  Calendar,
  Plus,
  Edit3,
  Trash2,
  RotateCcw,
  CheckCircle2,
  Circle,
  AlertCircle,
  CheckSquare,
} from 'lucide-react';
import { Button } from '../../components/common/Button/Button';
import { Badge } from '../../components/common/Badge/Badge';
import { BlockModal } from './components/BlockModal';
import { DeleteBlockModal } from './components/DeleteBlockModal';
import {
  loadPlannerBlocks,
  savePlannerBlocks,
  getTodayString,
  offsetDateString,
  formatDisplayDate,
  PLANNER_CATEGORIES,
  timeToMinutes,
  calculateDuration,
  generateDayTemplate,
  computeDayMetrics,
} from './utils/plannerStorage';
import './Planner.css';

const TASKS_STORAGE_KEY = '24horc_tasks_data';

export const PlannerPage = () => {
  // 1. Current selected date (defaults to today)
  const [selectedDate, setSelectedDate] = useState(() => getTodayString());

  // 2. All stored planner blocks
  const [blocks, setBlocks] = useState(() => loadPlannerBlocks());

  // 3. Category filter for list view
  const [categoryFilter, setCategoryFilter] = useState('All');

  // 4. Modal states
  const [isBlockModalOpen, setIsBlockModalOpen] = useState(false);
  const [blockToEdit, setBlockToEdit] = useState(null);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [blockToDelete, setBlockToDelete] = useState(null);

  // 5. Current time tracker for live timeline indicator
  const [currentTimeMins, setCurrentTimeMins] = useState(() => {
    const now = new Date();
    return now.getHours() * 60 + now.getMinutes();
  });

  // Compute formatted current time string
  const formattedCurrentTime = useMemo(() => {
    const h = String(Math.floor(currentTimeMins / 60)).padStart(2, '0');
    const m = String(currentTimeMins % 60).padStart(2, '0');
    return `${h}:${m}`;
  }, [currentTimeMins]);

  // Update current time every minute
  useEffect(() => {
    const interval = setInterval(() => {
      const now = new Date();
      setCurrentTimeMins(now.getHours() * 60 + now.getMinutes());
    }, 60000);
    return () => clearInterval(interval);
  }, []);

  // 6. Linked tasks from localStorage
  const [allTasks, setAllTasks] = useState(() => {
    try {
      const raw = localStorage.getItem(TASKS_STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  // Keep tasks synced if other tabs change them
  const reloadTasks = useCallback(() => {
    try {
      const raw = localStorage.getItem(TASKS_STORAGE_KEY);
      if (raw) setAllTasks(JSON.parse(raw));
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    window.addEventListener('storage', reloadTasks);
    return () => window.removeEventListener('storage', reloadTasks);
  }, [reloadTasks]);

  // Persist blocks whenever they change
  useEffect(() => {
    savePlannerBlocks(blocks);
  }, [blocks]);

  // Filter blocks for the selected date and sort chronologically
  const dayBlocks = useMemo(() => {
    return blocks
      .filter((b) => b.date === selectedDate)
      .sort((a, b) => timeToMinutes(a.startTime) - timeToMinutes(b.startTime));
  }, [blocks, selectedDate]);

  // Compute 5 Daily Overview Metrics
  const metrics = useMemo(() => {
    return computeDayMetrics(dayBlocks);
  }, [dayBlocks]);

  // Filtered blocks for list view
  const filteredBlocks = useMemo(() => {
    if (categoryFilter === 'All') return dayBlocks;
    return dayBlocks.filter((b) => b.category === categoryFilter);
  }, [dayBlocks, categoryFilter]);

  // Linked tasks due on selectedDate
  const linkedDayTasks = useMemo(() => {
    return allTasks.filter((t) => t.dueDate === selectedDate);
  }, [allTasks, selectedDate]);

  // Toggle completion of a linked task
  const handleToggleTask = (taskId) => {
    const updated = allTasks.map((t) =>
      t.id === taskId ? { ...t, completed: !t.completed, updatedAt: new Date().toISOString() } : t
    );
    setAllTasks(updated);
    try {
      localStorage.setItem(TASKS_STORAGE_KEY, JSON.stringify(updated));
    } catch (err) {
      console.error('Failed to sync task status:', err);
    }
  };

  // Date Navigation Handlers
  const handlePrevDay = () => setSelectedDate((d) => offsetDateString(d, -1));
  const handleNextDay = () => setSelectedDate((d) => offsetDateString(d, 1));
  const handleToday = () => setSelectedDate(getTodayString());

  const isToday = selectedDate === getTodayString();

  // Load standard 24h template for the current day
  const handleLoadDayTemplate = () => {
    const template = generateDayTemplate(selectedDate);
    // Remove any existing blocks for this day first, then append template
    const otherDays = blocks.filter((b) => b.date !== selectedDate);
    setBlocks([...otherDays, ...template]);
  };

  // Open modal to add a new block
  const handleOpenAddModal = () => {
    setBlockToEdit(null);
    setIsBlockModalOpen(true);
  };

  // Open modal to edit an existing block
  const handleOpenEditModal = (block) => {
    setBlockToEdit(block);
    setIsBlockModalOpen(true);
  };

  // Save block (create or update)
  const handleSaveBlock = (blockData) => {
    if (blockToEdit) {
      // Edit existing
      setBlocks((prev) =>
        prev.map((b) => (b.id === blockToEdit.id ? { ...b, ...blockData, id: b.id } : b))
      );
    } else {
      // Add new
      const newBlock = {
        ...blockData,
        id: `block-${Date.now()}-${Math.random().toString(36).substr(2, 6)}`,
        createdAt: new Date().toISOString(),
      };
      setBlocks((prev) => [...prev, newBlock]);
    }
    setIsBlockModalOpen(false);
    setBlockToEdit(null);
  };

  // Open modal to delete a block
  const handleOpenDeleteModal = (block) => {
    setBlockToDelete(block);
    setIsDeleteModalOpen(true);
  };

  // Confirm delete
  const handleConfirmDelete = () => {
    if (blockToDelete) {
      setBlocks((prev) => prev.filter((b) => b.id !== blockToDelete.id));
    }
    setIsDeleteModalOpen(false);
    setBlockToDelete(null);
  };

  // Category counts for quick inspection
  const categoryCounts = useMemo(() => {
    const counts = { All: dayBlocks.length };
    Object.keys(PLANNER_CATEGORIES).forEach((cat) => {
      counts[cat] = dayBlocks.filter((b) => b.category === cat).length;
    });
    return counts;
  }, [dayBlocks]);

  return (
    <div className="planner-view">
      {/* ====================================================================
          1. PAGE HEADER
          ==================================================================== */}
      <header className="planner-page-header">
        <div className="planner-header-left">
          <div className="planner-badge-row">
            <Badge variant="violet" dot>
              24-Hour Horizon Architecture
            </Badge>
          </div>
          <h1 className="planner-page-title">24-Hour Planner</h1>
          <p className="planner-page-subtitle">
            Design your day, one hour at a time.
          </p>
        </div>

        <div className="planner-header-actions">
          <Button
            variant="primary"
            size="md"
            icon={<Plus size={18} />}
            onClick={handleOpenAddModal}
          >
            Add Time Block
          </Button>
        </div>
      </header>

      {/* ====================================================================
          2. DAILY OVERVIEW METRICS GRID (5 CARDS)
          ==================================================================== */}
      <section className="planner-metrics-grid" aria-label="Daily Overview">
        {/* Card 1: Total Scheduled Hours */}
        <div className="planner-metric-card">
          <div className="planner-metric-top">
            <span className="planner-metric-label">Scheduled Hours</span>
            <div className="planner-metric-icon-wrap planner-icon-violet">
              <Clock size={16} />
            </div>
          </div>
          <div>
            <div className="planner-metric-value-row">
              <span className="planner-metric-value">{metrics.scheduledHours}</span>
              <span className="planner-metric-unit">hrs / 24h</span>
            </div>
            <div className="planner-metric-progress-track">
              <div
                className="planner-metric-progress-bar"
                style={{ width: `${metrics.scheduledPercent}%` }}
              />
            </div>
            <div className="planner-metric-footer">
              <span>{metrics.scheduledPercent}% of day budgeted</span>
            </div>
          </div>
        </div>

        {/* Card 2: Free Hours */}
        <div className="planner-metric-card">
          <div className="planner-metric-top">
            <span className="planner-metric-label">Free Hours</span>
            <div className="planner-metric-icon-wrap planner-icon-emerald">
              <Sparkles size={16} />
            </div>
          </div>
          <div>
            <div className="planner-metric-value-row">
              <span className="planner-metric-value">{metrics.freeHours}</span>
              <span className="planner-metric-unit">hrs</span>
            </div>
            <div className="planner-metric-footer">
              <span>Unallocated white space</span>
            </div>
          </div>
        </div>

        {/* Card 3: Work Hours (Deep Work + Work) */}
        <div className="planner-metric-card">
          <div className="planner-metric-top">
            <span className="planner-metric-label">Work Hours</span>
            <div className="planner-metric-icon-wrap planner-icon-indigo">
              <Briefcase size={16} />
            </div>
          </div>
          <div>
            <div className="planner-metric-value-row">
              <span className="planner-metric-value">{metrics.workHours}</span>
              <span className="planner-metric-unit">hrs</span>
            </div>
            <div className="planner-metric-footer">
              <span>Deep work & collaborative sprint</span>
            </div>
          </div>
        </div>

        {/* Card 4: Personal Hours */}
        <div className="planner-metric-card">
          <div className="planner-metric-top">
            <span className="planner-metric-label">Personal Hours</span>
            <div className="planner-metric-icon-wrap planner-icon-rose">
              <Smile size={16} />
            </div>
          </div>
          <div>
            <div className="planner-metric-value-row">
              <span className="planner-metric-value">{metrics.personalHours}</span>
              <span className="planner-metric-unit">hrs</span>
            </div>
            <div className="planner-metric-footer">
              <span>Study, breaks & recreation</span>
            </div>
          </div>
        </div>

        {/* Card 5: Sleep Hours */}
        <div className="planner-metric-card">
          <div className="planner-metric-top">
            <span className="planner-metric-label">Sleep Hours</span>
            <div className="planner-metric-icon-wrap planner-icon-slate">
              <Moon size={16} />
            </div>
          </div>
          <div>
            <div className="planner-metric-value-row">
              <span className="planner-metric-value">{metrics.sleepHours}</span>
              <span className="planner-metric-unit">hrs</span>
            </div>
            <div className="planner-metric-footer">
              <span>Circadian restorative cycle</span>
            </div>
          </div>
        </div>
      </section>

      {/* ====================================================================
          3. DATE NAVIGATION BAR
          ==================================================================== */}
      <section className="planner-date-nav-card">
        <div className="planner-date-nav-controls">
          <div className="planner-date-btn-group">
            <button
              type="button"
              className="planner-nav-arrow-btn"
              onClick={handlePrevDay}
              title="Previous Day"
              aria-label="Previous Day"
            >
              <ChevronLeft size={16} />
            </button>
            <button
              type="button"
              className={`planner-today-btn ${isToday ? 'active' : ''}`}
              onClick={handleToday}
            >
              Today
            </button>
            <button
              type="button"
              className="planner-nav-arrow-btn"
              onClick={handleNextDay}
              title="Next Day"
              aria-label="Next Day"
            >
              <ChevronRight size={16} />
            </button>
          </div>

          <div className="planner-date-heading-wrap">
            <h2 className="planner-date-heading">
              {formatDisplayDate(selectedDate)}
            </h2>
            {isToday && (
              <Badge variant="violet" size="sm">
                Today
              </Badge>
            )}
          </div>
        </div>

        <div className="planner-date-nav-quick-actions">
          {/* Native hidden date picker trigger */}
          <div className="planner-date-picker-wrap">
            <div className="planner-date-picker-trigger">
              <Calendar size={14} />
              <span>Choose Date</span>
            </div>
            <input
              type="date"
              className="planner-hidden-date-input"
              value={selectedDate}
              onChange={(e) => {
                if (e.target.value) setSelectedDate(e.target.value);
              }}
              aria-label="Select date"
            />
          </div>

          {dayBlocks.length === 0 ? (
            <Button
              variant="outline"
              size="sm"
              icon={<RotateCcw size={14} />}
              onClick={handleLoadDayTemplate}
            >
              Load 24h Template
            </Button>
          ) : (
            <Button
              variant="ghost"
              size="sm"
              icon={<RotateCcw size={14} />}
              onClick={handleLoadDayTemplate}
              title="Reset today's schedule to standard 24h template"
            >
              Reset to Template
            </Button>
          )}
        </div>
      </section>

      {/* ====================================================================
          4. VISUAL 24-HOUR HORIZON TIMELINE
          ==================================================================== */}
      <section className="planner-timeline-card">
        <div className="planner-timeline-header">
          <div className="planner-timeline-title-wrap">
            <h3 className="planner-timeline-title">24-Hour Horizon</h3>
            <Badge variant="default" size="sm">
              {dayBlocks.length} {dayBlocks.length === 1 ? 'block' : 'blocks'}
            </Badge>
          </div>

          {/* Category Legend */}
          <div className="planner-timeline-legend">
            {Object.entries(PLANNER_CATEGORIES).map(([catKey, catInfo]) => (
              <button
                key={catKey}
                type="button"
                className={`planner-legend-chip ${categoryFilter === catKey ? 'active' : ''}`}
                onClick={() =>
                  setCategoryFilter((prev) => (prev === catKey ? 'All' : catKey))
                }
              >
                <span
                  className="planner-legend-dot"
                  style={{ backgroundColor: catInfo.color }}
                />
                <span>{catInfo.name}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Visual Timeline Track */}
        <div className="planner-timeline-outer">
          <div className="planner-timeline-track">
            {/* Guidelines at 06:00, 12:00, 18:00 */}
            <div className="planner-track-guideline" style={{ left: '25%' }} />
            <div className="planner-track-guideline" style={{ left: '50%' }} />
            <div className="planner-track-guideline" style={{ left: '75%' }} />

            {/* Time Blocks */}
            {dayBlocks.map((block) => {
              const startMins = timeToMinutes(block.startTime);
              const endMins = timeToMinutes(block.endTime);
              const leftPercent = (startMins / 1440) * 100;
              const widthPercent = Math.max(0.5, ((endMins - startMins) / 1440) * 100);
              const catConfig = PLANNER_CATEGORIES[block.category] || PLANNER_CATEGORIES['Deep Work'];

              return (
                <div
                  key={block.id}
                  className="planner-timeline-block"
                  style={{
                    left: `${leftPercent}%`,
                    width: `${widthPercent}%`,
                    backgroundColor: catConfig.color,
                    border: `1px solid ${catConfig.border}`,
                  }}
                  onClick={() => handleOpenEditModal(block)}
                  title={`${block.title} (${block.startTime} – ${block.endTime})`}
                >
                  {widthPercent >= 3.5 && (
                    <div className="planner-timeline-block-content">
                      <span className="planner-block-track-title">{block.title}</span>
                      {widthPercent >= 7 && (
                        <span className="planner-block-track-time">
                          {block.startTime}–{block.endTime}
                        </span>
                      )}
                    </div>
                  )}
                </div>
              );
            })}

            {/* Current Time Indicator (if selected date is today) */}
            {isToday && (
              <div
                className="planner-now-indicator"
                style={{ left: `${(currentTimeMins / 1440) * 100}%` }}
                title={`Current Time: ${formattedCurrentTime}`}
              />
            )}
          </div>

          {/* Milestone Ruler (00:00, 06:00, 12:00, 18:00, 24:00) */}
          <div className="planner-ruler">
            <div className="planner-ruler-tick" style={{ left: '0%' }}>
              <div className="planner-ruler-line" />
              <span className="planner-ruler-label">00:00</span>
            </div>
            <div className="planner-ruler-tick" style={{ left: '25%' }}>
              <div className="planner-ruler-line" />
              <span className="planner-ruler-label">06:00</span>
            </div>
            <div className="planner-ruler-tick" style={{ left: '50%' }}>
              <div className="planner-ruler-line" />
              <span className="planner-ruler-label">12:00</span>
            </div>
            <div className="planner-ruler-tick" style={{ left: '75%' }}>
              <div className="planner-ruler-line" />
              <span className="planner-ruler-label">18:00</span>
            </div>
            <div className="planner-ruler-tick" style={{ left: '100%' }}>
              <div className="planner-ruler-line" />
              <span className="planner-ruler-label">24:00</span>
            </div>
          </div>
        </div>
      </section>

      {/* ====================================================================
          5. TWO-COLUMN LAYOUT: DAY SCHEDULE + LINKED TASKS
          ==================================================================== */}
      <div className="planner-content-grid">
        {/* Main Column: Day Schedule List */}
        <section className="planner-schedule-card">
          <div className="planner-schedule-header">
            <div className="planner-schedule-title-wrap">
              <h3 className="planner-schedule-title">Scheduled Blocks</h3>
              <Badge variant="violet" size="sm">
                {filteredBlocks.length}
              </Badge>
            </div>

            {/* Filter Tabs */}
            <div className="planner-filter-tabs">
              <button
                type="button"
                className={`planner-filter-tab ${categoryFilter === 'All' ? 'active' : ''}`}
                onClick={() => setCategoryFilter('All')}
              >
                All ({categoryCounts.All})
              </button>
              {Object.keys(PLANNER_CATEGORIES).map((catKey) => (
                <button
                  key={catKey}
                  type="button"
                  className={`planner-filter-tab ${categoryFilter === catKey ? 'active' : ''}`}
                  onClick={() => setCategoryFilter(catKey)}
                >
                  {catKey} ({categoryCounts[catKey] || 0})
                </button>
              ))}
            </div>
          </div>

          {/* Blocks List */}
          {filteredBlocks.length === 0 ? (
            <div className="planner-empty-state">
              <div className="planner-empty-icon-wrap">
                <Clock size={24} />
              </div>
              <h4 className="planner-empty-title">
                {categoryFilter === 'All'
                  ? 'No time blocks scheduled for this day'
                  : `No "${categoryFilter}" blocks found`}
              </h4>
              <p className="planner-empty-desc">
                {categoryFilter === 'All'
                  ? 'Plan your day by adding custom time blocks or load a balanced 24-hour baseline template.'
                  : `Try switching to "All" or create a new ${categoryFilter} block.`}
              </p>
              <div className="planner-empty-actions">
                <Button
                  variant="primary"
                  size="sm"
                  icon={<Plus size={16} />}
                  onClick={handleOpenAddModal}
                >
                  Add Time Block
                </Button>
                {categoryFilter === 'All' && dayBlocks.length === 0 && (
                  <Button
                    variant="outline"
                    size="sm"
                    icon={<RotateCcw size={16} />}
                    onClick={handleLoadDayTemplate}
                  >
                    Load 24h Template
                  </Button>
                )}
              </div>
            </div>
          ) : (
            <div className="planner-blocks-list">
              {filteredBlocks.map((block) => {
                const duration = calculateDuration(block.startTime, block.endTime);
                const catConfig = PLANNER_CATEGORIES[block.category] || PLANNER_CATEGORIES['Deep Work'];

                return (
                  <div key={block.id} className="planner-block-item">
                    <div
                      className="planner-block-accent-bar"
                      style={{ backgroundColor: catConfig.color }}
                    />

                    <div className="planner-block-left">
                      <div className="planner-block-time-badge">
                        <span className="planner-block-time-range">
                          {block.startTime} – {block.endTime}
                        </span>
                        <span className="planner-block-duration">
                          {duration.formatted}
                        </span>
                      </div>

                      <div className="planner-block-details">
                        <div className="planner-block-title-row">
                          <h4 className="planner-block-title">{block.title}</h4>
                          <span
                            className="planner-block-category-tag"
                            style={{
                              backgroundColor: catConfig.bgSubtle,
                              color: catConfig.textColor,
                              border: `1px solid ${catConfig.border}`,
                            }}
                          >
                            <span
                              className="planner-legend-dot"
                              style={{
                                backgroundColor: catConfig.color,
                                width: '6px',
                                height: '6px',
                              }}
                            />
                            {block.category}
                          </span>
                        </div>
                        {block.description && (
                          <p className="planner-block-description">
                            {block.description}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="planner-block-actions">
                      <button
                        type="button"
                        className="planner-action-btn"
                        onClick={() => handleOpenEditModal(block)}
                        title="Edit Time Block"
                        aria-label="Edit Time Block"
                      >
                        <Edit3 size={15} />
                      </button>
                      <button
                        type="button"
                        className="planner-action-btn delete"
                        onClick={() => handleOpenDeleteModal(block)}
                        title="Delete Time Block"
                        aria-label="Delete Time Block"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Side Column: Linked Tasks For This Date */}
        <aside className="planner-linked-tasks-card">
          <div className="planner-linked-header">
            <div className="planner-linked-title-wrap">
              <CheckSquare size={18} className="text-violet-400" />
              <h3 className="planner-linked-title">Tasks Due Today</h3>
            </div>
            <Badge variant="violet" size="sm">
              {linkedDayTasks.filter((t) => t.completed).length} / {linkedDayTasks.length}
            </Badge>
          </div>
          <p className="planner-linked-subtitle">
            Synchronized with My Tasks workspace
          </p>

          {linkedDayTasks.length === 0 ? (
            <div className="planner-linked-empty">
              <AlertCircle size={20} className="text-zinc-500" />
              <p className="planner-linked-empty-text">
                No tasks scheduled for this date.
              </p>
              <span className="text-xs text-zinc-500">
                You have unobstructed focus for your planned blocks.
              </span>
            </div>
          ) : (
            <div className="planner-linked-list">
              {linkedDayTasks.map((task) => (
                <div key={task.id} className="planner-linked-item">
                  <button
                    type="button"
                    className={`planner-task-checkbox ${task.completed ? 'completed' : ''}`}
                    onClick={() => handleToggleTask(task.id)}
                    aria-label={`Mark "${task.title}" as ${task.completed ? 'pending' : 'completed'}`}
                  >
                    {task.completed ? (
                      <CheckCircle2 size={16} />
                    ) : (
                      <Circle size={16} />
                    )}
                  </button>

                  <div className="planner-linked-content">
                    <p
                      className={`planner-linked-item-title ${task.completed ? 'completed' : ''}`}
                    >
                      {task.title}
                    </p>
                    <div className="planner-linked-item-meta">
                      {task.dueTime && (
                        <span>
                          <Clock size={11} style={{ display: 'inline', marginRight: '3px' }} />
                          {task.dueTime}
                        </span>
                      )}
                      {task.project && <span>• {task.project}</span>}
                    </div>
                  </div>

                  <Badge
                    variant={
                      task.priority === 'High'
                        ? 'danger'
                        : task.priority === 'Medium'
                        ? 'warning'
                        : 'default'
                    }
                    size="sm"
                  >
                    {task.priority}
                  </Badge>
                </div>
              ))}
            </div>
          )}
        </aside>
      </div>

      {/* ====================================================================
          6. MODALS
          ==================================================================== */}
      <BlockModal
        isOpen={isBlockModalOpen}
        onClose={() => {
          setIsBlockModalOpen(false);
          setBlockToEdit(null);
        }}
        onSave={handleSaveBlock}
        blockToEdit={blockToEdit}
        currentDate={selectedDate}
        existingBlocks={blocks}
      />

      <DeleteBlockModal
        isOpen={isDeleteModalOpen}
        onClose={() => {
          setIsDeleteModalOpen(false);
          setBlockToDelete(null);
        }}
        onConfirm={handleConfirmDelete}
        blockTitle={blockToDelete?.title || ''}
        blockCategory={blockToDelete?.category || ''}
        blockTime={
          blockToDelete ? `${blockToDelete.startTime} – ${blockToDelete.endTime}` : ''
        }
      />
    </div>
  );
};

export default PlannerPage;
