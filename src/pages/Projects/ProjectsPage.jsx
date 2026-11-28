import React, { useState, useMemo, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  FolderKanban,
  Plus,
  Search,
  Calendar,
  Clock,
  CheckCircle2,
  Edit3,
  Trash2,
  ArrowRight,
  Sparkles,
} from 'lucide-react';
import { Button } from '../../components/common/Button/Button';
import { Badge } from '../../components/common/Badge/Badge';
import { ProjectModal } from './components/ProjectModal';
import { DeleteProjectModal } from './components/DeleteProjectModal';
import {
  loadProjectsFromStorage,
  saveProjectsToStorage,
  computeProjectsStats,
  getProjectTasksStats,
  getProjectLoggedHours,
  PROJECT_STATUSES,
} from './utils/projectsStorage';
import { loadTasksFromStorage, saveTasksToStorage } from '../Tasks/utils/taskStorage';
import { loadTrackingSessions } from '../TimeTracking/utils/timeTrackingStorage';
import './Projects.css';

export const ProjectsPage = () => {
  const navigate = useNavigate();

  // 1. Projects State
  const [projects, setProjects] = useState(() => loadProjectsFromStorage());

  // 2. Tasks & Tracking Sessions State for dynamic progress & hour telemetry
  const [tasks, setTasks] = useState(() => loadTasksFromStorage());
  const [sessions] = useState(() => loadTrackingSessions());

  // 3. Search & Filter State
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  // 4. Modal States
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [projectToEdit, setProjectToEdit] = useState(null);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [projectToDelete, setProjectToDelete] = useState(null);

  // Sync projects to storage
  useEffect(() => {
    saveProjectsToStorage(projects);
  }, [projects]);

  // Sync external changes from other pages
  const reloadData = useCallback(() => {
    setProjects(loadProjectsFromStorage());
    setTasks(loadTasksFromStorage());
  }, []);

  useEffect(() => {
    window.addEventListener('storage', reloadData);
    return () => window.removeEventListener('storage', reloadData);
  }, [reloadData]);

  // Overall metrics
  const stats = useMemo(() => computeProjectsStats(projects, tasks), [projects, tasks]);

  // Filtered projects
  const filteredProjects = useMemo(() => {
    return projects.filter((p) => {
      if (statusFilter !== 'All' && p.status !== statusFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const matchesName = p.name.toLowerCase().includes(q);
        const matchesDesc = p.description && p.description.toLowerCase().includes(q);
        if (!matchesName && !matchesDesc) return false;
      }
      return true;
    });
  }, [projects, statusFilter, searchQuery]);

  // Add Project
  const handleOpenAdd = () => {
    setProjectToEdit(null);
    setIsModalOpen(true);
  };

  // Edit Project
  const handleOpenEdit = (project, e) => {
    e.stopPropagation();
    setProjectToEdit(project);
    setIsModalOpen(true);
  };

  // Save Project
  const handleSaveProject = (data) => {
    if (projectToEdit) {
      setProjects((prev) =>
        prev.map((p) => (p.id === projectToEdit.id ? { ...p, ...data, updatedAt: new Date().toISOString() } : p))
      );
    } else {
      const newProj = {
        ...data,
        id: `project-${Date.now()}-${Math.random().toString(36).substr(2, 6)}`,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      setProjects((prev) => [newProj, ...prev]);
    }
    setIsModalOpen(false);
    setProjectToEdit(null);
  };

  // Delete Project Trigger
  const handleOpenDelete = (project, e) => {
    e.stopPropagation();
    setProjectToDelete(project);
    setIsDeleteModalOpen(true);
  };

  // Confirm Delete: preserves related tasks by reassigning them to 'General'
  const handleConfirmDelete = () => {
    if (projectToDelete) {
      const deletedName = projectToDelete.name;
      setProjects((prev) => prev.filter((p) => p.id !== projectToDelete.id));

      // Reassign linked tasks safely
      const updatedTasks = tasks.map((t) => (t.project === deletedName ? { ...t, project: 'General' } : t));
      setTasks(updatedTasks);
      saveTasksToStorage(updatedTasks);
    }
    setIsDeleteModalOpen(false);
    setProjectToDelete(null);
  };

  return (
    <div className="projects-view">
      {/* 1. Page Header */}
      <header className="projects-page-header">
        <div className="projects-header-left">
          <div className="projects-badge-row">
            <Badge variant="violet" dot>
              Strategic Portfolio
            </Badge>
          </div>
          <h1 className="projects-page-title">My Projects</h1>
          <p className="projects-page-subtitle">
            Manage high-impact initiatives, deadlines, task breakdowns and deliverable budgets.
          </p>
        </div>

        <Button
          variant="primary"
          size="md"
          icon={<Plus size={18} />}
          onClick={handleOpenAdd}
        >
          New Project
        </Button>
      </header>

      {/* 2. Top Overview Cards */}
      <section className="projects-metrics-grid" aria-label="Projects Metrics">
        <div className="projects-metric-card">
          <div className="projects-metric-top">
            <span className="projects-metric-label">Total Projects</span>
            <div className="projects-metric-icon-wrap projects-icon-violet">
              <FolderKanban size={16} />
            </div>
          </div>
          <div>
            <div className="projects-metric-value-row">
              <span className="projects-metric-value">{stats.total}</span>
            </div>
            <div className="projects-metric-footer">
              <span>{stats.totalTasks} total tasks mapped</span>
            </div>
          </div>
        </div>

        <div className="projects-metric-card">
          <div className="projects-metric-top">
            <span className="projects-metric-label">Active Initiatives</span>
            <div className="projects-metric-icon-wrap projects-icon-emerald">
              <Sparkles size={16} />
            </div>
          </div>
          <div>
            <div className="projects-metric-value-row">
              <span className="projects-metric-value">{stats.active}</span>
            </div>
            <div className="projects-metric-footer">
              <span>Currently in sprint velocity</span>
            </div>
          </div>
        </div>

        <div className="projects-metric-card">
          <div className="projects-metric-top">
            <span className="projects-metric-label">Completed</span>
            <div className="projects-metric-icon-wrap projects-icon-indigo">
              <CheckCircle2 size={16} />
            </div>
          </div>
          <div>
            <div className="projects-metric-value-row">
              <span className="projects-metric-value">{stats.completed}</span>
            </div>
            <div className="projects-metric-footer">
              <span>Delivered initiatives</span>
            </div>
          </div>
        </div>

        <div className="projects-metric-card">
          <div className="projects-metric-top">
            <span className="projects-metric-label">On Hold</span>
            <div className="projects-metric-icon-wrap projects-icon-amber">
              <Clock size={16} />
            </div>
          </div>
          <div>
            <div className="projects-metric-value-row">
              <span className="projects-metric-value">{stats.onHold}</span>
            </div>
            <div className="projects-metric-footer">
              <span>Paused or awaiting dependency</span>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Toolbar (Search & Filter Tabs) */}
      <div className="projects-toolbar">
        <div className="projects-search-wrap">
          <Search size={16} className="projects-search-icon" />
          <input
            type="text"
            className="projects-search-input"
            placeholder="Search projects by name or description..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        <div className="projects-status-tabs" role="tablist">
          {['All', 'Active', 'On Hold', 'Completed'].map((tab) => (
            <button
              key={tab}
              type="button"
              role="tab"
              aria-selected={statusFilter === tab}
              className={`projects-status-tab ${statusFilter === tab ? 'active' : ''}`}
              onClick={() => setStatusFilter(tab)}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {/* 4. Projects Cards Grid */}
      <section className="projects-cards-grid">
        {filteredProjects.map((project) => {
          const taskStats = getProjectTasksStats(project.name, tasks);
          const loggedHours = getProjectLoggedHours(project.name, sessions);
          const statusConfig = PROJECT_STATUSES[project.status] || PROJECT_STATUSES.Active;

          return (
            <div
              key={project.id}
              className="project-card"
              onClick={() => navigate(`/projects/${project.id}`)}
            >
              <div
                className="project-card-top-strip"
                style={{ backgroundColor: project.color || '#8B5CF6' }}
              />

              <div>
                <div className="project-card-header">
                  <div className="project-card-title-group">
                    <span
                      className="project-color-pip"
                      style={{ backgroundColor: project.color || '#8B5CF6' }}
                    />
                    <h3 className="project-card-name">{project.name}</h3>
                  </div>

                  <div className="project-card-badges">
                    <Badge variant={statusConfig.variant} size="sm">
                      {project.status}
                    </Badge>
                  </div>
                </div>

                <p className="project-card-desc">{project.description}</p>
              </div>

              {/* Progress Section */}
              <div className="project-card-progress-section">
                <div className="project-progress-info">
                  <span className="project-progress-label">
                    {taskStats.completed} of {taskStats.total} tasks completed
                  </span>
                  <span className="project-progress-value">{taskStats.percent}%</span>
                </div>
                <div className="project-progress-track">
                  <div
                    className="project-progress-fill"
                    style={{
                      width: `${taskStats.percent}%`,
                      backgroundColor: project.color || 'var(--accent-primary)',
                    }}
                  />
                </div>
              </div>

              {/* Meta Footer */}
              <div className="project-card-footer">
                <div className="project-card-footer-left">
                  {project.deadline && (
                    <span title="Deadline target">
                      <Calendar size={12} style={{ display: 'inline', marginRight: '3px' }} />
                      {project.deadline}
                    </span>
                  )}
                  <span>
                    <Clock size={12} style={{ display: 'inline', marginRight: '3px' }} />
                    {loggedHours}h logged
                  </span>
                </div>

                <div className="project-card-actions">
                  <button
                    type="button"
                    className="project-action-btn"
                    onClick={(e) => handleOpenEdit(project, e)}
                    title="Edit Project"
                    aria-label="Edit Project"
                  >
                    <Edit3 size={14} />
                  </button>
                  <button
                    type="button"
                    className="project-action-btn delete"
                    onClick={(e) => handleOpenDelete(project, e)}
                    title="Delete Project"
                    aria-label="Delete Project"
                  >
                    <Trash2 size={14} />
                  </button>
                  <Button
                    variant="ghost"
                    size="sm"
                    icon={<ArrowRight size={14} />}
                    onClick={(e) => {
                      e.stopPropagation();
                      navigate(`/projects/${project.id}`);
                    }}
                  >
                    Details
                  </Button>
                </div>
              </div>
            </div>
          );
        })}
      </section>

      {/* Modals */}
      <ProjectModal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setProjectToEdit(null);
        }}
        onSave={handleSaveProject}
        projectToEdit={projectToEdit}
      />

      <DeleteProjectModal
        isOpen={isDeleteModalOpen}
        onClose={() => {
          setIsDeleteModalOpen(false);
          setProjectToDelete(null);
        }}
        onConfirm={handleConfirmDelete}
        projectName={projectToDelete?.name || ''}
        taskCount={projectToDelete ? getProjectTasksStats(projectToDelete.name, tasks).total : 0}
      />
    </div>
  );
};

export default ProjectsPage;
