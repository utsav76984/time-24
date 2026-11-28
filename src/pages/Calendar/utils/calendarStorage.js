/**
 * Calendar Storage & Date Calculation Utilities for 24horc
 * Storage Keys:
 * - Events: '24horc_calendar_events'
 * - Tasks: '24horc_tasks_data'
 * - Planner Blocks: '24horc_planner_blocks'
 */

export const EVENTS_STORAGE_KEY = '24horc_calendar_events';
export const TASKS_STORAGE_KEY = '24horc_tasks_data';
export const PLANNER_STORAGE_KEY = '24horc_planner_blocks';

// Event Categories Configuration
export const EVENT_CATEGORIES = {
  Meeting: {
    name: 'Meeting',
    color: '#8B5CF6', // Electric Violet
    textColor: '#C4B5FD',
    bgSubtle: 'rgba(139, 92, 246, 0.16)',
    border: 'rgba(139, 92, 246, 0.35)',
  },
  Deadline: {
    name: 'Deadline',
    color: '#F43F5E', // Rose
    textColor: '#FDA4AF',
    bgSubtle: 'rgba(244, 63, 94, 0.16)',
    border: 'rgba(244, 63, 94, 0.35)',
  },
  Milestone: {
    name: 'Milestone',
    color: '#EAB308', // Amber
    textColor: '#FDE047',
    bgSubtle: 'rgba(234, 179, 8, 0.16)',
    border: 'rgba(234, 179, 8, 0.35)',
  },
  Reminder: {
    name: 'Reminder',
    color: '#0EA5E9', // Sky Blue
    textColor: '#7DD3FC',
    bgSubtle: 'rgba(14, 165, 233, 0.16)',
    border: 'rgba(14, 165, 233, 0.35)',
  },
  Personal: {
    name: 'Personal',
    color: '#10B981', // Emerald
    textColor: '#6EE7B7',
    bgSubtle: 'rgba(16, 185, 129, 0.16)',
    border: 'rgba(16, 185, 129, 0.35)',
  },
};

export const PRIORITY_CONFIG = {
  High: {
    label: 'High',
    color: '#EF4444',
    bg: 'rgba(239, 68, 68, 0.16)',
    border: 'rgba(239, 68, 68, 0.35)',
  },
  Medium: {
    label: 'Medium',
    color: '#F59E0B',
    bg: 'rgba(245, 158, 11, 0.16)',
    border: 'rgba(245, 158, 11, 0.35)',
  },
  Low: {
    label: 'Low',
    color: '#64748B',
    bg: 'rgba(100, 116, 139, 0.16)',
    border: 'rgba(100, 116, 139, 0.35)',
  },
};

// Pad number to 2 digits
export const padZero = (n) => String(n).padStart(2, '0');

// Get today's local date string YYYY-MM-DD
export const getTodayString = () => {
  const now = new Date();
  return `${now.getFullYear()}-${padZero(now.getMonth() + 1)}-${padZero(now.getDate())}`;
};

// Parse YYYY-MM-DD to year, month (1-based), day
export const parseDateString = (dateStr) => {
  if (!dateStr || typeof dateStr !== 'string') {
    const today = new Date();
    return {
      year: today.getFullYear(),
      month: today.getMonth() + 1,
      day: today.getDate(),
    };
  }
  const parts = dateStr.split('-').map(Number);
  return {
    year: parts[0],
    month: parts[1],
    day: parts[2] || 1,
  };
};

// Format YYYY-MM-DD
export const formatDateString = (year, month, day) => {
  return `${year}-${padZero(month)}-${padZero(day)}`;
};

// Offset date by delta days
export const offsetDateString = (dateStr, deltaDays) => {
  const { year, month, day } = parseDateString(dateStr);
  const d = new Date(year, month - 1, day);
  d.setDate(d.getDate() + deltaDays);
  return `${d.getFullYear()}-${padZero(d.getMonth() + 1)}-${padZero(d.getDate())}`;
};

// Month navigation helper
export const offsetMonth = (year, month, deltaMonths) => {
  const d = new Date(year, month - 1 + deltaMonths, 1);
  return {
    year: d.getFullYear(),
    month: d.getMonth() + 1,
  };
};

// Week navigation helper
export const offsetWeek = (dateStr, deltaWeeks) => {
  return offsetDateString(dateStr, deltaWeeks * 7);
};

