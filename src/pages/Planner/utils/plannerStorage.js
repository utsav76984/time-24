/**
 * 24-Hour Planner Storage & Math Utilities
 * LocalStorage Key: '24horc_planner_blocks'
 */

export const STORAGE_KEY = '24horc_planner_blocks';

// Helper to get today's date formatted as YYYY-MM-DD
export const getTodayString = () => {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

// Date math helper: offset date by deltaDays (+1, -1, etc.)
export const offsetDateString = (dateStr, deltaDays) => {
  const [y, m, d] = dateStr.split('-').map(Number);
  const date = new Date(y, m - 1, d);
  date.setDate(date.getDate() + deltaDays);
  const newY = date.getFullYear();
  const newM = String(date.getMonth() + 1).padStart(2, '0');
  const newD = String(date.getDate()).padStart(2, '0');
  return `${newY}-${newM}-${newD}`;
};

// Format a date string into readable heading: "Thursday, 26 Nov 2026"
export const formatDisplayDate = (dateStr) => {
  if (!dateStr) return '';
  const [y, m, d] = dateStr.split('-').map(Number);
  const date = new Date(y, m - 1, d);
  const weekdays = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return `${weekdays[date.getDay()]}, ${date.getDate()} ${months[date.getMonth()]} ${date.getFullYear()}`;
};

// Category styling configuration
export const PLANNER_CATEGORIES = {
  'Deep Work': {
    name: 'Deep Work',
    color: '#8B5CF6', // Electric Violet
    textColor: '#A78BFA',
    bgSubtle: 'rgba(139, 92, 246, 0.16)',
    border: 'rgba(139, 92, 246, 0.35)',
    description: 'High-focus, deep cognitive engineering sprint',
  },
  'Work': {
    name: 'Work',
    color: '#6366F1', // Indigo
    textColor: '#818CF8',
    bgSubtle: 'rgba(99, 102, 241, 0.16)',
    border: 'rgba(99, 102, 241, 0.35)',
    description: 'Team syncs, communications, and daily tasks',
  },
  'Study': {
    name: 'Study',
    color: '#0EA5E9', // Sky Blue
    textColor: '#38BDF8',
    bgSubtle: 'rgba(14, 165, 233, 0.16)',
    border: 'rgba(14, 165, 233, 0.35)',
    description: 'Skill acquisition, reading, and deliberate research',
  },
  'Break': {
    name: 'Break',
    color: '#10B981', // Emerald
    textColor: '#34D399',
    bgSubtle: 'rgba(16, 185, 129, 0.16)',
    border: 'rgba(16, 185, 129, 0.35)',
    description: 'Nutrition, hydration, outdoor walk, and rest',
  },
  'Personal Time': {
    name: 'Personal Time',
    color: '#F43F5E', // Rose
    textColor: '#FB7185',
    bgSubtle: 'rgba(244, 63, 94, 0.16)',
    border: 'rgba(244, 63, 94, 0.35)',
    description: 'Fitness, family, creative hobbies, and decompression',
  },
  'Sleep': {
    name: 'Sleep',
    color: '#334155', // Slate
    textColor: '#94A3B8',
    bgSubtle: 'rgba(51, 65, 85, 0.25)',
    border: 'rgba(100, 116, 139, 0.35)',
    description: 'Restorative circadian recovery cycle',
  },
};

/**
 * Convert HH:mm to minutes since midnight (00:00 -> 0, 24:00 -> 1440)
 */
export const timeToMinutes = (timeStr) => {
  if (!timeStr) return 0;
  if (timeStr === '24:00') return 1440;
  const [h, m] = timeStr.split(':').map(Number);
  return (h || 0) * 60 + (m || 0);
};

/**
 * Convert minutes since midnight back to HH:mm string (1440 -> 24:00)
 */
export const minutesToTime = (totalMins) => {
  const clamped = Math.max(0, Math.min(1440, Math.round(totalMins)));
  if (clamped >= 1440) return '24:00';
  const h = String(Math.floor(clamped / 60)).padStart(2, '0');
  const m = String(clamped % 60).padStart(2, '0');
  return `${h}:${m}`;
};

/**
 * Calculate duration between two times in hours and minutes
 */
export const calculateDuration = (startTime, endTime) => {
  const startMins = timeToMinutes(startTime);
  const endMins = timeToMinutes(endTime);
  const diffMins = Math.max(0, endMins - startMins);

  const hours = Math.floor(diffMins / 60);
  const minutes = diffMins % 60;

  let formatted = '';
  if (hours > 0 && minutes > 0) {
    formatted = `${hours}h ${minutes}m`;
  } else if (hours > 0) {
    formatted = `${hours}h`;
  } else {
    formatted = `${minutes}m`;
  }

  return {
    hours,
    minutes,
    totalMinutes: diffMins,
    decimalHours: Number((diffMins / 60).toFixed(1)),
    formatted: formatted || '0m',
  };
};

/**
 * Overlap detection: Check if a proposed time block collides with existing blocks
 */
export const checkBlockOverlap = (candidateBlock, existingBlocks, excludeId = null) => {
  const newStart = timeToMinutes(candidateBlock.startTime);
  const newEnd = timeToMinutes(candidateBlock.endTime);

  const dayBlocks = existingBlocks.filter(
    (b) => b.date === candidateBlock.date && b.id !== excludeId
  );

  for (const block of dayBlocks) {
    const existingStart = timeToMinutes(block.startTime);
    const existingEnd = timeToMinutes(block.endTime);

    // Two intervals [s1, e1) and [s2, e2) overlap if s1 < e2 && e1 > s2
    if (newStart < existingEnd && newEnd > existingStart) {
      return {
        hasOverlap: true,
        conflictingBlock: block,
      };
    }
  }

  return { hasOverlap: false, conflictingBlock: null };
};

/**
 * Generate a complete 24.0h balanced day template for any given date
 */
export const generateDayTemplate = (dateStr) => [
  {
    id: `template-${dateStr}-sleep`,
    date: dateStr,
    title: 'Rest & Recovery Sleep',
    category: 'Sleep',
    startTime: '00:00',
    endTime: '07:00',
    description: 'Deep restorative sleep cycle for circadian alignment.',
    createdAt: new Date().toISOString(),
  },
  {
    id: `template-${dateStr}-deep-work`,
    date: dateStr,
    title: 'High-Impact Engineering Sprint',
    category: 'Deep Work',
    startTime: '07:00',
    endTime: '12:00',
    description: 'Core platform architecture and high-leverage deliverables.',
    createdAt: new Date().toISOString(),
  },
  {
    id: `template-${dateStr}-break`,
    date: dateStr,
    title: 'Nutrition & Outdoor Walk',
    category: 'Break',
    startTime: '12:00',
    endTime: '13:00',
    description: 'Nutritious lunch, hydration, and physical decompression.',
    createdAt: new Date().toISOString(),
  },
  {
    id: `template-${dateStr}-study`,
    date: dateStr,
    title: 'Technical Research & Study',
    category: 'Study',
    startTime: '13:00',
    endTime: '16:30',
    description: 'Distributed systems research and algorithm practice.',
    createdAt: new Date().toISOString(),
  },
  {
    id: `template-${dateStr}-work`,
    date: dateStr,
    title: 'Team Sync & Code Reviews',
    category: 'Work',
    startTime: '16:30',
    endTime: '18:30',
    description: 'Closing sprint tickets and team alignment syncs.',
    createdAt: new Date().toISOString(),
  },
  {
    id: `template-${dateStr}-personal`,
    date: dateStr,
    title: 'Fitness & Family Relaxation',
    category: 'Personal Time',
    startTime: '18:30',
    endTime: '24:00',
    description: 'Evening workout, dinner with family, and wind-down.',
    createdAt: new Date().toISOString(),
  },
];

/**
 * Load blocks from localStorage or initialize with today's template
 */
export const loadPlannerBlocks = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const today = getTodayString();
      const initial = generateDayTemplate(today);
      savePlannerBlocks(initial);
      return initial;
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    console.error('Failed to load planner blocks from localStorage:', error);
    return [];
  }
};

