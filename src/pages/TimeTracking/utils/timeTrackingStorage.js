/**
 * Time Tracking Storage & Math Utilities for 24horc
 * Storage Keys:
 * - Sessions History: '24horc_tracking_sessions'
 * - Live Timer State: '24horc_active_timer'
 */

export const SESSIONS_STORAGE_KEY = '24horc_tracking_sessions';
export const ACTIVE_TIMER_STORAGE_KEY = '24horc_active_timer';

export const TRACKING_CATEGORIES = {
  'Deep Work': {
    name: 'Deep Work',
    color: '#8B5CF6',
    bg: 'rgba(139, 92, 246, 0.16)',
    border: 'rgba(139, 92, 246, 0.35)',
  },
  'Engineering': {
    name: 'Engineering',
    color: '#6366F1',
    bg: 'rgba(99, 102, 241, 0.16)',
    border: 'rgba(99, 102, 241, 0.35)',
  },
  'Study': {
    name: 'Study',
    color: '#0EA5E9',
    bg: 'rgba(14, 165, 233, 0.16)',
    border: 'rgba(14, 165, 233, 0.35)',
  },
  'Code Review': {
    name: 'Code Review',
    color: '#10B981',
    bg: 'rgba(16, 185, 129, 0.16)',
    border: 'rgba(16, 185, 129, 0.35)',
  },
  'Architecture': {
    name: 'Architecture',
    color: '#EAB308',
    bg: 'rgba(234, 179, 8, 0.16)',
    border: 'rgba(234, 179, 8, 0.35)',
  },
  'General Work': {
    name: 'General Work',
    color: '#94A3B8',
    bg: 'rgba(148, 163, 184, 0.16)',
    border: 'rgba(148, 163, 184, 0.35)',
  },
};

// Pad number to 2 digits
const pad = (n) => String(n).padStart(2, '0');

// Format seconds into HH:MM:SS
export const formatSecondsToTimer = (totalSeconds) => {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const h = Math.floor(safe / 3600);
  const m = Math.floor((safe % 3600) / 60);
  const s = safe % 60;
  if (h > 0) {
    return `${pad(h)}:${pad(m)}:${pad(s)}`;
  }
  return `${pad(m)}:${pad(s)}`;
};

// Format duration into compact human readable string (e.g. "1h 45m" or "25m 12s")
export const formatDurationHuman = (totalSeconds) => {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const h = Math.floor(safe / 3600);
  const m = Math.floor((safe % 3600) / 60);
  const s = safe % 60;

  if (h > 0 && m > 0) return `${h}h ${m}m`;
  if (h > 0) return `${h}h`;
  if (m > 0) return `${m}m ${s}s`;
  return `${s}s`;
};

// Format seconds to decimal hours (e.g. 1.8 hrs)
export const secondsToHoursDecimal = (seconds) => {
  return Number((Math.max(0, seconds) / 3600).toFixed(1));
};

// Format date to local YYYY-MM-DD
export const getTodayString = () => {
  const now = new Date();
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
};

// Check if a date string is within the current week (Mon-Sun)
export const isDateThisWeek = (dateStr) => {
  if (!dateStr) return false;
  const now = new Date();
  const [y, m, d] = dateStr.split('-').map(Number);
  const target = new Date(y, m - 1, d);

  const dayOfWeek = (now.getDay() + 6) % 7; // Monday = 0
  const monday = new Date(now);
  monday.setDate(now.getDate() - dayOfWeek);
  monday.setHours(0, 0, 0, 0);

  const sunday = new Date(monday);
  sunday.setDate(monday.getDate() + 6);
  sunday.setHours(23, 59, 59, 999);

  return target >= monday && target <= sunday;
};