// Human-readable formats
export const formatDisplayDate = (dateStr) => {
  if (!dateStr) return '';
  const { year, month, day } = parseDateString(dateStr);
  const d = new Date(year, month - 1, day);
  const weekdays = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return `${weekdays[d.getDay()]}, ${d.getDate()} ${months[d.getMonth()]} ${d.getFullYear()}`;
};

export const formatMonthYear = (year, month) => {
  const months = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December',
  ];
  return `${months[month - 1]} ${year}`;
};

export const formatWeekRange = (weekDays) => {
  if (!weekDays || weekDays.length === 0) return '';
  const first = weekDays[0];
  const last = weekDays[weekDays.length - 1];
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  const fParts = parseDateString(first.dateString);
  const lParts = parseDateString(last.dateString);

  if (fParts.year === lParts.year) {
    if (fParts.month === lParts.month) {
      return `${fParts.day} – ${lParts.day} ${months[fParts.month - 1]} ${fParts.year}`;
    }
    return `${fParts.day} ${months[fParts.month - 1]} – ${lParts.day} ${months[lParts.month - 1]} ${fParts.year}`;
  }
  return `${fParts.day} ${months[fParts.month - 1]} ${fParts.year} – ${lParts.day} ${months[lParts.month - 1]} ${lParts.year}`;
};

/**
 * Generate 35 or 42 grid cells for the monthly calendar view
 * Starting week on Monday (Mon=0 ... Sun=6)
 */
export const getMonthMatrix = (year, month) => {
  const firstDayOfMonth = new Date(year, month - 1, 1);
  const lastDayOfMonth = new Date(year, month, 0);
  const totalDaysInMonth = lastDayOfMonth.getDate();

  // Day of week for 1st of month: 0=Sun, 1=Mon, ..., 6=Sat
  // Remap to Monday=0, ..., Sunday=6
  const startDayOfWeek = (firstDayOfMonth.getDay() + 6) % 7;

  // Days in previous month
  const prevMonthLastDay = new Date(year, month - 1, 0).getDate();

  const todayStr = getTodayString();
  const cells = [];

  // 1. Previous month trailing days
  for (let i = startDayOfWeek - 1; i >= 0; i--) {
    const day = prevMonthLastDay - i;
    const prevMonthData = offsetMonth(year, month, -1);
    const dateStr = formatDateString(prevMonthData.year, prevMonthData.month, day);
    cells.push({
      dateString: dateStr,
      dayNumber: day,
      isCurrentMonth: false,
      isToday: dateStr === todayStr,
    });
  }

  // 2. Current month days
  for (let day = 1; day <= totalDaysInMonth; day++) {
    const dateStr = formatDateString(year, month, day);
    cells.push({
      dateString: dateStr,
      dayNumber: day,
      isCurrentMonth: true,
      isToday: dateStr === todayStr,
    });
  }

  // 3. Next month leading days (fill up to 35 or 42 cells)
  const remainingCells = (7 - (cells.length % 7)) % 7;
  const targetTotal = cells.length + remainingCells < 35 ? 35 : cells.length + remainingCells;
  const nextMonthData = offsetMonth(year, month, 1);

  let nextDay = 1;
  while (cells.length < targetTotal) {
    const dateStr = formatDateString(nextMonthData.year, nextMonthData.month, nextDay);
    cells.push({
      dateString: dateStr,
      dayNumber: nextDay,
      isCurrentMonth: false,
      isToday: dateStr === todayStr,
    });
    nextDay++;
  }

  return cells;
};

/**
 * Get 7 days of the week containing a specific date
 * Monday through Sunday
 */
export const getWeekDays = (dateStr) => {
  const { year, month, day } = parseDateString(dateStr);
  const d = new Date(year, month - 1, day);

  // Remap Sunday (0) to 6, Mon (1) to 0, etc.
  const dayOfWeek = (d.getDay() + 6) % 7;

  // Monday date
  const monday = new Date(d);
  monday.setDate(d.getDate() - dayOfWeek);

  const dayNames = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const fullDayNames = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  const todayStr = getTodayString();
  const week = [];

  for (let i = 0; i < 7; i++) {
    const current = new Date(monday);
    current.setDate(monday.getDate() + i);

    const cStr = `${current.getFullYear()}-${padZero(current.getMonth() + 1)}-${padZero(current.getDate())}`;
    week.push({
      dateString: cStr,
      dayNumber: current.getDate(),
      dayName: dayNames[i],
      fullDayName: fullDayNames[i],
      isToday: cStr === todayStr,
    });
  }

  return week;
};

