import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import {
  Clock,
  Play,
  Pause,
  RotateCcw,
  Square,
  CheckCircle2,
  Sparkles,
  Flame,
  Trash2,
} from 'lucide-react';
import { Button } from '../../components/common/Button/Button';
import { Badge } from '../../components/common/Badge/Badge';
import { DeleteSessionModal } from './components/DeleteSessionModal';
import {
  loadTrackingSessions,
  saveTrackingSessions,
  loadActiveTimer,
  saveActiveTimer,
  computeTrackingMetrics,
  formatSecondsToTimer,
  formatDurationHuman,
  getTodayString,
  isDateThisWeek,
  TRACKING_CATEGORIES,
} from './utils/timeTrackingStorage';
import { loadTasksFromStorage } from '../Tasks/utils/taskStorage';
import './TimeTracking.css';

const TIMER_MODES = {
  pomodoro: { id: 'pomodoro', label: 'Pomodoro (25m)', defaultSeconds: 25 * 60, isCountdown: true },
  shortBreak: { id: 'shortBreak', label: 'Short Break (5m)', defaultSeconds: 5 * 60, isCountdown: true },
  longBreak: { id: 'longBreak', label: 'Long Break (15m)', defaultSeconds: 15 * 60, isCountdown: true },
  stopwatch: { id: 'stopwatch', label: 'Stopwatch', defaultSeconds: 0, isCountdown: false },
};

