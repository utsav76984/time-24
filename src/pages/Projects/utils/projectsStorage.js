/**
 * Projects Storage & Computation Utilities for 24horc
 * Storage Key: '24horc_projects_data'
 */

export const PROJECTS_STORAGE_KEY = '24horc_projects_data';

export const PROJECT_STATUSES = {
  Active: { label: 'Active', variant: 'success', color: '#10B981' },
  'On Hold': { label: 'On Hold', variant: 'warning', color: '#F59E0B' },
  Completed: { label: 'Completed', variant: 'neutral', color: '#64748B' },
};

export const PROJECT_COLORS = [
  '#8B5CF6', // Electric Violet
  '#6366F1', // Indigo
  '#0EA5E9', // Sky Blue
  '#10B981', // Emerald
  '#EC4899', // Pink
  '#F59E0B', // Amber
  '#F43F5E', // Rose
];

// Initial projects
export const getInitialProjects = () => [
  {
    id: 'project-1',
    name: '24horc Core',
    description: 'High-performance personal productivity suite with offline persistence and single-user privacy.',
    startDate: '2026-11-01',
    deadline: '2026-12-15',
    status: 'Active',
    priority: 'High',
    color: '#8B5CF6',
    budgetHours: 120,
    notes: 'Focus on zero-latency client state and comprehensive 24h schedule mapping.',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'project-2',
    name: 'System Architecture',
    description: 'Modular component architecture, route guards, and local storage schema synchronization.',
    startDate: '2026-11-05',
    deadline: '2026-12-01',
    status: 'Active',
    priority: 'High',
    color: '#0EA5E9',
    budgetHours: 60,
    notes: 'Maintain strict separation between private workspace and future API models.',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'project-3',
    name: 'Design System',
    description: 'Midnight Black & Electric Violet UI primitives, accessible contrast, and unified typography.',
    startDate: '2026-10-20',
    deadline: '2026-11-20',
    status: 'Completed',
    priority: 'Medium',
    color: '#EC4899',
    budgetHours: 40,
    notes: 'Color palettes, buttons, cards, and modal sheets standardized.',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'project-4',
    name: 'Personal Dashboard UI',
    description: 'Overview metrics, live sprint engine, and 24-hour visual day horizon.',
    startDate: '2026-11-10',
    deadline: '2026-11-25',
    status: 'Completed',
    priority: 'High',
    color: '#10B981',
    budgetHours: 50,
    notes: 'Sprint telemetry and daily focus output cards completed.',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

/**
 * Load Projects from localStorage
 */
export const loadProjectsFromStorage = () => {
  try {
    const raw = localStorage.getItem(PROJECTS_STORAGE_KEY);
    if (!raw) {
      const init = getInitialProjects();
      saveProjectsToStorage(init);
      return init;
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (err) {
    console.error('Failed to load projects:', err);
    return [];
  }
};

/**
 * Save Projects to localStorage
 */
export const saveProjectsToStorage = (projects) => {
  try {
    localStorage.setItem(PROJECTS_STORAGE_KEY, JSON.stringify(projects));
  } catch (err) {
    console.error('Failed to save projects:', err);
  }
};

/**
 * Compute progress and statistics for projects using actual tasks
 */
export const computeProjectsStats = (projects = [], tasks = []) => {
  const total = projects.length;
  const active = projects.filter((p) => p.status === 'Active').length;
  const completed = projects.filter((p) => p.status === 'Completed').length;
  const onHold = projects.filter((p) => p.status === 'On Hold').length;

  return {
    total,
    active,
    completed,
    onHold,
    totalTasks: tasks.length,
  };
};

/**
 * Get tasks linked to a specific project and calculate progress
 */
export const getProjectTasksStats = (projectName, tasks = []) => {
  const projectTasks = tasks.filter((t) => t.project === projectName);
  const total = projectTasks.length;
  const completed = projectTasks.filter((t) => t.completed).length;
  const pending = total - completed;
  const percent = total > 0 ? Math.round((completed / total) * 100) : 0;

  return {
    tasks: projectTasks,
    total,
    completed,
    pending,
    percent,
  };
};

/**
 * Get total focus hours logged for this project from tracking sessions
 */
export const getProjectLoggedHours = (projectName, sessions = []) => {
  let totalSec = 0;
  sessions.forEach((s) => {
    if (s.project === projectName) {
      totalSec += s.durationSeconds || 0;
    }
  });
  return Number((totalSec / 3600).toFixed(1));
};