// Initial sample events
export const getInitialEvents = () => {
  const today = getTodayString();
  const tomorrow = offsetDateString(today, 1);
  const dayAfter = offsetDateString(today, 2);
  const nextWeek = offsetDateString(today, 5);

  return [
    {
      id: 'event-init-1',
      title: 'Sprint Architecture Review',
      description: 'Quarterly review of client-side performance, local storage caching and state persistence.',
      date: today,
      startTime: '10:00',
      endTime: '11:30',
      category: 'Meeting',
      priority: 'High',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
    {
      id: 'event-init-2',
      title: 'Production Build Release Window',
      description: 'Release candidate deployment and staging verification.',
      date: tomorrow,
      startTime: '15:00',
      endTime: '16:30',
      category: 'Deadline',
      priority: 'High',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
    {
      id: 'event-init-3',
      title: 'Product Roadmap Milestone',
      description: 'Review product milestones for single-user offline-first workflows.',
      date: dayAfter,
      startTime: '11:00',
      endTime: '12:00',
      category: 'Milestone',
      priority: 'Medium',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
    {
      id: 'event-init-4',
      title: 'Weekly Systems Retrospective',
      description: 'Assess weekly throughput, deep work sprints and recovery hours.',
      date: nextWeek,
      startTime: '17:00',
      endTime: '18:00',
      category: 'Personal',
      priority: 'Low',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
  ];
};

/**
 * Load calendar events from localStorage
 */
export const loadCalendarEvents = () => {
  try {
    const raw = localStorage.getItem(EVENTS_STORAGE_KEY);
    if (!raw) {
      const initial = getInitialEvents();
      saveCalendarEvents(initial);
      return initial;
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (err) {
    console.error('Failed to load calendar events:', err);
    return [];
  }
};

/**
 * Save calendar events to localStorage
 */
export const saveCalendarEvents = (events) => {
  try {
    localStorage.setItem(EVENTS_STORAGE_KEY, JSON.stringify(events));
  } catch (err) {
    console.error('Failed to save calendar events:', err);
  }
};

/**
 * Read Tasks from '24horc_tasks_data'
 */
export const loadTasksFromStorage = () => {
  try {
    const raw = localStorage.getItem(TASKS_STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
};

/**
 * Read Planner Blocks from '24horc_planner_blocks'
 */
export const loadPlannerFromStorage = () => {
  try {
    const raw = localStorage.getItem(PLANNER_STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
};

/**
 * Normalizes all three sources into unified items for a given date
 */
export const getUnifiedItemsForDate = (dateStr, events = [], tasks = [], plannerBlocks = []) => {
  const unified = [];

  // 1. Calendar Events
  events.forEach((ev) => {
    if (ev.date === dateStr) {
      unified.push({
        id: `ev-${ev.id}`,
        rawId: ev.id,
        type: 'event',
        title: ev.title,
        description: ev.description,
        date: ev.date,
        startTime: ev.startTime || '09:00',
        endTime: ev.endTime || '10:00',
        category: ev.category || 'Meeting',
        priority: ev.priority || 'Medium',
        raw: ev,
      });
    }
  });

  // 2. Tasks Due on Date
  tasks.forEach((t) => {
    if (t.dueDate === dateStr) {
      unified.push({
        id: `task-${t.id}`,
        rawId: t.id,
        type: 'task',
        title: t.title,
        description: t.description,
        date: t.dueDate,
        startTime: t.dueTime || 'Task Due',
        endTime: '',
        category: 'Task',
        priority: t.priority || 'Medium',
        completed: t.completed || false,
        project: t.project,
        raw: t,
      });
    }
  });

  // 3. Planner Blocks Scheduled for Date
  plannerBlocks.forEach((b) => {
    if (b.date === dateStr) {
      unified.push({
        id: `planner-${b.id}`,
        rawId: b.id,
        type: 'planner',
        title: b.title,
        description: b.description,
        date: b.date,
        startTime: b.startTime,
        endTime: b.endTime,
        category: b.category, // Deep Work, Work, Study, etc.
        priority: 'Medium',
        raw: b,
      });
    }
  });

  // Sort chronologically: timed items by startTime, untimed at start
  return unified.sort((a, b) => {
    if (a.startTime === 'Task Due') return -1;
    if (b.startTime === 'Task Due') return 1;
    return a.startTime.localeCompare(b.startTime);
  });
};
