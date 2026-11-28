import React, { useState, useMemo, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Clock,
  CheckCircle2,
  Circle,
  Plus,
  Edit3,
  FileText,
  AlertCircle,
  Layers,
} from 'lucide-react';
import { Button } from '../../components/common/Button/Button';
import { Badge } from '../../components/common/Badge/Badge';
import { ProjectModal } from './components/ProjectModal';
import { TaskModal } from '../Tasks/components/TaskModal';
import {
  loadProjectsFromStorage,
  saveProjectsToStorage,
  getProjectTasksStats,
  getProjectLoggedHours,
  PROJECT_STATUSES,
} from './utils/projectsStorage';
import { loadTasksFromStorage, saveTasksToStorage } from '../Tasks/utils/taskStorage';
import { loadTrackingSessions } from '../TimeTracking/utils/timeTrackingStorage';
import './Projects.css';

export const ProjectDetailsPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  // 1. Projects state
  const [projects, setProjects] = useState(() => loadProjectsFromStorage());
  const [tasks, setTasks] = useState(() => loadTasksFromStorage());
  const [sessions] = useState(() => loadTrackingSessions());

  // 2. Active project
  const project = useMemo(() => {
    return projects.find((p) => p.id === id);
  }, [projects, id]);

  // 3. Modals
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isAddTaskModalOpen, setIsAddTaskModalOpen] = useState(false);

  // 4. Task list filter inside project details
  const [taskFilter, setTaskFilter] = useState('all'); // 'all' | 'pending' | 'completed'

  // Sync projects
  useEffect(() => {
    saveProjectsToStorage(projects);
  }, [projects]);

  // Sync external changes from other pages/tabs
  const reloadData = useCallback(() => {
    setProjects(loadProjectsFromStorage());
    setTasks(loadTasksFromStorage());
  }, []);

  useEffect(() => {
    window.addEventListener('storage', reloadData);
    return () => window.removeEventListener('storage', reloadData);
  }, [reloadData]);

  // Project task metrics
  const taskStats = useMemo(() => {
    if (!project) return { tasks: [], total: 0, completed: 0, pending: 0, percent: 0 };
    return getProjectTasksStats(project.name, tasks);
  }, [project, tasks]);

  // Focus hours logged
  const loggedHours = useMemo(() => {
    if (!project) return 0;
    return getProjectLoggedHours(project.name, sessions);
  }, [project, sessions]);

  // Filtered tasks
  const filteredTasks = useMemo(() => {
    if (taskFilter === 'completed') return taskStats.tasks.filter((t) => t.completed);
    if (taskFilter === 'pending') return taskStats.tasks.filter((t) => !t.completed);
    return taskStats.tasks;
  }, [taskStats, taskFilter]);

  // Toggle task completion
  const handleToggleTask = (taskId) => {
    const updated = tasks.map((t) =>
      t.id === taskId ? { ...t, completed: !t.completed, updatedAt: new Date().toISOString() } : t
    );
    setTasks(updated);
    saveTasksToStorage(updated);
  };

  // Add new task to this project
  const handleSaveNewTask = (taskData) => {
    const newTask = {
      ...taskData,
      id: `task-${Date.now()}-${Math.random().toString(36).substr(2, 6)}`,
      project: project.name,
      completed: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    const updated = [newTask, ...tasks];
    setTasks(updated);
    saveTasksToStorage(updated);
    setIsAddTaskModalOpen(false);
  };

  // Update project details
  const handleUpdateProject = (updatedData) => {
    setProjects((prev) =>
      prev.map((p) => (p.id === id ? { ...p, ...updatedData, updatedAt: new Date().toISOString() } : p))
    );
    setIsEditModalOpen(false);
  };

  if (!project) {
    return (
      <div className="projects-view">
        <div className="tracking-empty-state">
          <AlertCircle size={32} className="text-zinc-500" />
          <h2 style={{ color: 'var(--text-primary)', margin: '8px 0 0 0' }}>Project Not Found</h2>
          <p style={{ color: 'var(--text-secondary)' }}>
            The requested project could not be found or was removed.
          </p>
          <Button variant="primary" size="md" icon={<ArrowLeft size={16} />} onClick={() => navigate('/projects')}>
            Back to Projects
          </Button>
        </div>
      </div>
    );
  }

  const statusConfig = PROJECT_STATUSES[project.status] || PROJECT_STATUSES.Active;

  return (
    <div className="project-details-view">
      {/* Top Navigation & Header Card */}
      <div className="project-details-header-card">
        <div
          className="project-card-top-strip"
          style={{ backgroundColor: project.color || '#8B5CF6' }}
        />

        <div className="project-details-top-bar">
          <Button
            variant="ghost"
            size="sm"
            icon={<ArrowLeft size={16} />}
            onClick={() => navigate('/projects')}
          >
            All Projects
          </Button>

          <Button
            variant="outline"
            size="sm"
            icon={<Edit3 size={15} />}
            onClick={() => setIsEditModalOpen(true)}
          >
            Edit Project
          </Button>
        </div>

        <div className="project-details-title-row">
          <div
            className="project-details-icon-wrap"
            style={{
              backgroundColor: `${project.color || '#8B5CF6'}25`,
              color: project.color || '#8B5CF6',
            }}
          >
            <Layers size={22} />
          </div>

          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
              <h1 className="project-details-title">{project.name}</h1>
              <Badge variant={statusConfig.variant} size="sm">
                {project.status}
              </Badge>
              <Badge variant="default" size="sm">
                Priority: {project.priority}
              </Badge>
            </div>
            {project.description && (
              <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: 'var(--font-size-sm)' }}>
                {project.description}
              </p>
            )}
          </div>
        </div>

        {/* Project Metadata Strip */}
        <div className="project-details-meta-grid">
          <div className="project-meta-item">
            <span className="project-meta-label">Progress</span>
            <span className="project-meta-val" style={{ color: project.color || 'var(--accent-primary)' }}>
              {taskStats.percent}% ({taskStats.completed}/{taskStats.total} Tasks)
            </span>
          </div>

          <div className="project-meta-item">
            <span className="project-meta-label">Time Logged / Budget</span>
            <span className="project-meta-val">
              {loggedHours}h {project.budgetHours ? `/ ${project.budgetHours}h` : ''}
            </span>
          </div>

          <div className="project-meta-item">
            <span className="project-meta-label">Start Date</span>
            <span className="project-meta-val">{project.startDate || 'Unset'}</span>
          </div>

          <div className="project-meta-item">
            <span className="project-meta-label">Deadline</span>
            <span className="project-meta-val">{project.deadline || 'Ongoing'}</span>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="project-progress-track" style={{ height: '8px' }}>
          <div
            className="project-progress-fill"
            style={{
              width: `${taskStats.percent}%`,
              backgroundColor: project.color || 'var(--accent-primary)',
            }}
          />
        </div>
      </div>

      {/* Split Details (Tasks on Left, Notes & Focus Log on Right) */}
      <div className="project-details-split">
        {/* Left Column: Project Tasks */}
        <section className="project-tasks-card">
          <div className="project-tasks-header">
            <div className="project-tasks-title-wrap">
              <h3 style={{ margin: 0, fontSize: 'var(--font-size-lg)', fontWeight: 'bold', color: 'var(--text-primary)' }}>
                Project Tasks
              </h3>
              <Badge variant="violet" size="sm">
                {filteredTasks.length}
              </Badge>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <div className="projects-status-tabs">
                <button
                  type="button"
                  className={`projects-status-tab ${taskFilter === 'all' ? 'active' : ''}`}
                  onClick={() => setTaskFilter('all')}
                >
                  All ({taskStats.total})
                </button>
                <button
                  type="button"
                  className={`projects-status-tab ${taskFilter === 'pending' ? 'active' : ''}`}
                  onClick={() => setTaskFilter('pending')}
                >
                  Pending ({taskStats.pending})
                </button>
                <button
                  type="button"
                  className={`projects-status-tab ${taskFilter === 'completed' ? 'active' : ''}`}
                  onClick={() => setTaskFilter('completed')}
                >
                  Done ({taskStats.completed})
                </button>
              </div>

              <Button
                variant="primary"
                size="sm"
                icon={<Plus size={15} />}
                onClick={() => setIsAddTaskModalOpen(true)}
              >
                Add Task
              </Button>
            </div>
          </div>

          {/* Tasks List */}
          {filteredTasks.length === 0 ? (
            <div className="tracking-empty-state">
              <CheckCircle2 size={28} className="text-zinc-500" />
              <p style={{ margin: '4px 0 0 0', fontWeight: 'bold', color: 'var(--text-primary)' }}>
                No tasks found for this filter
              </p>
              <span style={{ fontSize: '12px' }}>
                Add actionable tasks to track milestones for this project.
              </span>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {filteredTasks.map((task) => (
                <div
                  key={task.id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '12px 14px',
                    background: 'var(--bg-input)',
                    border: '1px solid var(--border-color)',
                    borderRadius: 'var(--radius-md)',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <button
                      type="button"
                      className="calendar-task-check"
                      onClick={() => handleToggleTask(task.id)}
                      aria-label={`Toggle task "${task.title}"`}
                    >
                      {task.completed ? (
                        <CheckCircle2 size={18} className="text-emerald-400" />
                      ) : (
                        <Circle size={18} />
                      )}
                    </button>
                    <div>
                      <h4
                        style={{
                          margin: 0,
                          fontSize: 'var(--font-size-sm)',
                          fontWeight: 600,
                          color: 'var(--text-primary)',
                          textDecoration: task.completed ? 'line-through' : 'none',
                          opacity: task.completed ? 0.6 : 1,
                        }}
                      >
                        {task.title}
                      </h4>
                      {task.dueDate && (
                        <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                          Due: {task.dueDate} {task.dueTime ? `at ${task.dueTime}` : ''}
                        </span>
                      )}
                    </div>
                  </div>

                  <Badge
                    variant={
                      task.priority === 'High'
                        ? 'danger'
                        : task.priority === 'Medium'
                        ? 'warning'
                        : 'default'
                    }
                    size="sm"
                  >
                    {task.priority}
                  </Badge>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Right Column: Strategic Notes */}
        <section className="project-side-card">
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <FileText size={16} className="text-violet-400" />
            <h4 style={{ margin: 0, fontSize: 'var(--font-size-base)', fontWeight: 'bold', color: 'var(--text-primary)' }}>
              Project Notes
            </h4>
          </div>

          <p style={{ margin: 0, fontSize: 'var(--font-size-xs)', color: 'var(--text-secondary)', lineHeight: 1.6 }}>
            {project.notes || 'No project notes written yet. Click Edit Project to add strategic notes.'}
          </p>

          <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '12px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <span style={{ fontSize: '11px', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase' }}>
              Focus Time Investment
            </span>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Clock size={16} className="text-violet-400" />
              <span style={{ fontSize: 'var(--font-size-base)', fontWeight: 'bold', fontFamily: 'var(--font-mono)', color: 'var(--text-primary)' }}>
                {loggedHours} Hours Logged
              </span>
            </div>
          </div>
        </section>
      </div>

      {/* Edit Project Modal */}
      <ProjectModal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        onSave={handleUpdateProject}
        projectToEdit={project}
      />

      {/* Add Task Modal pre-assigned to this project */}
      <TaskModal
        isOpen={isAddTaskModalOpen}
        onClose={() => setIsAddTaskModalOpen(false)}
        onSave={handleSaveNewTask}
        availableProjects={[project.name]}
      />
    </div>
  );
};

export default ProjectDetailsPage;