export const TimeTrackingPage = () => {
  // 1. Stored sessions
  const [sessions, setSessions] = useState(() => loadTrackingSessions());

  // 2. Active timer state restored from storage directly during initialization
  const initialTimer = useMemo(() => loadActiveTimer(), []);

  const [timerMode, setTimerMode] = useState(() => initialTimer?.mode || 'pomodoro');
  const [isRunning, setIsRunning] = useState(
    () => Boolean(initialTimer?.isRunning && initialTimer?.startTimestamp)
  );
  const [isPaused, setIsPaused] = useState(() => Boolean(initialTimer?.isPaused));
  const [accumulatedSeconds, setAccumulatedSeconds] = useState(
    () => initialTimer?.accumulatedSeconds || 0
  );
  const [startTimestamp, setStartTimestamp] = useState(
    () => (initialTimer?.isRunning ? initialTimer?.startTimestamp : null)
  );

  // Active session parameters
  const [taskTitle, setTaskTitle] = useState(() => initialTimer?.taskTitle || 'Core Feature Sprint');
  const [projectName, setProjectName] = useState(() => initialTimer?.project || '24horc Core');
  const [category, setCategory] = useState(() => initialTimer?.category || 'Deep Work');
  const [notes, setNotes] = useState(() => initialTimer?.notes || '');

  // 3. Current live display seconds
  const [displaySeconds, setDisplaySeconds] = useState(() => {
    const mode = initialTimer?.mode || 'pomodoro';
    const modeConfig = TIMER_MODES[mode];
    if (initialTimer?.isRunning && initialTimer?.startTimestamp) {
      const elapsed = Math.floor((Date.now() - initialTimer.startTimestamp) / 1000);
      const total = (initialTimer.accumulatedSeconds || 0) + elapsed;
      return modeConfig.isCountdown ? Math.max(0, modeConfig.defaultSeconds - total) : total;
    }
    if (initialTimer?.isPaused) {
      const acc = initialTimer.accumulatedSeconds || 0;
      return modeConfig.isCountdown ? Math.max(0, modeConfig.defaultSeconds - acc) : acc;
    }
    return modeConfig.defaultSeconds;
  });

  // 4. Tasks from storage for quick-linking
  const [existingTasks, setExistingTasks] = useState(() => loadTasksFromStorage());

  // Cross-page storage synchronization
  const reloadData = useCallback(() => {
    setSessions(loadTrackingSessions());
    setExistingTasks(loadTasksFromStorage());
  }, []);

  useEffect(() => {
    window.addEventListener('storage', reloadData);
    return () => window.removeEventListener('storage', reloadData);
  }, [reloadData]);

  // 5. Delete session modal state
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [sessionToDelete, setSessionToDelete] = useState(null);

  // 6. History Filter states
  const [historyPeriodFilter, setHistoryPeriodFilter] = useState('all'); // 'all' | 'today' | 'week'
  const [historyProjectFilter, setHistoryProjectFilter] = useState('all');

  // Ref to hold live interval ID
  const intervalRef = useRef(null);

  // Persist sessions whenever they change
  useEffect(() => {
    saveTrackingSessions(sessions);
  }, [sessions]);

  // Derived metrics
  const metrics = useMemo(() => computeTrackingMetrics(sessions), [sessions]);

  // Derived available projects from sessions + tasks
  const availableProjects = useMemo(() => {
    const pSet = new Set(['24horc Core', 'System Architecture', 'Design System']);
    sessions.forEach((s) => s.project && pSet.add(s.project));
    existingTasks.forEach((t) => t.project && pSet.add(t.project));
    return Array.from(pSet);
  }, [sessions, existingTasks]);

  // Save session record helper
  const recordSession = (loggedSeconds) => {
    const now = new Date();
    const today = getTodayString();
    const startObj = new Date(now.getTime() - loggedSeconds * 1000);
    const startH = String(startObj.getHours()).padStart(2, '0');
    const startM = String(startObj.getMinutes()).padStart(2, '0');
    const endH = String(now.getHours()).padStart(2, '0');
    const endM = String(now.getMinutes()).padStart(2, '0');

    const newSession = {
      id: `session-${Date.now()}-${Math.random().toString(36).substr(2, 6)}`,
      date: today,
      startTime: `${startH}:${startM}`,
      endTime: `${endH}:${endM}`,
      durationSeconds: loggedSeconds,
      taskTitle: taskTitle.trim() || 'Focus Sprint',
      project: projectName || 'General',
      category: category || 'Deep Work',
      mode: timerMode,
      notes: notes.trim(),
      createdAt: new Date().toISOString(),
    };

    setSessions((prev) => [newSession, ...prev]);

    setIsRunning(false);
    setIsPaused(false);
    setAccumulatedSeconds(0);
    setStartTimestamp(null);
    setDisplaySeconds(TIMER_MODES[timerMode].defaultSeconds);
    saveActiveTimer(null);
  };

  const recordSessionRef = useRef(recordSession);
  useEffect(() => {
    recordSessionRef.current = recordSession;
  });

  // Accurate timestamp-based timer ticker
  useEffect(() => {
    if (isRunning && startTimestamp) {
      const modeConfig = TIMER_MODES[timerMode];

      const tick = () => {
        const elapsedSinceStart = Math.floor((Date.now() - startTimestamp) / 1000);
        const totalElapsed = accumulatedSeconds + elapsedSinceStart;

        if (modeConfig.isCountdown) {
          const remaining = modeConfig.defaultSeconds - totalElapsed;
          if (remaining <= 0) {
            setDisplaySeconds(0);
            recordSessionRef.current(modeConfig.defaultSeconds);
          } else {
            setDisplaySeconds(remaining);
          }
        } else {
          setDisplaySeconds(totalElapsed);
        }
      };

      tick();
      intervalRef.current = setInterval(tick, 1000);

      saveActiveTimer({
        mode: timerMode,
        isRunning: true,
        isPaused: false,
        startTimestamp,
        accumulatedSeconds,
        taskTitle,
        project: projectName,
        category,
        notes,
      });
    } else {
      if (intervalRef.current) clearInterval(intervalRef.current);
    }

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [isRunning, startTimestamp, accumulatedSeconds, timerMode, taskTitle, projectName, category, notes]);

  // Mode change handler
  const handleSwitchMode = (newMode) => {
    if (isRunning) {
      if (!window.confirm('A focus session is currently running. Switch modes and reset the timer?')) {
        return;
      }
    }
    setTimerMode(newMode);
    setIsRunning(false);
    setIsPaused(false);
    setAccumulatedSeconds(0);
    setStartTimestamp(null);
    setDisplaySeconds(TIMER_MODES[newMode].defaultSeconds);
    saveActiveTimer(null);
  };

  // Timer controls
  const handleStart = () => {
    const now = Date.now();
    setStartTimestamp(now);
    setIsRunning(true);
    setIsPaused(false);
  };

  const handlePause = () => {
    if (isRunning && startTimestamp) {
      const elapsedSinceStart = Math.floor((Date.now() - startTimestamp) / 1000);
      const newAcc = accumulatedSeconds + elapsedSinceStart;
      setAccumulatedSeconds(newAcc);
      setStartTimestamp(null);
      setIsRunning(false);
      setIsPaused(true);
      saveActiveTimer({
        mode: timerMode,
        isRunning: false,
        isPaused: true,
        startTimestamp: null,
        accumulatedSeconds: newAcc,
        taskTitle,
        project: projectName,
        category,
        notes,
      });
    }
  };

  const handleResume = () => {
    const now = Date.now();
    setStartTimestamp(now);
    setIsRunning(true);
    setIsPaused(false);
  };

  const handleReset = () => {
    if (isRunning || isPaused || accumulatedSeconds > 0) {
      if (!window.confirm('Reset the current timer sprint? Any unlogged time will be cleared.')) {
        return;
      }
    }
    setIsRunning(false);
    setIsPaused(false);
    setAccumulatedSeconds(0);
    setStartTimestamp(null);
    setDisplaySeconds(TIMER_MODES[timerMode].defaultSeconds);
    saveActiveTimer(null);
  };

  // Stop & Log Session
  const handleStopAndLog = () => {
    let finalSeconds = accumulatedSeconds;
    if (isRunning && startTimestamp) {
      finalSeconds += Math.floor((Date.now() - startTimestamp) / 1000);
    }

    if (finalSeconds < 5) {
      alert('Focus sessions under 5 seconds are discarded.');
      handleReset();
      return;
    }

    recordSession(finalSeconds);
  };

  // Delete session handler
  const handleOpenDelete = (session) => {
    setSessionToDelete(session);
    setIsDeleteModalOpen(true);
  };

  const handleConfirmDelete = () => {
    if (sessionToDelete) {
      setSessions((prev) => prev.filter((s) => s.id !== sessionToDelete.id));
    }
    setIsDeleteModalOpen(false);
    setSessionToDelete(null);
  };

  // Filtered session history
  const filteredSessions = useMemo(() => {
    const todayStr = getTodayString();
    return sessions.filter((s) => {
      if (historyPeriodFilter === 'today' && s.date !== todayStr) return false;
      if (historyPeriodFilter === 'week' && !isDateThisWeek(s.date)) return false;
      if (historyProjectFilter !== 'all' && s.project !== historyProjectFilter) return false;
      return true;
    });
  }, [sessions, historyPeriodFilter, historyProjectFilter]);

  // Calculate progress % for countdown modes
  const progressPercent = useMemo(() => {
    const modeConfig = TIMER_MODES[timerMode];
    if (!modeConfig.isCountdown || modeConfig.defaultSeconds === 0) return 100;
    const remaining = Math.max(0, displaySeconds);
    return Math.min(100, Math.round(((modeConfig.defaultSeconds - remaining) / modeConfig.defaultSeconds) * 100));
  }, [timerMode, displaySeconds]);

  return (
    <div className="tracking-view">
      {/* 1. Page Header */}
      <header className="tracking-page-header">
        <div className="tracking-header-left">
          <div className="tracking-badge-row">
            <Badge variant="violet" dot>
              High-Resolution Focus Logger
            </Badge>
          </div>
          <h1 className="tracking-page-title">Time Tracking</h1>
          <p className="tracking-page-subtitle">
            Log your high-leverage hours with Pomodoro and deep work timers.
          </p>
        </div>
      </header>

      {/* 2. Top Metrics (4 Cards) */}
      <section className="tracking-metrics-grid" aria-label="Tracking Metrics">
        <div className="tracking-metric-card">
          <div className="tracking-metric-top">
            <span className="tracking-metric-label">Tracked Today</span>
            <div className="tracking-metric-icon-wrap tracking-icon-violet">
              <Clock size={16} />
            </div>
          </div>
          <div>
            <div className="tracking-metric-value-row">
              <span className="tracking-metric-value">{metrics.todayHours}</span>
              <span className="tracking-metric-unit">hrs</span>
            </div>
            <div className="tracking-metric-footer">
              <span>{metrics.todayFormatted} recorded today</span>
            </div>
          </div>
        </div>

        <div className="tracking-metric-card">
          <div className="tracking-metric-top">
            <span className="tracking-metric-label">Weekly Tracked Time</span>
            <div className="tracking-metric-icon-wrap tracking-icon-violet">
              <Sparkles size={16} />
            </div>
          </div>
          <div>
            <div className="tracking-metric-value-row">
              <span className="tracking-metric-value">{metrics.weekHours}</span>
              <span className="tracking-metric-unit">hrs</span>
            </div>
            <div className="tracking-metric-footer">
              <span>{metrics.weekFormatted} this week</span>
            </div>
          </div>
        </div>

        <div className="tracking-metric-card">
          <div className="tracking-metric-top">
            <span className="tracking-metric-label">Average Daily Focus</span>
            <div className="tracking-metric-icon-wrap tracking-icon-emerald">
              <Flame size={16} />
            </div>
          </div>
          <div>
            <div className="tracking-metric-value-row">
              <span className="tracking-metric-value">{metrics.avgDailyHours}</span>
              <span className="tracking-metric-unit">hrs / day</span>
            </div>
            <div className="tracking-metric-footer">
              <span>Active weekly trajectory</span>
            </div>
          </div>
        </div>

        <div className="tracking-metric-card">
          <div className="tracking-metric-top">
            <span className="tracking-metric-label">Completed Sessions</span>
            <div className="tracking-metric-icon-wrap tracking-icon-emerald">
              <CheckCircle2 size={16} />
            </div>
          </div>
          <div>
            <div className="tracking-metric-value-row">
              <span className="tracking-metric-value">{metrics.totalSessionsCount}</span>
              <span className="tracking-metric-unit">sessions</span>
            </div>
            <div className="tracking-metric-footer">
              <span>{metrics.todaySessionsCount} logged today</span>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Main Split View: Live Focus Engine + Session History */}
      <div className="tracking-main-grid">
        {/* Left Column: Live Focus Engine Card */}
        <section className="tracking-engine-card">
          <div className="tracking-engine-header">
            <div className="tracking-engine-title-wrap">
              <h3 className="tracking-engine-title">Live Focus Engine</h3>
            </div>
            <Badge variant={isRunning ? 'success' : isPaused ? 'warning' : 'neutral'} dot>
              {isRunning ? 'Sprint In Progress' : isPaused ? 'Paused' : 'Ready'}
            </Badge>
          </div>

          {/* Mode Switcher */}
          <div className="tracking-mode-switcher">
            {Object.values(TIMER_MODES).map((mode) => (
              <button
                key={mode.id}
                type="button"
                className={`tracking-mode-btn ${timerMode === mode.id ? 'active' : ''}`}
                onClick={() => handleSwitchMode(mode.id)}
              >
                {mode.label}
              </button>
            ))}
          </div>

          {/* Timer Display Box */}
          <div className="tracking-timer-display-box">
            <div className={`tracking-timer-digits ${isRunning ? 'active' : ''}`}>
              {formatSecondsToTimer(displaySeconds)}
            </div>

            {TIMER_MODES[timerMode].isCountdown && (
              <div className="tracking-timer-progress-track">
                <div
                  className="tracking-timer-progress-bar"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
            )}
          </div>

          {/* Action Controls */}
          <div className="tracking-timer-controls">
            {!isRunning && !isPaused && (
              <Button
                variant="primary"
                size="lg"
                icon={<Play size={18} />}
                onClick={handleStart}
              >
                Start Sprint
              </Button>
            )}

            {isRunning && (
              <Button
                variant="outline"
                size="lg"
                icon={<Pause size={18} />}
                onClick={handlePause}
              >
                Pause
              </Button>
            )}

            {isPaused && (
              <Button
                variant="primary"
                size="lg"
                icon={<Play size={18} />}
                onClick={handleResume}
              >
                Resume
              </Button>
            )}

            {(isRunning || isPaused) && (
              <Button
                variant="secondary"
                size="lg"
                icon={<Square size={16} />}
                onClick={handleStopAndLog}
              >
                Stop & Log
              </Button>
            )}

            <Button
              variant="ghost"
              size="lg"
              icon={<RotateCcw size={16} />}
              onClick={handleReset}
              title="Reset Timer"
              aria-label="Reset Timer"
            >
              Reset
            </Button>
          </div>

          {/* Session Metadata Form */}
          <div className="tracking-session-form">
            {/* Task Title */}
            <div className="tracking-field-row">
              <label className="tracking-field-label" htmlFor="tracking-task-title">
                Focus Objective / Task Title
              </label>
              <input
                id="tracking-task-title"
                type="text"
                className="tracking-input"
                placeholder="e.g. Implement single-user auth route guard"
                value={taskTitle}
                onChange={(e) => setTaskTitle(e.target.value)}
                list="tracking-existing-tasks"
              />
              <datalist id="tracking-existing-tasks">
                {existingTasks.map((t) => (
                  <option key={t.id} value={t.title} />
                ))}
              </datalist>
            </div>

            {/* Project & Category row */}
            <div className="tracking-field-row">
              <label className="tracking-field-label" htmlFor="tracking-project-select">
                Associated Project
              </label>
              <select
                id="tracking-project-select"
                className="tracking-select"
                value={projectName}
                onChange={(e) => setProjectName(e.target.value)}
              >
                {availableProjects.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </div>

            {/* Category Chips */}
            <div className="tracking-field-row">
              <label className="tracking-field-label">Category</label>
              <div className="tracking-category-chips">
                {Object.keys(TRACKING_CATEGORIES).map((catKey) => {
                  const cat = TRACKING_CATEGORIES[catKey];
                  const isSelected = category === catKey;
                  return (
                    <button
                      key={catKey}
                      type="button"
                      className="tracking-cat-chip"
                      style={
                        isSelected
                          ? {
                              backgroundColor: cat.bg,
                              borderColor: cat.color,
                              color: '#FFFFFF',
                            }
                          : {}
                      }
                      onClick={() => setCategory(catKey)}
                    >
                      <span
                        className="tracking-cat-dot"
                        style={{ backgroundColor: cat.color }}
                      />
                      <span>{cat.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Notes */}
            <div className="tracking-field-row">
              <label className="tracking-field-label" htmlFor="tracking-notes">
                Session Notes (Optional)
              </label>
              <textarea
                id="tracking-notes"
                className="tracking-textarea"
                rows={2}
                placeholder="Key accomplishments or technical breakthroughs..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
              />
            </div>
          </div>
        </section>

        {/* Right Column: Sessions History */}
        <section className="tracking-history-card">
          <div className="tracking-history-header">
            <div className="tracking-history-title-wrap">
              <h3 className="tracking-history-title">Logged Focus Sessions</h3>
              <Badge variant="violet" size="sm">
                {filteredSessions.length}
              </Badge>
            </div>

            <div className="tracking-history-filters">
              {/* Period Tabs */}
              <button
                type="button"
                className={`tracking-filter-tab ${historyPeriodFilter === 'all' ? 'active' : ''}`}
                onClick={() => setHistoryPeriodFilter('all')}
              >
                All
              </button>
              <button
                type="button"
                className={`tracking-filter-tab ${historyPeriodFilter === 'today' ? 'active' : ''}`}
                onClick={() => setHistoryPeriodFilter('today')}
              >
                Today
              </button>
              <button
                type="button"
                className={`tracking-filter-tab ${historyPeriodFilter === 'week' ? 'active' : ''}`}
                onClick={() => setHistoryPeriodFilter('week')}
              >
                This Week
              </button>

              {/* Project Filter */}
              <select
                className="tracking-select"
                style={{ width: 'auto', padding: '4px 10px' }}
                value={historyProjectFilter}
                onChange={(e) => setHistoryProjectFilter(e.target.value)}
                aria-label="Filter by project"
              >
                <option value="all">All Projects</option>
                {availableProjects.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Sessions List */}
          {filteredSessions.length === 0 ? (
            <div className="tracking-empty-state">
              <Clock size={28} className="text-zinc-500" />
              <p style={{ fontWeight: 600, color: 'var(--text-primary)', margin: '4px 0 0 0' }}>
                No focus sessions logged for this filter
              </p>
              <span style={{ fontSize: '12px' }}>
                Start a timer sprint on the left to record your deep work.
              </span>
            </div>
          ) : (
            <div className="tracking-sessions-list">
              {filteredSessions.map((session) => {
                const catConfig = TRACKING_CATEGORIES[session.category] || TRACKING_CATEGORIES['Deep Work'];

                return (
                  <div key={session.id} className="tracking-session-row">
                    <div className="tracking-session-left">
                      <div className="tracking-session-duration-badge">
                        <span className="tracking-session-duration">
                          {formatDurationHuman(session.durationSeconds)}
                        </span>
                        <span className="tracking-session-times">
                          {session.startTime} – {session.endTime}
                        </span>
                      </div>

                      <div className="tracking-session-details">
                        <div className="tracking-session-title-line">
                          <h4 className="tracking-session-title">{session.taskTitle}</h4>
                          <span
                            className="tracking-cat-chip"
                            style={{
                              backgroundColor: catConfig.bg,
                              borderColor: catConfig.border,
                              color: catConfig.color,
                              padding: '2px 6px',
                              fontSize: '10px',
                            }}
                          >
                            <span
                              className="tracking-cat-dot"
                              style={{ backgroundColor: catConfig.color }}
                            />
                            {session.category}
                          </span>
                          {session.project && (
                            <span className="tracking-session-project-tag">
                              • {session.project}
                            </span>
                          )}
                        </div>
                        {session.notes && (
                          <p className="tracking-session-notes">{session.notes}</p>
                        )}
                      </div>
                    </div>

                    <div className="tracking-session-actions">
                      <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                        {session.date}
                      </span>
                      <button
                        type="button"
                        className="tracking-delete-btn"
                        onClick={() => handleOpenDelete(session)}
                        title="Delete Session"
                        aria-label="Delete Session"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>

      {/* Delete Confirmation Modal */}
      <DeleteSessionModal
        isOpen={isDeleteModalOpen}
        onClose={() => {
          setIsDeleteModalOpen(false);
          setSessionToDelete(null);
        }}
        onConfirm={handleConfirmDelete}
        sessionTitle={sessionToDelete?.taskTitle || ''}
        sessionDuration={
          sessionToDelete ? formatDurationHuman(sessionToDelete.durationSeconds) : ''
        }
      />
    </div>
  );
};

export default TimeTrackingPage;
