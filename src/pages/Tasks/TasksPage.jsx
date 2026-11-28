import React, { useState, useMemo, useEffect, useCallback } from 'react';
import {
  CheckSquare,
  Plus,
  Search,
  CheckCircle2,
  Circle,
  Clock,
  AlertCircle,
  Edit3,
  Trash2,
  Calendar,
  FolderKanban,
  X,
  RotateCcw,
} from 'lucide-react';
import { Button } from '../../components/common/Button/Button';
import { Badge } from '../../components/common/Badge/Badge';
import { TaskModal } from './components/TaskModal';
import { DeleteModal } from './components/DeleteModal';
import {
  loadTasksFromStorage,
  saveTasksToStorage,
  isTaskOverdue,
  isTaskDueToday,
  isTaskUpcoming,
  formatDisplayDueDate,
  extractProjectList,
} from './utils/taskStorage';
import './Tasks.css';

export const TasksPage = () => {
  // Primary tasks state initialized from localStorage
  const [tasks, setTasks] = useState(() => loadTasksFromStorage());

  // Filter & Search states
  const [activeTab, setActiveTab] = useState('all'); // 'all' | 'today' | 'upcoming' | 'completed'
  const [searchQuery, setSearchQuery] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('all'); // 'all' | 'High' | 'Medium' | 'Low'
  const [projectFilter, setProjectFilter] = useState('all'); // 'all' | project name
  const [sortBy, setSortBy] = useState('dueDate'); // 'dueDate' | 'priority' | 'newest'

  // Modal states
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const [taskToEdit, setTaskToEdit] = useState(null);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [taskToDelete, setTaskToDelete] = useState(null);

  // Sync to localStorage whenever tasks change
  useEffect(() => {
    saveTasksToStorage(tasks);
  }, [tasks]);

  // Sync external changes from other pages (Dashboard, Calendar, Projects)
  const reloadTasks = useCallback(() => {
    setTasks(loadTasksFromStorage());
  }, []);

  useEffect(() => {
    window.addEventListener('storage', reloadTasks);
    return () => window.removeEventListener('storage', reloadTasks);
  }, [reloadTasks]);

  // Derived available projects
  const availableProjects = useMemo(() => extractProjectList(tasks), [tasks]);

  // Summary Metrics calculations
  const totalCount = tasks.length;
  const completedCount = useMemo(() => tasks.filter((t) => t.completed).length, [tasks]);
  const pendingCount = useMemo(() => tasks.filter((t) => !t.completed).length, [tasks]);
  const overdueCount = useMemo(() => tasks.filter((t) => isTaskOverdue(t)).length, [tasks]);

  const completionPercent = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  // Tab counts
  const todayCount = useMemo(() => tasks.filter((t) => isTaskDueToday(t)).length, [tasks]);
  const upcomingCount = useMemo(
    () => tasks.filter((t) => isTaskUpcoming(t) && !t.completed).length,
    [tasks]
  );

  // Filtered & Sorted Tasks
  const filteredTasks = useMemo(() => {
    let result = [...tasks];

    // 1. Tab filter
    if (activeTab === 'today') {
      result = result.filter((t) => isTaskDueToday(t));
    } else if (activeTab === 'upcoming') {
      result = result.filter((t) => isTaskUpcoming(t) && !t.completed);
    } else if (activeTab === 'completed') {
      result = result.filter((t) => t.completed);
    }

    // 2. Search query filter
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      result = result.filter(
        (t) =>
          t.title.toLowerCase().includes(q) ||
          (t.description && t.description.toLowerCase().includes(q)) ||
          (t.project && t.project.toLowerCase().includes(q))
      );
    }

    // 3. Priority filter
    if (priorityFilter !== 'all') {
      result = result.filter((t) => t.priority === priorityFilter);
    }

    // 4. Project filter
    if (projectFilter !== 'all') {
      result = result.filter((t) => t.project === projectFilter);
    }

    // 5. Sorting
    result.sort((a, b) => {
      // Always put completed tasks at the bottom within same view
      if (a.completed !== b.completed) {
        return a.completed ? 1 : -1;
      }

      if (sortBy === 'priority') {
        const priorityWeight = { High: 3, Medium: 2, Low: 1 };
        return (priorityWeight[b.priority] || 0) - (priorityWeight[a.priority] || 0);
      }

      if (sortBy === 'newest') {
        return new Date(b.createdAt || 0) - new Date(a.createdAt || 0);
      }

      // Default: sort by dueDate (earliest first)
      if (!a.dueDate && !b.dueDate) return 0;
      if (!a.dueDate) return 1;
      if (!b.dueDate) return -1;
      return a.dueDate.localeCompare(b.dueDate);
    });

    return result;
  }, [tasks, activeTab, searchQuery, priorityFilter, projectFilter, sortBy]);

  // Check if any filters are active
  const hasActiveFilters =
    searchQuery.trim() !== '' || priorityFilter !== 'all' || projectFilter !== 'all';

  const handleClearFilters = () => {
    setSearchQuery('');
    setPriorityFilter('all');
    setProjectFilter('all');
    setActiveTab('all');
  };

  // Task CRUD Handlers
  const handleToggleTask = (id) => {
    setTasks((prev) =>
      prev.map((t) =>
        t.id === id ? { ...t, completed: !t.completed, updatedAt: new Date().toISOString() } : t
      )
    );
  };

  const handleOpenCreateModal = () => {
    setTaskToEdit(null);
    setIsTaskModalOpen(true);
  };

  const handleOpenEditModal = (task) => {
    setTaskToEdit(task);
    setIsTaskModalOpen(true);
  };

  const handleSaveTask = (taskData) => {
    if (taskToEdit) {
      // Edit existing
      setTasks((prev) =>
        prev.map((t) =>
          t.id === taskToEdit.id
            ? { ...t, ...taskData, updatedAt: new Date().toISOString() }
            : t
        )
      );
    } else {
      // Create new
      const newTask = {
        id: `task-${Date.now()}`,
        ...taskData,
        completed: false,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      setTasks((prev) => [newTask, ...prev]);
    }
    setIsTaskModalOpen(false);
    setTaskToEdit(null);
  };

  const handleOpenDeleteModal = (task) => {
    setTaskToDelete(task);
    setIsDeleteModalOpen(true);
  };

  const handleConfirmDelete = () => {
    if (taskToDelete) {
      setTasks((prev) => prev.filter((t) => t.id !== taskToDelete.id));
      setIsDeleteModalOpen(false);
      setTaskToDelete(null);
    }
  };

  return (
    <div className="tasks-view">
      {/* 1. Page Header */}
      <header className="tasks-page-header">
        <div className="tasks-header-left">
          <div className="tasks-badge-row">
            <Badge variant="violet" dot size="sm">
              Single-User OS
            </Badge>
          </div>
          <h1 className="tasks-page-title">My Tasks</h1>
          <p className="tasks-page-subtitle">
            Organize your priorities and get things done.
          </p>
        </div>

        <Button
          variant="primary"
          size="md"
          iconLeft={Plus}
          onClick={handleOpenCreateModal}
        >
          Add Task
        </Button>
      </header>

      {/* 2. Task Summary Metric Cards */}
      <section className="tasks-metrics-grid">
        {/* Total Tasks */}
        <div className="tasks-metric-card">
          <div className="tasks-metric-top">
            <span className="tasks-metric-label">Total Tasks</span>
            <div className="tasks-metric-icon-wrap tasks-icon-violet">
              <CheckSquare size={17} strokeWidth={2.2} />
            </div>
          </div>
          <div className="tasks-metric-value">{totalCount}</div>
          <div>
            <div className="tasks-metric-progress-track">
              <div
                className="tasks-metric-progress-bar"
                style={{ width: `${completionPercent}%`, background: 'var(--accent-primary)' }}
              />
            </div>
            <div className="tasks-metric-footer">
              <span className="text-accent font-mono font-medium">{completionPercent}% completed</span>
              <span>·</span>
              <span>{pendingCount} remaining</span>
            </div>
          </div>
        </div>

        {/* Completed Tasks */}
        <div className="tasks-metric-card">
          <div className="tasks-metric-top">
            <span className="tasks-metric-label">Completed Tasks</span>
            <div className="tasks-metric-icon-wrap tasks-icon-success">
              <CheckCircle2 size={17} strokeWidth={2.2} />
            </div>
          </div>
          <div className="tasks-metric-value font-mono">{completedCount}</div>
          <div>
            <div className="tasks-metric-progress-track">
              <div
                className="tasks-metric-progress-bar"
                style={{ width: `${completionPercent}%`, background: 'var(--color-success)' }}
              />
            </div>
            <div className="tasks-metric-footer">
              <span className="text-success font-mono font-medium">Finished work</span>
              <span>·</span>
              <span>Keep momentum</span>
            </div>
          </div>
        </div>

        {/* Pending Tasks */}
        <div className="tasks-metric-card">
          <div className="tasks-metric-top">
            <span className="tasks-metric-label">Pending Tasks</span>
            <div className="tasks-metric-icon-wrap tasks-icon-warning">
              <Clock size={17} strokeWidth={2.2} />
            </div>
          </div>
          <div className="tasks-metric-value font-mono">{pendingCount}</div>
          <div>
            <div className="tasks-metric-progress-track">
              <div
                className="tasks-metric-progress-bar"
                style={{
                  width: `${totalCount > 0 ? (pendingCount / totalCount) * 100 : 0}%`,
                  background: 'var(--color-warning)',
                }}
              />
            </div>
            <div className="tasks-metric-footer">
              <span className="text-warning font-mono font-medium">Active queue</span>
              <span>·</span>
              <span>{todayCount} due today</span>
            </div>
          </div>
        </div>

        {/* Overdue Tasks */}
        <div className="tasks-metric-card">
          <div className="tasks-metric-top">
            <span className="tasks-metric-label">Overdue Tasks</span>
            <div className="tasks-metric-icon-wrap tasks-icon-danger">
              <AlertCircle size={17} strokeWidth={2.2} />
            </div>
          </div>
          <div className="tasks-metric-value font-mono text-danger">{overdueCount}</div>
          <div>
            <div className="tasks-metric-progress-track">
              <div
                className="tasks-metric-progress-bar"
                style={{
                  width: `${totalCount > 0 ? (overdueCount / totalCount) * 100 : 0}%`,
                  background: 'var(--color-danger)',
                }}
              />
            </div>
            <div className="tasks-metric-footer">
              {overdueCount > 0 ? (
                <span className="text-danger font-medium font-mono">Immediate attention</span>
              ) : (
                <span className="text-success font-medium">All caught up</span>
              )}
              <span>·</span>
              <span>Target: 0</span>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Filter and Search Controls */}
      <section className="tasks-control-bar">
        {/* Navigation View Tabs */}
        <div className="tasks-tabs-row">
          <button
            type="button"
            className={`tasks-tab-btn ${activeTab === 'all' ? 'active' : ''}`}
            onClick={() => setActiveTab('all')}
          >
            <span>All Tasks</span>
            <span className="tab-count-pill">{totalCount}</span>
          </button>

          <button
            type="button"
            className={`tasks-tab-btn ${activeTab === 'today' ? 'active' : ''}`}
            onClick={() => setActiveTab('today')}
          >
            <span>Today</span>
            <span className="tab-count-pill">{todayCount}</span>
          </button>

          <button
            type="button"
            className={`tasks-tab-btn ${activeTab === 'upcoming' ? 'active' : ''}`}
            onClick={() => setActiveTab('upcoming')}
          >
            <span>Upcoming</span>
            <span className="tab-count-pill">{upcomingCount}</span>
          </button>

          <button
            type="button"
            className={`tasks-tab-btn ${activeTab === 'completed' ? 'active' : ''}`}
            onClick={() => setActiveTab('completed')}
          >
            <span>Completed</span>
            <span className="tab-count-pill">{completedCount}</span>
          </button>
        </div>

        {/* Search & Secondary Filters Row */}
        <div className="tasks-filters-row">
          {/* Search bar */}
          <div className="tasks-search-wrapper">
            <Search size={16} className="search-input-icon" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search tasks by title, description or project..."
              className="tasks-search-input"
            />
            {searchQuery && (
              <button
                type="button"
                className="search-clear-btn"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
              >
                <X size={14} />
              </button>
            )}
          </div>

          <div className="tasks-dropdown-group">
            {/* Priority Filter */}
            <div className="tasks-select-wrapper">
              <select
                value={priorityFilter}
                onChange={(e) => setPriorityFilter(e.target.value)}
                className="tasks-select"
                aria-label="Filter by priority"
              >
                <option value="all">All Priorities</option>
                <option value="High">High Priority</option>
                <option value="Medium">Medium Priority</option>
                <option value="Low">Low Priority</option>
              </select>
            </div>

            {/* Project Filter */}
            <div className="tasks-select-wrapper">
              <select
                value={projectFilter}
                onChange={(e) => setProjectFilter(e.target.value)}
                className="tasks-select"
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

            {/* Sort Order */}
            <div className="tasks-select-wrapper">
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="tasks-select"
                aria-label="Sort tasks by"
              >
                <option value="dueDate">Sort: Due Date</option>
                <option value="priority">Sort: Priority</option>
                <option value="newest">Sort: Newest First</option>
              </select>
            </div>

            {hasActiveFilters && (
              <Button
                variant="ghost"
                size="sm"
                iconLeft={RotateCcw}
                onClick={handleClearFilters}
                title="Reset all active filters"
              >
                Reset
              </Button>
            )}
          </div>
        </div>
      </section>

      {/* 4. Task List & Empty States */}
      <section className="tasks-list-container">
        {filteredTasks.length > 0 ? (
          filteredTasks.map((task) => {
            const dueInfo = formatDisplayDueDate(task.dueDate, task.dueTime);

            return (
              <div
                key={task.id}
                className={`task-card-item ${task.completed ? 'completed' : ''}`}
              >
                {/* Row 1: Checkbox on left, Task title in remaining width, Edit & Delete actions on right */}
                <div className="task-row-main">
                  <div className="task-title-group">
                    <button
                      type="button"
                      className={`task-check-button ${task.completed ? 'is-checked' : ''}`}
                      onClick={() => handleToggleTask(task.id)}
                      aria-label={task.completed ? 'Mark task as incomplete' : 'Mark task as complete'}
                    >
                      {task.completed ? (
                        <CheckCircle2 size={20} className="text-success" />
                      ) : (
                        <Circle size={20} />
                      )}
                    </button>

                    <span className="task-main-title">{task.title}</span>
                  </div>

                  <div className="task-card-actions">
                    <button
                      type="button"
                      className="task-action-btn"
                      onClick={() => handleOpenEditModal(task)}
                      title="Edit task"
                      aria-label="Edit task"
                    >
                      <Edit3 size={15} />
                    </button>

                    <button
                      type="button"
                      className="task-action-btn btn-delete"
                      onClick={() => handleOpenDeleteModal(task)}
                      title="Delete task"
                      aria-label="Delete task"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>

                {/* Row 2: Task description with natural text wrapping */}
                {task.description && (
                  <div className="task-row-desc">
                    <p className="task-main-desc">{task.description}</p>
                  </div>
                )}

                {/* Row 3: Metadata badges (Priority, Due date, Project/category) */}
                <div className="task-row-meta">
                  <Badge
                    variant={
                      task.priority === 'High'
                        ? 'danger'
                        : task.priority === 'Medium'
                        ? 'warning'
                        : 'neutral'
                    }
                    size="sm"
                  >
                    {task.priority}
                  </Badge>

                  {task.dueDate && (
                    <span className={`task-due-pill ${dueInfo.status}`}>
                      <Calendar size={12} />
                      <span>{dueInfo.text}</span>
                    </span>
                  )}

                  {task.project && (
                    <span className="task-project-pill font-mono">
                      <FolderKanban size={12} />
                      <span>{task.project}</span>
                    </span>
                  )}
                </div>
              </div>
            );
          })
        ) : (
          /* Empty State Display */
          <div className="tasks-empty-card">
            <div className="empty-icon-wrap">
              <CheckSquare size={26} />
            </div>
            {tasks.length === 0 ? (
              <>
                <h3 className="empty-title">No tasks in your workspace</h3>
                <p className="empty-desc">
                  Your task queue is empty! Make every hour count by creating your first priority deliverable.
                </p>
                <Button variant="primary" size="md" iconLeft={Plus} onClick={handleOpenCreateModal}>
                  Create First Task
                </Button>
              </>
            ) : (
              <>
                <h3 className="empty-title">No matching tasks found</h3>
                <p className="empty-desc">
                  No tasks match your active search or filters. Try adjusting keywords or clearing category selections.
                </p>
                <Button variant="secondary" size="md" iconLeft={RotateCcw} onClick={handleClearFilters}>
                  Clear All Filters
                </Button>
              </>
            )}
          </div>
        )}
      </section>

      {/* Add / Edit Task Modal */}
      <TaskModal
        isOpen={isTaskModalOpen}
        onClose={() => {
          setIsTaskModalOpen(false);
          setTaskToEdit(null);
        }}
        onSave={handleSaveTask}
        taskToEdit={taskToEdit}
        availableProjects={availableProjects}
      />

      {/* Delete Confirmation Modal */}
      <DeleteModal
        isOpen={isDeleteModalOpen}
        onClose={() => {
          setIsDeleteModalOpen(false);
          setTaskToDelete(null);
        }}
        onConfirm={handleConfirmDelete}
        taskTitle={taskToDelete?.title || ''}
      />
    </div>
  );
};

export default TasksPage;
