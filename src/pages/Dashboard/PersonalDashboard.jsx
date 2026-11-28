import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  Clock,
  CheckCircle2,
  Circle,
  Play,
  Pause,
  RotateCcw,
  CalendarDays,
  CheckSquare,
  BarChart3,
  ArrowRight,
  Zap,
  FolderKanban,
} from 'lucide-react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../../components/cards/Card/Card';
import { Button } from '../../components/common/Button/Button';
import { Badge } from '../../components/common/Badge/Badge';
import { useAuth } from '../../hooks/useAuth';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { loadTasksFromStorage, saveTasksToStorage, getTodayString } from '../Tasks/utils/taskStorage';
import { loadPlannerBlocks, PLANNER_CATEGORIES, timeToMinutes, generateDayTemplate } from '../Planner/utils/plannerStorage';
import {
  loadTrackingSessions,
  loadActiveTimer,
  saveActiveTimer,
  isDateThisWeek,
} from '../TimeTracking/utils/timeTrackingStorage';
import { loadUserSettings } from '../Settings/utils/settingsStorage';
import './Dashboard.css';

const CustomChartTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    const focusVal = payload[0]?.value || 0;
    const recoveryVal = payload[1]?.value || 0;
    const total = (focusVal + recoveryVal).toFixed(1);

    return (
      <div className="chart-custom-tooltip font-mono">
        <div className="tooltip-title">{label} Breakdown</div>
        <div className="tooltip-item text-accent">
          <span>Deep Work:</span>
          <span>{focusVal} hrs</span>
        </div>
        <div className="tooltip-item text-muted">
          <span>Recovery:</span>
          <span>{recoveryVal} hrs</span>
        </div>
        <div className="tooltip-total">
          <span>Total Tracked:</span>
          <span>{total} hrs</span>
        </div>
      </div>
    );
  }
  return null;
};

