/**
 * Settings Storage & Data Backup Architecture for 24horc
 * Storage Keys:
 * - User Settings: '24horc_user_settings'
 * - Tasks: '24horc_tasks_data'
 * - Planner: '24horc_planner_blocks'
 * - Events: '24horc_calendar_events'
 * - Sessions: '24horc_tracking_sessions'
 * - Projects: '24horc_projects_data'
 */

export const SETTINGS_STORAGE_KEY = '24horc_user_settings';

export const DEFAULT_SETTINGS = {
  displayName: 'Workspace Owner',
  email: 'owner@24horc.internal',
  dailyFocusGoal: 4.0,
  weeklyFocusGoal: 25.0,
  defaultFocusDuration: 25,
  shortBreakDuration: 5,
  longBreakDuration: 15,
  notifyTaskReminders: true,
  notifyFocusAlerts: true,
  notifyPlanningReminders: true,
  theme: 'dark',
};

/**
 * Load user settings from localStorage
 */
export const loadUserSettings = () => {
  try {
    const raw = localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (!raw) {
      saveUserSettings(DEFAULT_SETTINGS);
      return DEFAULT_SETTINGS;
    }
    const parsed = JSON.parse(raw);
    return { ...DEFAULT_SETTINGS, ...parsed };
  } catch (err) {
    console.error('Failed to load user settings:', err);
    return DEFAULT_SETTINGS;
  }
};

/**
 * Save user settings to localStorage
 */
export const saveUserSettings = (settings) => {
  try {
    localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
  } catch (err) {
    console.error('Failed to save user settings:', err);
  }
};

/**
 * Export full application state as JSON
 */
export const exportApplicationBackup = () => {
  const backup = {
    appName: '24horc',
    version: '1.0.0',
    exportedAt: new Date().toISOString(),
    data: {
      tasks: JSON.parse(localStorage.getItem('24horc_tasks_data') || '[]'),
      plannerBlocks: JSON.parse(localStorage.getItem('24horc_planner_blocks') || '[]'),
      calendarEvents: JSON.parse(localStorage.getItem('24horc_calendar_events') || '[]'),
      trackingSessions: JSON.parse(localStorage.getItem('24horc_tracking_sessions') || '[]'),
      projects: JSON.parse(localStorage.getItem('24horc_projects_data') || '[]'),
      settings: JSON.parse(localStorage.getItem('24horc_user_settings') || '{}'),
    },
  };

  const jsonStr = JSON.stringify(backup, null, 2);
  const blob = new Blob([jsonStr], { type: 'application/json' });
  const url = URL.createObjectURL(blob);

  const now = new Date();
  const dateStr = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(now.getDate()).padStart(2, '0')}`;
  const filename = `24horc-backup-${dateStr}.json`;

  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};

/**
 * Validate imported JSON schema before touching localStorage
 */
export const validateBackupFile = (jsonString) => {
  try {
    const parsed = JSON.parse(jsonString);

    if (!parsed || typeof parsed !== 'object') {
      return { isValid: false, error: 'File does not contain valid JSON object.' };
    }

    if (!parsed.data || typeof parsed.data !== 'object') {
      return { isValid: false, error: 'Missing root "data" object in 24horc backup.' };
    }

    const { tasks, plannerBlocks, calendarEvents, trackingSessions, projects, settings } = parsed.data;

    const summary = {
      tasksCount: Array.isArray(tasks) ? tasks.length : 0,
      plannerCount: Array.isArray(plannerBlocks) ? plannerBlocks.length : 0,
      eventsCount: Array.isArray(calendarEvents) ? calendarEvents.length : 0,
      sessionsCount: Array.isArray(trackingSessions) ? trackingSessions.length : 0,
      projectsCount: Array.isArray(projects) ? projects.length : 0,
      hasSettings: Boolean(settings && typeof settings === 'object'),
    };

    return {
      isValid: true,
      data: parsed.data,
      summary,
    };
  } catch (err) {
    return { isValid: false, error: `Invalid JSON syntax: ${err.message}` };
  }
};

/**
 * Apply validated backup to localStorage
 */
export const applyBackupData = (backupData) => {
  if (Array.isArray(backupData.tasks)) {
    localStorage.setItem('24horc_tasks_data', JSON.stringify(backupData.tasks));
  }
  if (Array.isArray(backupData.plannerBlocks)) {
    localStorage.setItem('24horc_planner_blocks', JSON.stringify(backupData.plannerBlocks));
  }
  if (Array.isArray(backupData.calendarEvents)) {
    localStorage.setItem('24horc_calendar_events', JSON.stringify(backupData.calendarEvents));
  }
  if (Array.isArray(backupData.trackingSessions)) {
    localStorage.setItem('24horc_tracking_sessions', JSON.stringify(backupData.trackingSessions));
  }
  if (Array.isArray(backupData.projects)) {
    localStorage.setItem('24horc_projects_data', JSON.stringify(backupData.projects));
  }
  if (backupData.settings && typeof backupData.settings === 'object') {
    localStorage.setItem('24horc_user_settings', JSON.stringify(backupData.settings));
  }

  // Trigger storage event so all components reload
  window.dispatchEvent(new Event('storage'));
};

/**
 * Clear all 24horc application data
 */
export const clearAllApplicationData = () => {
  localStorage.removeItem('24horc_tasks_data');
  localStorage.removeItem('24horc_planner_blocks');
  localStorage.removeItem('24horc_calendar_events');
  localStorage.removeItem('24horc_tracking_sessions');
  localStorage.removeItem('24horc_active_timer');
  localStorage.removeItem('24horc_projects_data');
  localStorage.removeItem('24horc_user_settings');

  window.dispatchEvent(new Event('storage'));
};
