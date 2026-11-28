/**
 * Productivity Reports Math & Aggregation Utilities for 24horc
 * Computes metrics and Recharts datasets from real local storage data
 */

// Helper to format date YYYY-MM-DD
const pad = (n) => String(n).padStart(2, '0');

export const getTodayStr = () => {
  const d = new Date();
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};

export const offsetDate = (dateStr, deltaDays) => {
  const [y, m, d] = dateStr.split('-').map(Number);
  const date = new Date(y, m - 1, d);
  date.setDate(date.getDate() + deltaDays);
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
};

/**
 * Filter data by range (today, 7days, 30days, custom)
 */
export const filterDataByRange = (items, dateKey, rangeType, customStart, customEnd) => {
  const today = getTodayStr();

  let startLimit = today;
  let endLimit = today;

  if (rangeType === 'today') {
    startLimit = today;
    endLimit = today;
  } else if (rangeType === '7days') {
    startLimit = offsetDate(today, -6);
    endLimit = today;
  } else if (rangeType === '30days') {
    startLimit = offsetDate(today, -29);
    endLimit = today;
  } else if (rangeType === 'custom') {
    startLimit = customStart || offsetDate(today, -6);
    endLimit = customEnd || today;
  }

  return items.filter((item) => {
    const itemDate = item[dateKey];
    if (!itemDate) return false;
    return itemDate >= startLimit && itemDate <= endLimit;
  });
};

/**
 * Compute primary summary metrics
 */
export const computeReportSummary = (sessions = [], tasks = [], plannerBlocks = [], rangeType = '7days') => {
  let totalTrackedSeconds = 0;
  sessions.forEach((s) => {
    totalTrackedSeconds += s.durationSeconds || 0;
  });

  const totalFocusHours = Number((totalTrackedSeconds / 3600).toFixed(1));

  const completedTasks = tasks.filter((t) => t.completed).length;

  // Distinct days with activity in period
  const distinctDays = new Set(sessions.map((s) => s.date));
  let numDays = 7;
  if (rangeType === 'today') numDays = 1;
  else if (rangeType === '30days') numDays = 30;
  else if (rangeType === '7days') numDays = 7;
  else numDays = Math.max(1, distinctDays.size);

  const dailyAvgHours = Number((totalFocusHours / Math.max(1, numDays)).toFixed(1));

  // Productivity Score (0-100%): based on reaching target 4.0h/day and completing pending tasks
  const targetTotalHours = numDays * 4.0;
  const hoursRatio = Math.min(1.0, totalFocusHours / Math.max(1, targetTotalHours));
  const tasksRatio = tasks.length > 0 ? completedTasks / tasks.length : 1.0;

  const productivityScore = Math.min(100, Math.round(hoursRatio * 60 + tasksRatio * 40));

  return {
    totalFocusHours,
    completedTasks,
    dailyAvgHours,
    productivityScore,
    numDays,
  };
};

/**
 * Generate daily focus hours dataset for Bar Chart
 */
export const getDailyFocusChartData = (sessions = [], numDays = 7) => {
  const today = getTodayStr();
  const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const data = [];

  for (let i = numDays - 1; i >= 0; i--) {
    const dateStr = offsetDate(today, -i);
    const [y, m, d] = dateStr.split('-').map(Number);
    const dateObj = new Date(y, m - 1, d);
    const dayLabel = numDays <= 7 ? dayNames[dateObj.getDay()] : `${dateObj.getDate()}/${dateObj.getMonth() + 1}`;

    const daySeconds = sessions
      .filter((s) => s.date === dateStr)
      .reduce((acc, s) => acc + (s.durationSeconds || 0), 0);

    data.push({
      date: dateStr,
      label: dayLabel,
      hours: Number((daySeconds / 3600).toFixed(1)),
    });
  }

  return data;
};

/**
 * Generate category time distribution dataset for Pie Chart
 */
export const getCategoryDistributionData = (sessions = []) => {
  const map = {};

  sessions.forEach((s) => {
    const cat = s.category || 'General Work';
    map[cat] = (map[cat] || 0) + (s.durationSeconds || 0);
  });

  const CATEGORY_COLORS = {
    'Deep Work': '#8B5CF6',
    'Engineering': '#6366F1',
    'Study': '#0EA5E9',
    'Code Review': '#10B981',
    'Architecture': '#EAB308',
    'General Work': '#94A3B8',
    'Personal': '#F43F5E',
  };

  const result = Object.entries(map).map(([name, seconds]) => ({
    name,
    hours: Number((seconds / 3600).toFixed(1)),
    color: CATEGORY_COLORS[name] || '#A78BFA',
  }));

  return result.filter((item) => item.hours > 0);
};

/**
 * Generate Planned vs Actual comparison dataset
 */
export const getPlannedVsActualData = (sessions = [], plannerBlocks = [], numDays = 7) => {
  const today = getTodayStr();
  const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const data = [];

  for (let i = numDays - 1; i >= 0; i--) {
    const dateStr = offsetDate(today, -i);
    const [y, m, d] = dateStr.split('-').map(Number);
    const dateObj = new Date(y, m - 1, d);
    const label = numDays <= 7 ? dayNames[dateObj.getDay()] : `${dateObj.getDate()}/${dateObj.getMonth() + 1}`;

    // Actual tracked seconds
    const actualSeconds = sessions
      .filter((s) => s.date === dateStr)
      .reduce((acc, s) => acc + (s.durationSeconds || 0), 0);

    // Planned hours from planner blocks (excluding Sleep)
    const dayBlocks = plannerBlocks.filter((b) => b.date === dateStr && b.category !== 'Sleep');
    let plannedMinutes = 0;
    dayBlocks.forEach((b) => {
      if (b.startTime && b.endTime) {
        const [sh, sm] = b.startTime.split(':').map(Number);
        const [eh, em] = b.endTime.split(':').map(Number);
        plannedMinutes += Math.max(0, eh * 60 + em - (sh * 60 + sm));
      }
    });

    data.push({
      date: dateStr,
      label,
      actual: Number((actualSeconds / 3600).toFixed(1)),
      planned: Number((plannedMinutes / 60).toFixed(1)),
    });
  }

  return data;
};

/**
 * Generate project-wise focus hours dataset
 */
export const getProjectFocusData = (sessions = []) => {
  const map = {};

  sessions.forEach((s) => {
    const p = s.project || 'General';
    map[p] = (map[p] || 0) + (s.durationSeconds || 0);
  });

  return Object.entries(map)
    .map(([project, seconds]) => ({
      project,
      hours: Number((seconds / 3600).toFixed(1)),
    }))
    .filter((item) => item.hours > 0)
    .sort((a, b) => b.hours - a.hours);
};