export const PersonalDashboard = () => {
  const { user } = useAuth();
  const [currentDate] = useState(() => new Date());
  const todayStr = useMemo(() => getTodayString(), []);

  // 1. Live stored data states
  const [tasks, setTasks] = useState(() => loadTasksFromStorage());
  const [plannerBlocks, setPlannerBlocks] = useState(() => {
    const all = loadPlannerBlocks();
    const todayBlocks = all.filter((b) => b.date === getTodayString());
    return todayBlocks.length > 0 ? todayBlocks : generateDayTemplate(getTodayString());
  });
  const [sessions, setSessions] = useState(() => loadTrackingSessions());
  const [userSettings, setUserSettings] = useState(() => loadUserSettings());
  const [activeTimer, setActiveTimer] = useState(() => loadActiveTimer());

  // Reload all data if storage changes in other tabs/pages
  const reloadData = useCallback(() => {
    setTasks(loadTasksFromStorage());
    const all = loadPlannerBlocks();
    const todayBlocks = all.filter((b) => b.date === getTodayString());
    setPlannerBlocks(todayBlocks.length > 0 ? todayBlocks : generateDayTemplate(getTodayString()));
    setSessions(loadTrackingSessions());
    setUserSettings(loadUserSettings());
    setActiveTimer(loadActiveTimer());
  }, []);

  useEffect(() => {
    window.addEventListener('storage', reloadData);
    return () => window.removeEventListener('storage', reloadData);
  }, [reloadData]);

  // 2. Live Focus Sprint Timer State
  const [timerSeconds, setTimerSeconds] = useState(() => {
    if (activeTimer?.isRunning && activeTimer?.startTimestamp) {
      const elapsed = Math.floor((Date.now() - activeTimer.startTimestamp) / 1000);
      return (activeTimer.accumulatedSeconds || 0) + elapsed;
    }
    return activeTimer?.accumulatedSeconds || 0;
  });
  const [isRunning, setIsRunning] = useState(() => Boolean(activeTimer?.isRunning));

  useEffect(() => {
    let interval = null;
    if (isRunning) {
      interval = setInterval(() => {
        setTimerSeconds((prev) => prev + 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isRunning]);

  const formatTimerDigits = (totalSec) => {
    const h = String(Math.floor(totalSec / 3600)).padStart(2, '0');
    const m = String(Math.floor((totalSec % 3600) / 60)).padStart(2, '0');
    const s = String(totalSec % 60).padStart(2, '0');
    return `${h}:${m}:${s}`;
  };

  const handleToggleTimer = () => {
    if (isRunning) {
      setIsRunning(false);
      saveActiveTimer({
        ...activeTimer,
        isRunning: false,
        isPaused: true,
        accumulatedSeconds: timerSeconds,
        startTimestamp: null,
      });
    } else {
      setIsRunning(true);
      saveActiveTimer({
        ...activeTimer,
        isRunning: true,
        isPaused: false,
        startTimestamp: Date.now(),
        accumulatedSeconds: timerSeconds,
      });
    }
  };

  const handleResetTimer = () => {
    setIsRunning(false);
    setTimerSeconds(0);
    saveActiveTimer(null);
  };

  // 3. Derived Top Metrics
  // Metric 1: Focus Logged Today
  const todayTrackedSeconds = useMemo(() => {
    return sessions
      .filter((s) => s.date === todayStr)
      .reduce((acc, s) => acc + (s.durationSeconds || 0), 0);
  }, [sessions, todayStr]);

  const dailyGoalHours = userSettings.dailyFocusGoal || 4.0;
  const todayLoggedHours = Number((todayTrackedSeconds / 3600).toFixed(1));
  const dailyGoalSeconds = dailyGoalHours * 3600;
  const sprintProgressPercent = Math.min(100, Math.round((todayTrackedSeconds / Math.max(1, dailyGoalSeconds)) * 100));

  // Metric 2: Tasks Completed
  const completedCount = useMemo(() => tasks.filter((t) => t.completed).length, [tasks]);
  const pendingCount = tasks.length - completedCount;
  const taskCompletionPercent = tasks.length > 0 ? Math.round((completedCount / tasks.length) * 100) : 0;

  // Toggle task
  const toggleTask = (id) => {
    const updated = tasks.map((t) => (t.id === id ? { ...t, completed: !t.completed, updatedAt: new Date().toISOString() } : t));
    setTasks(updated);
    saveTasksToStorage(updated);
    window.dispatchEvent(new Event('storage'));
  };

  // Metric 3: Active 24h Block
  const activeBlockInfo = useMemo(() => {
    const currentMins = currentDate.getHours() * 60 + currentDate.getMinutes();

    // Find block matching current time
    let active = plannerBlocks.find((b) => {
      const s = timeToMinutes(b.startTime);
      const e = timeToMinutes(b.endTime);
      return currentMins >= s && currentMins < e;
    });

    // If none, find next upcoming block
    if (!active) {
      active = plannerBlocks.find((b) => timeToMinutes(b.startTime) > currentMins);
    }

    if (!active && plannerBlocks.length > 0) {
      active = plannerBlocks[0];
    }

    return active || {
      category: 'Deep Work',
      title: 'High-Impact Engineering Sprint',
      startTime: '09:00',
      endTime: '12:00',
    };
  }, [plannerBlocks, currentDate]);

  // Metric 4: Weekly Focus Output
  const weeklyFocusHours = useMemo(() => {
    const sec = sessions
      .filter((s) => isDateThisWeek(s.date))
      .reduce((acc, s) => acc + (s.durationSeconds || 0), 0);
    return Number((sec / 3600).toFixed(1));
  }, [sessions]);

  const weeklyGoalHours = userSettings.weeklyFocusGoal || 25.0;
  const weeklyPercent = Math.min(100, Math.round((weeklyFocusHours / Math.max(1, weeklyGoalHours)) * 100));

  // 4. Weekly Focus Breakdown Chart Data (Real 7 Days of Current Week)
  const weeklyChartData = useMemo(() => {
    const dayOfWeek = (currentDate.getDay() + 6) % 7; // Monday = 0
    const monday = new Date(currentDate);
    monday.setDate(currentDate.getDate() - dayOfWeek);

    const dayLabels = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    const pad = (n) => String(n).padStart(2, '0');

    return dayLabels.map((label, idx) => {
      const dayDate = new Date(monday);
      dayDate.setDate(monday.getDate() + idx);
      const dateStr = `${dayDate.getFullYear()}-${pad(dayDate.getMonth() + 1)}-${pad(dayDate.getDate())}`;

      const focusSec = sessions
        .filter((s) => s.date === dateStr)
        .reduce((acc, s) => acc + (s.durationSeconds || 0), 0);

      // Recovery / break from planner blocks
      const allP = loadPlannerBlocks();
      const dayPlanner = allP.filter((b) => b.date === dateStr);
      let recoveryMins = 0;
      dayPlanner.forEach((b) => {
        if (b.category === 'Sleep' || b.category === 'Break' || b.category === 'Personal Time') {
          const s = timeToMinutes(b.startTime);
          const e = timeToMinutes(b.endTime);
          recoveryMins += Math.max(0, e - s);
        }
      });

      const focusHours = Number((focusSec / 3600).toFixed(1));
      const recoveryHours = Number((recoveryMins / 60).toFixed(1));

      return {
        day: label,
        focus: focusHours,
        recovery: recoveryHours > 0 ? recoveryHours : 2.0,
      };
    });
  }, [sessions, currentDate]);

  // 5. Priority Tasks for Dashboard (top 4 tasks, pending first)
  const dashboardTasks = useMemo(() => {
    const list = [...tasks];
    list.sort((a, b) => {
      if (a.completed !== b.completed) return a.completed ? 1 : -1;
      const weight = { High: 3, Medium: 2, Low: 1 };
      return (weight[b.priority] || 1) - (weight[a.priority] || 1);
    });
    return list.slice(0, 4);
  }, [tasks]);

  return (
    <div className="dashboard-view">
      {/* 1. Greeting & Briefing Banner */}
      <section className="dashboard-hero-banner">
        <div className="dashboard-hero-glow" aria-hidden="true" />
        <div className="dashboard-hero-content">
          <div className="dashboard-badge-row">
            <Badge variant="violet" dot size="sm">
              Single-User Private Workspace
            </Badge>
            <Badge variant="neutral" size="sm">
              Personal Productivity OS
            </Badge>
          </div>
          <h1 className="dashboard-greeting-title">
            Welcome back, <span className="text-accent">{user?.name || 'Owner'}</span>
          </h1>
          <p className="dashboard-greeting-subtitle">
            <strong>Make Every Hour Count.</strong> You have {pendingCount} tasks pending and {plannerBlocks.length} scheduled time blocks for today.
          </p>
        </div>
      </section>

      {/* 2. Top Metrics Grid: 4 Consistent Premium Metric Cards */}
      <section className="dashboard-metrics-grid">
        {/* Metric 1: Focus Logged Today */}
        <div className="dashboard-metric-card">
          <div className="metric-card-top">
            <span className="metric-card-label">Focus Logged Today</span>
            <div className="metric-card-icon-wrap metric-icon-violet">
              <Clock size={17} strokeWidth={2.2} />
            </div>
          </div>
          <div className="metric-card-value font-mono">
            {todayLoggedHours} <span className="metric-value-unit">hrs</span>
          </div>
          <div className="metric-card-progress-wrap">
            <div className="metric-mini-progress-track">
              <div className="metric-mini-progress-bar" style={{ width: `${sprintProgressPercent}%` }} />
            </div>
            <div className="metric-card-footer">
              <span className="text-accent font-mono font-medium">Goal: {dailyGoalHours}h</span>
              <span className="metric-dot-separator">•</span>
              <span className="metric-footer-note font-mono">{sprintProgressPercent}% achieved</span>
            </div>
          </div>
        </div>

        {/* Metric 2: Tasks Completed */}
        <div className="dashboard-metric-card">
          <div className="metric-card-top">
            <span className="metric-card-label">Tasks Completed</span>
            <div className="metric-card-icon-wrap metric-icon-success">
              <CheckCircle2 size={17} strokeWidth={2.2} />
            </div>
          </div>
          <div className="metric-card-value font-mono">
            {completedCount} <span className="metric-value-total">/ {tasks.length}</span>
          </div>
          <div className="metric-card-progress-wrap">
            <div className="metric-mini-progress-track">
              <div
                className="metric-mini-progress-bar bg-success"
                style={{ width: `${taskCompletionPercent}%` }}
              />
            </div>
            <div className="metric-card-footer">
              <span className="text-success font-mono font-medium">{taskCompletionPercent}% complete</span>
              <span className="metric-dot-separator">•</span>
              <span className="metric-footer-note">{pendingCount} pending</span>
            </div>
          </div>
        </div>

        {/* Metric 3: Active 24h Block */}
        <div className="dashboard-metric-card">
          <div className="metric-card-top">
            <span className="metric-card-label">Active 24h Block</span>
            <div className="metric-card-icon-wrap metric-icon-sky">
              <CalendarDays size={17} strokeWidth={2.2} />
            </div>
          </div>
          <div className="metric-card-value text-accent" style={{ fontSize: '1.35rem', letterSpacing: '-0.01em' }}>
            {activeBlockInfo.category}
          </div>
          <div className="metric-card-progress-wrap">
            <div className="metric-mini-progress-track">
              <div className="metric-mini-progress-bar bg-sky" style={{ width: '100%' }} />
            </div>
            <div className="metric-card-footer">
              <span className="font-mono text-accent font-medium">{activeBlockInfo.startTime} – {activeBlockInfo.endTime}</span>
              <span className="metric-dot-separator">•</span>
              <span className="metric-footer-note">{activeBlockInfo.title}</span>
            </div>
          </div>
        </div>

        {/* Metric 4: Weekly Focus Output */}
        <div className="dashboard-metric-card">
          <div className="metric-card-top">
            <span className="metric-card-label">Weekly Focus Output</span>
            <div className="metric-card-icon-wrap metric-icon-warning">
              <Zap size={17} strokeWidth={2.2} />
            </div>
          </div>
          <div className="metric-card-value font-mono">
            {weeklyFocusHours} <span className="metric-value-unit">hrs</span>
          </div>
          <div className="metric-card-progress-wrap">
            <div className="metric-mini-progress-track">
              <div className="metric-mini-progress-bar bg-amber" style={{ width: `${weeklyPercent}%` }} />
            </div>
            <div className="metric-card-footer">
              <span className="text-success font-mono font-medium">{weeklyPercent}% of weekly target</span>
              <span className="metric-dot-separator">•</span>
              <span className="metric-footer-note">Goal: {weeklyGoalHours}h</span>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Middle Grid: Live Focus Engine & 24h Visual Horizon */}
      <section className="dashboard-grid-two">
        {/* Live Focus Sprint Engine */}
        <Card className="active-timer-card">
          <CardHeader>
            <div className="section-card-header-row">
              <div className="section-card-title-group">
                <Clock size={18} className="text-accent" />
                <CardTitle>Live Focus Engine</CardTitle>
              </div>
              <Badge variant={isRunning ? 'violet' : 'neutral'} dot size="sm">
                {isRunning ? 'Active Sprint' : 'Sprint Paused'}
              </Badge>
            </div>
            <CardDescription>
              Time-block your high-priority sprints without distraction.
            </CardDescription>
          </CardHeader>

          <CardContent>
            <div className="timer-display-box">
              <div className="timer-task-info">
                <div className="timer-task-left">
                  <span className="timer-badge-label font-mono">ACTIVE TARGET</span>
                  <span className="timer-current-task">
                    {activeTimer?.taskTitle || dashboardTasks[0]?.title || 'Core Focus Sprint'}
                  </span>
                </div>
                <Badge variant="violet" size="sm">Core Focus</Badge>
              </div>

              <div className="timer-digits-row">
                <span className="timer-huge-digits">{formatTimerDigits(timerSeconds)}</span>
                <div className="timer-target-tag font-mono">
                  <span>/ {dailyGoalHours}h Daily Goal</span>
                </div>
              </div>

              <div className="timer-progress-track">
                <div
                  className="timer-progress-bar"
                  style={{ width: `${sprintProgressPercent}%` }}
                />
              </div>
            </div>

            <div className="timer-actions-row">
              <Button
                variant={isRunning ? 'secondary' : 'primary'}
                size="md"
                iconLeft={isRunning ? Pause : Play}
                onClick={handleToggleTimer}
                className="timer-primary-btn"
              >
                {isRunning ? 'Pause Sprint' : 'Resume Sprint'}
              </Button>
              <Button
                variant="secondary"
                size="md"
                iconLeft={RotateCcw}
                onClick={handleResetTimer}
                title="Reset timer"
              >
                Reset
              </Button>
              <Link to="/time-tracking" className="timer-open-link">
                <Button variant="ghost" size="md" iconRight={ArrowRight}>
                  Open Tracker
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>

        {/* 24-Hour Horizon Snapshot */}
        <Card className="horizon-card">
          <CardHeader>
            <div className="section-card-header-row">
              <div className="section-card-title-group">
                <CalendarDays size={18} className="text-accent" />
                <CardTitle>Today's 24-Hour Horizon</CardTitle>
              </div>
              <Link to="/planner">
                <Badge variant="violet" size="sm" style={{ cursor: 'pointer' }}>
                  Open Full Planner →
                </Badge>
              </Link>
            </div>
            <CardDescription>
              Intuitive visual map of your 24.0 hours across rest, work, study, and life.
            </CardDescription>
          </CardHeader>

          <CardContent>
            {/* Horizontal Timeline Bar */}
            <div className="timeline-horizon-preview">
              <div className="horizon-bar-track">
                {plannerBlocks.map((block) => {
                  const s = timeToMinutes(block.startTime);
                  const e = timeToMinutes(block.endTime);
                  const widthPercent = Math.max(0.5, ((e - s) / 1440) * 100);
                  const catConfig = PLANNER_CATEGORIES[block.category] || PLANNER_CATEGORIES['Deep Work'];
                  const isActive = block.id === activeBlockInfo.id;

                  return (
                    <div
                      key={block.id}
                      style={{
                        width: `${widthPercent}%`,
                        backgroundColor: catConfig.color,
                      }}
                      title={`${block.category}: ${block.title} (${block.startTime} – ${block.endTime})`}
                      className={`horizon-bar-segment ${isActive ? 'horizon-segment-active' : ''}`}
                    />
                  );
                })}
              </div>

              {/* Time Milestone Ruler & Labels */}
              <div className="horizon-ruler">
                <div className="horizon-ruler-tick tick-00">
                  <div className="horizon-ruler-line" />
                  <span className="horizon-ruler-label">00:00</span>
                </div>
                <div className="horizon-ruler-tick tick-06">
                  <div className="horizon-ruler-line" />
                  <span className="horizon-ruler-label">06:00</span>
                </div>
                <div className="horizon-ruler-tick tick-12">
                  <div className="horizon-ruler-line" />
                  <span className="horizon-ruler-label">12:00</span>
                </div>
                <div className="horizon-ruler-tick tick-18">
                  <div className="horizon-ruler-line" />
                  <span className="horizon-ruler-label">18:00</span>
                </div>
                <div className="horizon-ruler-tick tick-24">
                  <div className="horizon-ruler-line" />
                  <span className="horizon-ruler-label">24:00</span>
                </div>
              </div>

              {/* Category Color Legend */}
              <div className="horizon-legend-row">
                <span className="horizon-legend-item">
                  <span className="legend-color-dot" style={{ backgroundColor: '#334155' }} />
                  <span className="legend-text">Sleep</span>
                </span>
                <span className="horizon-legend-item">
                  <span className="legend-color-dot" style={{ backgroundColor: '#8B5CF6' }} />
                  <span className="legend-text">Deep Work</span>
                </span>
                <span className="horizon-legend-item">
                  <span className="legend-color-dot" style={{ backgroundColor: '#6366F1' }} />
                  <span className="legend-text">Work</span>
                </span>
                <span className="horizon-legend-item">
                  <span className="legend-color-dot" style={{ backgroundColor: '#0EA5E9' }} />
                  <span className="legend-text">Study</span>
                </span>
                <span className="horizon-legend-item">
                  <span className="legend-color-dot" style={{ backgroundColor: '#10B981' }} />
                  <span className="legend-text">Break</span>
                </span>
                <span className="horizon-legend-item">
                  <span className="legend-color-dot" style={{ backgroundColor: '#F43F5E' }} />
                  <span className="legend-text">Personal</span>
                </span>
              </div>
            </div>
          </CardContent>
        </Card>
      </section>

      {/* 4. Bottom Grid: Priority Tasks & Weekly Focus Analytics */}
      <section className="dashboard-grid-two">
        {/* Priority Tasks Card */}
        <Card className="priority-tasks-section">
          <CardHeader>
            <div className="section-card-header-row">
              <div className="section-card-title-group">
                <CheckSquare size={18} className="text-accent" />
                <CardTitle>Priority Tasks Today</CardTitle>
                <Badge variant="violet" size="sm">
                  {completedCount}/{tasks.length}
                </Badge>
              </div>
              <Link to="/tasks">
                <Button variant="ghost" size="sm" iconRight={ArrowRight}>
                  View All Tasks
                </Button>
              </Link>
            </div>
            <CardDescription>
              High-leverage deliverables scheduled for completion today.
            </CardDescription>
          </CardHeader>

          <CardContent>
            {dashboardTasks.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '24px 0', color: 'var(--text-muted)', fontSize: '13px' }}>
                No tasks created yet. Click "View All Tasks" to add your priorities.
              </div>
            ) : (
              <div className="dashboard-task-list">
                {dashboardTasks.map((task) => (
                  <div
                    key={task.id}
                    className={`dashboard-task-item ${task.completed ? 'completed' : ''}`}
                  >
                    <div className="task-item-left">
                      <button
                        type="button"
                        className={`task-checkbox-btn ${task.completed ? 'checked' : ''}`}
                        onClick={() => toggleTask(task.id)}
                        aria-label={task.completed ? 'Mark incomplete' : 'Mark completed'}
                      >
                        {task.completed ? (
                          <CheckCircle2 size={19} className="task-check-icon checked" />
                        ) : (
                          <Circle size={19} className="task-check-icon unchecked" />
                        )}
                      </button>
                      <span className="task-item-title">{task.title}</span>
                    </div>

                    <div className="task-item-right">
                      {task.project && (
                        <span className="task-project-pill font-mono">
                          <FolderKanban size={11} className="task-project-icon" />
                          {task.project}
                        </span>
                      )}
                      <Badge
                        variant={task.priority === 'High' ? 'violet' : task.priority === 'Medium' ? 'neutral' : 'neutral'}
                        size="sm"
                      >
                        {task.priority}
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Weekly Productivity Analytics Preview */}
        <Card className="dashboard-analytics-section">
          <CardHeader>
            <div className="section-card-header-row">
              <div className="section-card-title-group">
                <BarChart3 size={18} className="text-accent" />
                <CardTitle>Weekly Focus Breakdown</CardTitle>
              </div>
              <Link to="/reports">
                <Button variant="ghost" size="sm" iconRight={ArrowRight}>
                  Full Reports
                </Button>
              </Link>
            </div>
            <CardDescription>
              Hours tracked in Deep Work vs Recovery throughout this week.
            </CardDescription>
          </CardHeader>

          <CardContent>
            {/* Chart Legend Summary */}
            <div className="chart-legend-row">
              <span className="chart-legend-item">
                <span className="legend-color-dot" style={{ backgroundColor: 'var(--accent-primary)' }} />
                <span className="legend-text">Deep Work</span>
              </span>
              <span className="chart-legend-item">
                <span className="legend-color-dot" style={{ backgroundColor: '#475569' }} />
                <span className="legend-text">Recovery / Other</span>
              </span>
            </div>

            <div className="dashboard-chart-container">
              <ResponsiveContainer width="100%" height={240}>
                <BarChart data={weeklyChartData} barGap={6} margin={{ top: 10, right: 10, left: -16, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" vertical={false} />
                  <XAxis
                    dataKey="day"
                    stroke="var(--text-secondary)"
                    fontSize={12}
                    tickLine={false}
                    axisLine={{ stroke: 'var(--border-subtle)' }}
                  />
                  <YAxis
                    stroke="var(--text-secondary)"
                    fontSize={12}
                    tickLine={false}
                    axisLine={false}
                    unit="h"
                  />
                  <Tooltip content={<CustomChartTooltip />} />
                  <Bar
                    dataKey="focus"
                    name="Deep Work"
                    fill="var(--accent-primary)"
                    radius={[5, 5, 0, 0]}
                  />
                  <Bar
                    dataKey="recovery"
                    name="Recovery"
                    fill="#475569"
                    radius={[5, 5, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </section>
    </div>
  );
};

export default PersonalDashboard;
