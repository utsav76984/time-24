import React, { useState } from 'react';
import {
  User,
  Palette,
  Target,
  Bell,
  Database,
  Shield,
  Download,
  Upload,
  Trash2,
  CheckCircle2,
  Sun,
  Moon,
  LogOut,
  Save,
} from 'lucide-react';
import { Button } from '../../components/common/Button/Button';
import { Badge } from '../../components/common/Badge/Badge';
import { useAuth } from '../../hooks/useAuth';
import { useTheme } from '../../hooks/useTheme';
import { ImportBackupModal } from './components/ImportBackupModal';
import { ClearDataModal } from './components/ClearDataModal';
import {
  loadUserSettings,
  saveUserSettings,
  exportApplicationBackup,
  applyBackupData,
  clearAllApplicationData,
} from './utils/settingsStorage';
import './Settings.css';

export const SettingsPage = () => {
  const { user, logout } = useAuth();
  const { isDark, toggleTheme } = useTheme();

  // Active section tab: 'profile' | 'appearance' | 'productivity' | 'notifications' | 'data' | 'security'
  const [activeTab, setActiveTab] = useState('profile');

  // User Settings state
  const [settings, setSettings] = useState(() => loadUserSettings());
  const [saveFeedback, setSaveFeedback] = useState(false);

  // Modals
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);
  const [isClearModalOpen, setIsClearModalOpen] = useState(false);

  // Save changes handler
  const handleSaveSettings = (e) => {
    e.preventDefault();
    saveUserSettings(settings);
    setSaveFeedback(true);
    setTimeout(() => setSaveFeedback(false), 2500);
  };

  // Import handler
  const handleApplyImport = (backupData) => {
    applyBackupData(backupData);
    setIsImportModalOpen(false);
    setSettings(loadUserSettings());
    alert('Backup data successfully imported. Workspace state refreshed.');
  };

  // Clear data handler
  const handleConfirmClear = () => {
    clearAllApplicationData();
    setIsClearModalOpen(false);
    setSettings(loadUserSettings());
    alert('All application data has been cleared.');
  };

  return (
    <div className="settings-view">
      {/* 1. Page Header */}
      <header className="settings-page-header">
        <div className="settings-header-left">
          <div className="settings-badge-row">
            <Badge variant="violet" dot>
              Preferences & System
            </Badge>
          </div>
          <h1 className="settings-page-title">Workspace Settings</h1>
          <p className="settings-page-subtitle">
            Configure your personal profile, productivity goals, visual theme, and data backups.
          </p>
        </div>

        {saveFeedback && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#34D399', fontSize: '13px', fontWeight: 600 }}>
            <CheckCircle2 size={16} />
            <span>Settings Saved</span>
          </div>
        )}
      </header>

      {/* 2. Main Layout (Sidebar Tabs + Content Section) */}
      <div className="settings-layout-grid">
        {/* Navigation Tabs */}
        <nav className="settings-nav-card" aria-label="Settings Sections">
          <button
            type="button"
            className={`settings-nav-tab ${activeTab === 'profile' ? 'active' : ''}`}
            onClick={() => setActiveTab('profile')}
          >
            <User size={16} />
            <span>Profile</span>
          </button>
          <button
            type="button"
            className={`settings-nav-tab ${activeTab === 'appearance' ? 'active' : ''}`}
            onClick={() => setActiveTab('appearance')}
          >
            <Palette size={16} />
            <span>Appearance</span>
          </button>
          <button
            type="button"
            className={`settings-nav-tab ${activeTab === 'productivity' ? 'active' : ''}`}
            onClick={() => setActiveTab('productivity')}
          >
            <Target size={16} />
            <span>Productivity</span>
          </button>
          <button
            type="button"
            className={`settings-nav-tab ${activeTab === 'notifications' ? 'active' : ''}`}
            onClick={() => setActiveTab('notifications')}
          >
            <Bell size={16} />
            <span>Notifications</span>
          </button>
          <button
            type="button"
            className={`settings-nav-tab ${activeTab === 'data' ? 'active' : ''}`}
            onClick={() => setActiveTab('data')}
          >
            <Database size={16} />
            <span>Data Management</span>
          </button>
          <button
            type="button"
            className={`settings-nav-tab ${activeTab === 'security' ? 'active' : ''}`}
            onClick={() => setActiveTab('security')}
          >
            <Shield size={16} />
            <span>Security & Access</span>
          </button>
        </nav>

        {/* Content Panel */}
        <main className="settings-main-panel">
          {/* Section 1: Profile */}
          {activeTab === 'profile' && (
            <div className="settings-section-card">
              <div className="settings-section-header">
                <h3 className="settings-section-title">Personal Profile</h3>
                <p className="settings-section-desc">Manage your authorized single-user credentials.</p>
              </div>

              <form onSubmit={handleSaveSettings} className="settings-form">
                <div className="settings-grid-2col">
                  <div className="settings-field">
                    <label className="settings-label" htmlFor="settings-name">Display Name</label>
                    <input
                      id="settings-name"
                      type="text"
                      className="settings-input"
                      value={settings.displayName}
                      onChange={(e) => setSettings({ ...settings, displayName: e.target.value })}
                    />
                  </div>

                  <div className="settings-field">
                    <label className="settings-label" htmlFor="settings-email">Authorized Email</label>
                    <input
                      id="settings-email"
                      type="email"
                      className="settings-input"
                      value={settings.email || user?.email}
                      onChange={(e) => setSettings({ ...settings, email: e.target.value })}
                    />
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 14px', background: 'var(--bg-input)', borderRadius: 'var(--radius-md)' }}>
                  <div>
                    <span style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-primary)', display: 'block' }}>Account Role</span>
                    <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Authorized Single-User Workspace Owner</span>
                  </div>
                  <Badge variant="violet">Owner</Badge>
                </div>

                <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '8px' }}>
                  <Button type="submit" variant="primary" size="md" icon={<Save size={16} />}>
                    Save Profile
                  </Button>
                </div>
              </form>
            </div>
          )}

          {/* Section 2: Appearance */}
          {activeTab === 'appearance' && (
            <div className="settings-section-card">
              <div className="settings-section-header">
                <h3 className="settings-section-title">Visual Appearance</h3>
                <p className="settings-section-desc">Switch between Midnight Black (dark) and Daylight Slate (light).</p>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '16px', background: 'var(--bg-input)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-lg)' }}>
                  <div>
                    <span style={{ fontSize: '14px', fontWeight: 600, color: 'var(--text-primary)', display: 'block' }}>
                      Active Color Theme
                    </span>
                    <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
                      Currently using: {isDark ? 'Midnight Black (Dark Mode)' : 'Daylight Slate (Light Mode)'}
                    </span>
                  </div>

                  <Button
                    variant="secondary"
                    size="md"
                    icon={isDark ? <Sun size={16} /> : <Moon size={16} />}
                    onClick={toggleTheme}
                  >
                    Switch to {isDark ? 'Light Mode' : 'Dark Mode'}
                  </Button>
                </div>

                <div style={{ padding: '12px 14px', background: 'rgba(139, 92, 246, 0.08)', border: '1px solid rgba(139, 92, 246, 0.25)', borderRadius: 'var(--radius-md)' }}>
                  <span style={{ fontSize: '12px', color: '#C4B5FD' }}>
                    Theme preferences are stored locally in your browser and automatically applied on startup.
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* Section 3: Productivity */}
          {activeTab === 'productivity' && (
            <div className="settings-section-card">
              <div className="settings-section-header">
                <h3 className="settings-section-title">Productivity & Sprint Goals</h3>
                <p className="settings-section-desc">Set your daily targets and Pomodoro focus intervals.</p>
              </div>

              <form onSubmit={handleSaveSettings} className="settings-form">
                <div className="settings-grid-2col">
                  <div className="settings-field">
                    <label className="settings-label" htmlFor="settings-daily-goal">Daily Focus Goal (Hours)</label>
                    <input
                      id="settings-daily-goal"
                      type="number"
                      step="0.5"
                      min="1"
                      max="16"
                      className="settings-input"
                      value={settings.dailyFocusGoal}
                      onChange={(e) => setSettings({ ...settings, dailyFocusGoal: Number(e.target.value) })}
                    />
                  </div>

                  <div className="settings-field">
                    <label className="settings-label" htmlFor="settings-weekly-goal">Weekly Focus Goal (Hours)</label>
                    <input
                      id="settings-weekly-goal"
                      type="number"
                      step="1"
                      min="5"
                      max="100"
                      className="settings-input"
                      value={settings.weeklyFocusGoal}
                      onChange={(e) => setSettings({ ...settings, weeklyFocusGoal: Number(e.target.value) })}
                    />
                  </div>
                </div>

                <div className="settings-grid-3col">
                  <div className="settings-field">
                    <label className="settings-label" htmlFor="settings-focus-dur">Focus Sprint (Minutes)</label>
                    <input
                      id="settings-focus-dur"
                      type="number"
                      min="5"
                      max="120"
                      className="settings-input"
                      value={settings.defaultFocusDuration}
                      onChange={(e) => setSettings({ ...settings, defaultFocusDuration: Number(e.target.value) })}
                    />
                  </div>

                  <div className="settings-field">
                    <label className="settings-label" htmlFor="settings-short-break">Short Break (Minutes)</label>
                    <input
                      id="settings-short-break"
                      type="number"
                      min="1"
                      max="30"
                      className="settings-input"
                      value={settings.shortBreakDuration}
                      onChange={(e) => setSettings({ ...settings, shortBreakDuration: Number(e.target.value) })}
                    />
                  </div>

                  <div className="settings-field">
                    <label className="settings-label" htmlFor="settings-long-break">Long Break (Minutes)</label>
                    <input
                      id="settings-long-break"
                      type="number"
                      min="5"
                      max="60"
                      className="settings-input"
                      value={settings.longBreakDuration}
                      onChange={(e) => setSettings({ ...settings, longBreakDuration: Number(e.target.value) })}
                    />
                  </div>
                </div>

                <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '8px' }}>
                  <Button type="submit" variant="primary" size="md" icon={<Save size={16} />}>
                    Save Goals
                  </Button>
                </div>
              </form>
            </div>
          )}

          {/* Section 4: Notifications */}
          {activeTab === 'notifications' && (
            <div className="settings-section-card">
              <div className="settings-section-header">
                <h3 className="settings-section-title">Notification Alerts</h3>
                <p className="settings-section-desc">Manage in-app auditory and visual reminders.</p>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <div className="settings-toggle-row">
                  <div className="settings-toggle-left">
                    <span className="settings-toggle-title">Task Due Reminders</span>
                    <span className="settings-toggle-subtitle">Alert when tasks reach their scheduled deadline</span>
                  </div>
                  <label className="settings-switch">
                    <input
                      type="checkbox"
                      checked={settings.notifyTaskReminders}
                      onChange={(e) => {
                        const updated = { ...settings, notifyTaskReminders: e.target.checked };
                        setSettings(updated);
                        saveUserSettings(updated);
                      }}
                    />
                    <span className="settings-slider" />
                  </label>
                </div>

                <div className="settings-toggle-row">
                  <div className="settings-toggle-left">
                    <span className="settings-toggle-title">Focus Sprint Session Alerts</span>
                    <span className="settings-toggle-subtitle">Notify when Pomodoro or break countdown reaches zero</span>
                  </div>
                  <label className="settings-switch">
                    <input
                      type="checkbox"
                      checked={settings.notifyFocusAlerts}
                      onChange={(e) => {
                        const updated = { ...settings, notifyFocusAlerts: e.target.checked };
                        setSettings(updated);
                        saveUserSettings(updated);
                      }}
                    />
                    <span className="settings-slider" />
                  </label>
                </div>

                <div className="settings-toggle-row">
                  <div className="settings-toggle-left">
                    <span className="settings-toggle-title">Daily Planning Reminders</span>
                    <span className="settings-toggle-subtitle">Prompt for morning 24h horizon time-blocking</span>
                  </div>
                  <label className="settings-switch">
                    <input
                      type="checkbox"
                      checked={settings.notifyPlanningReminders}
                      onChange={(e) => {
                        const updated = { ...settings, notifyPlanningReminders: e.target.checked };
                        setSettings(updated);
                        saveUserSettings(updated);
                      }}
                    />
                    <span className="settings-slider" />
                  </label>
                </div>
              </div>
            </div>
          )}

          {/* Section 5: Data Management */}
          {activeTab === 'data' && (
            <div className="settings-section-card">
              <div className="settings-section-header">
                <h3 className="settings-section-title">Data Management & Offline Backups</h3>
                <p className="settings-section-desc">Export your entire productivity database or restore from a JSON backup.</p>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                {/* Export Card */}
                <div className="settings-backup-box">
                  <div>
                    <h4 style={{ margin: '0 0 4px 0', fontSize: 'var(--font-size-sm)', fontWeight: 'bold', color: 'var(--text-primary)' }}>
                      Export Application Data
                    </h4>
                    <p style={{ margin: 0, fontSize: 'var(--font-size-xs)', color: 'var(--text-secondary)' }}>
                      Save an offline JSON snapshot containing all tasks, 24h schedules, calendar events, focus sessions, and projects.
                    </p>
                  </div>
                  <Button variant="outline" size="md" icon={<Download size={16} />} onClick={exportApplicationBackup}>
                    Download Backup JSON
                  </Button>
                </div>

                {/* Import Card */}
                <div className="settings-backup-box">
                  <div>
                    <h4 style={{ margin: '0 0 4px 0', fontSize: 'var(--font-size-sm)', fontWeight: 'bold', color: 'var(--text-primary)' }}>
                      Restore from Backup
                    </h4>
                    <p style={{ margin: 0, fontSize: 'var(--font-size-xs)', color: 'var(--text-secondary)' }}>
                      Upload a previously exported 24horc JSON backup file. Data is validated before applying.
                    </p>
                  </div>
                  <Button variant="secondary" size="md" icon={<Upload size={16} />} onClick={() => setIsImportModalOpen(true)}>
                    Upload & Restore
                  </Button>
                </div>

                {/* Clear All Data */}
                <div className="settings-danger-box">
                  <div>
                    <h4 style={{ margin: '0 0 4px 0', fontSize: 'var(--font-size-sm)', fontWeight: 'bold', color: '#EF4444' }}>
                      Clear All Workspace Data
                    </h4>
                    <p style={{ margin: 0, fontSize: 'var(--font-size-xs)', color: 'var(--text-secondary)' }}>
                      Permanently wipes all local tasks, schedules, projects, and session logs. Requires explicit confirmation.
                    </p>
                  </div>
                  <Button variant="danger" size="md" icon={<Trash2 size={16} />} onClick={() => setIsClearModalOpen(true)}>
                    Clear Data
                  </Button>
                </div>
              </div>
            </div>
          )}

          {/* Section 6: Security & Access */}
          {activeTab === 'security' && (
            <div className="settings-section-card">
              <div className="settings-section-header">
                <h3 className="settings-section-title">Security & Private Access</h3>
                <p className="settings-section-desc">Single-user isolation status and future backend credentials.</p>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 14px', background: 'var(--bg-input)', borderRadius: 'var(--radius-md)' }}>
                  <div>
                    <span style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-primary)', display: 'block' }}>
                      Deployment Architecture
                    </span>
                    <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                      Private Single-User Workspace. Public SaaS registrations and pricing are disabled.
                    </span>
                  </div>
                  <Badge variant="success">Secured</Badge>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 14px', background: 'var(--bg-input)', borderRadius: 'var(--radius-md)' }}>
                  <div>
                    <span style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-primary)', display: 'block' }}>
                      Backend API Gateway
                    </span>
                    <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                      Ready for Node.js / Express / MySQL synchronization layer.
                    </span>
                  </div>
                  <Badge variant="neutral">Offline-First</Badge>
                </div>

                <div style={{ paddingTop: '12px', borderTop: '1px solid var(--border-color)', display: 'flex', gap: '12px' }}>
                  <Button variant="danger" size="md" icon={<LogOut size={16} />} onClick={logout}>
                    Sign Out of Workspace
                  </Button>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* Modals */}
      <ImportBackupModal
        isOpen={isImportModalOpen}
        onClose={() => setIsImportModalOpen(false)}
        onApplyImport={handleApplyImport}
      />

      <ClearDataModal
        isOpen={isClearModalOpen}
        onClose={() => setIsClearModalOpen(false)}
        onConfirmClear={handleConfirmClear}
      />
    </div>
  );
};

export default SettingsPage;
