/**
 * LocalStorage Task Persistence & Date Helpers for 24horc
 * Storage Key: '24horc_tasks_data'
 */

const STORAGE_KEY = '24horc_tasks_data';

// Helper to get today's date formatted as YYYY-MM-DD in local timezone
export const getTodayString = () => {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

// Initial sample tasks matching the 24horc personal productivity theme
const INITIAL_TASKS = [
  {
    id: 'task-1',
    title: 'Refactor single-user auth route guards',
    description: 'Ensure unauthenticated access strictly redirects to the private owner login screen with session restoration.',
    priority: 'High',
    dueDate: getTodayString(),
    dueTime: '14:00',
    project: '24horc Core',
    completed: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'task-2',
    title: 'Configure 24-hour daily timeline distribution',
    description: 'Review proportional distribution blocks for Sleep, Deep Work, Study, Break, and Recovery.',
    priority: 'High',
    dueDate: getTodayString(),
    dueTime: '18:00',
    project: 'Planner Engine',
    completed: false,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'task-3',
    title: 'Audit yesterday sprint velocity logs',
    description: 'Compare logged deep focus hours against planned 8h target. Flag any unaccounted intervals.',
    priority: 'High',
    dueDate: '2026-11-25', // Overdue test task
    dueTime: '17:00',
    project: 'Analytics',
    completed: false,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'task-4',
    title: 'Review deep focus weekly targets (Goal: 40h)',
    description: 'Plan upcoming focus sprints and reserve deep work blocks in calendar view.',
    priority: 'Medium',
    dueDate: '2026-11-27',
    dueTime: '11:30',
    project: 'Productivity',
    completed: false,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'task-5',
    title: 'Audit local session persistence & data backup',
    description: 'Verify encrypted localStorage sessions and prepare JSON export/restore functionality.',
    priority: 'Low',
    dueDate: '2026-11-28',
    dueTime: '16:00',
    project: 'Security',
    completed: false,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'task-6',
    title: 'Implement Pomodoro timer audio alerts',
    description: 'Add subtle ambient chimes for 25m focus sprint finish and 5m recovery break triggers.',
    priority: 'Medium',
    dueDate: '2026-11-29',
    dueTime: '15:00',
    project: 'Time Tracking',
    completed: false,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

export const loadTasksFromStorage = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      saveTasksToStorage(INITIAL_TASKS);
      return INITIAL_TASKS;
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : INITIAL_TASKS;
  } catch (error) {
    console.error('Failed to load tasks from localStorage:', error);
    return INITIAL_TASKS;
  }
};

export const saveTasksToStorage = (tasks) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  } catch (error) {
    console.error('Failed to save tasks to localStorage:', error);
  }
};

/**
 * Date categorization helpers
 */
export const isTaskOverdue = (task) => {
  if (task.completed || !task.dueDate) return false;
  const todayStr = getTodayString();
  return task.dueDate < todayStr;
};

export const isTaskDueToday = (task) => {
  if (!task.dueDate) return false;
  const todayStr = getTodayString();
  return task.dueDate === todayStr;
};

export const isTaskUpcoming = (task) => {
  if (!task.dueDate) return false;
  const todayStr = getTodayString();
  return task.dueDate > todayStr;
};

/**
 * Human-friendly date & time display
 */
export const formatDisplayDueDate = (dateStr, timeStr) => {
  if (!dateStr) return { text: 'No due date', status: 'normal' };

  const todayStr = getTodayString();

  // Create date object for relative check
  const [y, m, d] = dateStr.split('-').map(Number);
  const targetDate = new Date(y, m - 1, d);

  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const formattedDay = `${targetDate.getDate()} ${months[targetDate.getMonth()]}`;

  let label = formattedDay;
  let status = 'normal';

  if (dateStr < todayStr) {
    label = `Overdue · ${formattedDay}`;
    status = 'overdue';
  } else if (dateStr === todayStr) {
    label = 'Today';
    status = 'today';
  } else {
    // Check if tomorrow
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const tomY = tomorrow.getFullYear();
    const tomM = String(tomorrow.getMonth() + 1).padStart(2, '0');
    const tomD = String(tomorrow.getDate()).padStart(2, '0');
    const tomStr = `${tomY}-${tomM}-${tomD}`;

    if (dateStr === tomStr) {
      label = 'Tomorrow';
      status = 'upcoming';
    }
  }

  if (timeStr) {
    label += ` at ${timeStr}`;
  }

  return { text: label, status };
};

/**
 * Extract unique projects list from existing tasks
 */
export const extractProjectList = (tasks) => {
  const defaultProjects = ['24horc Core', 'Planner Engine', 'Productivity', 'Security', 'Time Tracking', 'Personal'];
  const customProjects = tasks
    .map((t) => t.project?.trim())
    .filter((p) => p && !defaultProjects.includes(p));

  return Array.from(new Set([...defaultProjects, ...customProjects]));
};