/**
 * Save blocks to localStorage
 */
export const savePlannerBlocks = (blocks) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(blocks));
  } catch (error) {
    console.error('Failed to save planner blocks to localStorage:', error);
  }
};

/**
 * Compute total scheduled hours, free hours, work hours, personal hours, sleep hours
 */
export const computeDayMetrics = (blocksForDate) => {
  let scheduledMinutes = 0;
  let workMinutes = 0;
  let personalMinutes = 0;
  let sleepMinutes = 0;

  for (const block of blocksForDate) {
    const duration = calculateDuration(block.startTime, block.endTime);
    scheduledMinutes += duration.totalMinutes;

    if (block.category === 'Deep Work' || block.category === 'Work') {
      workMinutes += duration.totalMinutes;
    } else if (block.category === 'Sleep') {
      sleepMinutes += duration.totalMinutes;
    } else {
      personalMinutes += duration.totalMinutes; // Break, Study, Personal Time
    }
  }

  const freeMinutes = Math.max(0, 1440 - scheduledMinutes);

  return {
    scheduledHours: Number((scheduledMinutes / 60).toFixed(1)),
    scheduledPercent: Math.min(100, Math.round((scheduledMinutes / 1440) * 100)),
    freeHours: Number((freeMinutes / 60).toFixed(1)),
    workHours: Number((workMinutes / 60).toFixed(1)),
    personalHours: Number((personalMinutes / 60).toFixed(1)),
    sleepHours: Number((sleepMinutes / 60).toFixed(1)),
  };
};