// Initial sample tracking sessions
export const getInitialSessions = () => {
  const today = getTodayString();
  const d = new Date();
  const yesterdayDate = new Date(d);
  yesterdayDate.setDate(d.getDate() - 1);
  const yesterday = `${yesterdayDate.getFullYear()}-${pad(yesterdayDate.getMonth() + 1)}-${pad(yesterdayDate.getDate())}`;

  return [
    {
      id: 'session-init-1',
      date: today,
      startTime: '08:30',
      endTime: '10:30',
      durationSeconds: 7200, // 2h
      taskTitle: 'Core Single-User Auth Architecture',
      project: '24horc Core',
      category: 'Deep Work',
      mode: 'stopwatch',
      notes: 'Implemented secure client-side session guards and route handlers.',
      createdAt: new Date().toISOString(),
    },
    {
      id: 'session-init-2',
      date: today,
      startTime: '11:00',
      endTime: '11:50',
      durationSeconds: 3000, // 50m
      taskTitle: '24-Hour Horizon Visual Timeline',
      project: '24horc Core',
      category: 'Engineering',
      mode: 'pomodoro',
      notes: 'Completed full-day milestone ruler and category color tracks.',
      createdAt: new Date().toISOString(),
    },
    {
      id: 'session-init-3',
      date: yesterday,
      startTime: '14:00',
      endTime: '15:45',
      durationSeconds: 6300, // 1h 45m
      taskTitle: 'Calendar Views & Unification Logic',
      project: '24horc Core',
      category: 'Architecture',
      mode: 'stopwatch',
      notes: 'Structured multi-view month, week and day schedule integration.',
      createdAt: new Date().toISOString(),
    },
    {
      id: 'session-init-4',
      date: yesterday,
      startTime: '16:15',
      endTime: '17:00',
      durationSeconds: 2700, // 45m
      taskTitle: 'Performance Profiling & Bundle Audit',
      project: 'System Health',
      category: 'Code Review',
      mode: 'pomodoro',
      notes: 'Audited vite bundle chunks and verified zero-warning oxlint rules.',
      createdAt: new Date().toISOString(),
    },
  ];
};

/**
 * Load Sessions from localStorage
 */
export const loadTrackingSessions = () => {
  try {
    const raw = localStorage.getItem(SESSIONS_STORAGE_KEY);
    if (!raw) {
      const init = getInitialSessions();
      saveTrackingSessions(init);
      return init;
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (err) {
    console.error('Failed to load tracking sessions:', err);
    return [];
  }
};

/**
 * Save Sessions to localStorage
 */
export const saveTrackingSessions = (sessions) => {
  try {
    localStorage.setItem(SESSIONS_STORAGE_KEY, JSON.stringify(sessions));
  } catch (err) {
    console.error('Failed to save tracking sessions:', err);
  }
};

/**
 * Load Active Timer from localStorage
 */
export const loadActiveTimer = () => {
  try {
    const raw = localStorage.getItem(ACTIVE_TIMER_STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

/**
 * Save Active Timer to localStorage
 */
export const saveActiveTimer = (timerState) => {
  try {
    if (!timerState) {
      localStorage.removeItem(ACTIVE_TIMER_STORAGE_KEY);
    } else {
      localStorage.setItem(ACTIVE_TIMER_STORAGE_KEY, JSON.stringify(timerState));
    }
  } catch (err) {
    console.error('Failed to save active timer:', err);
  }
};

/**
 * Metric Calculations from Sessions
 */
export const computeTrackingMetrics = (sessions = []) => {
  const todayStr = getTodayString();
  let todaySeconds = 0;
  let weekSeconds = 0;
  const daysWithFocus = new Set();

  sessions.forEach((s) => {
    const sec = s.durationSeconds || 0;
    if (s.date === todayStr) {
      todaySeconds += sec;
    }
    if (isDateThisWeek(s.date)) {
      weekSeconds += sec;
      daysWithFocus.add(s.date);
    }
  });

  const activeDaysCount = Math.max(1, daysWithFocus.size);
  const avgDailySeconds = Math.round(weekSeconds / activeDaysCount);

  return {
    todayHours: secondsToHoursDecimal(todaySeconds),
    todayFormatted: formatDurationHuman(todaySeconds),
    weekHours: secondsToHoursDecimal(weekSeconds),
    weekFormatted: formatDurationHuman(weekSeconds),
    avgDailyHours: secondsToHoursDecimal(avgDailySeconds),
    avgDailyFormatted: formatDurationHuman(avgDailySeconds),
    totalSessionsCount: sessions.length,
    todaySessionsCount: sessions.filter((s) => s.date === todayStr).length,
  };
};
