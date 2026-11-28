import React, { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import { AuthProvider } from './context/AuthContext';
import { useAuth } from './hooks/useAuth';
import { AppLayout } from './layouts/AppLayout';
import { capacitorService } from './services/capacitorService';

// Private Authentication Page
import Login from './pages/Auth/Login';

// Personal Workspace Pages
import DashboardPage from './pages/Dashboard';
import TasksPage from './pages/Tasks';
import PlannerPage from './pages/Planner';
import CalendarPage from './pages/Calendar';
import TimeTrackingPage from './pages/TimeTracking';
import ProjectsPage, { ProjectDetailsPage } from './pages/Projects';
import ReportsPage from './pages/Reports';
import SettingsPage from './pages/Settings';
import NotFoundPage from './pages/NotFound';

/**
 * Single-User Route Guard
 * Enforces authentication before accessing the private workspace.
 */
function ProtectedRoute({ children }) {
  const { isAuthenticated } = useAuth();
  const location = useLocation();

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return children;
}

/**
 * Native Lifecycle Bridge
 * Initializes Capacitor plugins and Android hardware back button handler
 */
function NativeLifecycleBridge() {
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    capacitorService.init(navigate, location);
    return () => {
      capacitorService.cleanup();
    };
  }, [navigate, location]);

  return null;
}

export function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <BrowserRouter>
          <NativeLifecycleBridge />
          <Routes>
            {/* Private Owner Login */}
            <Route path="/login" element={<Login />} />
            <Route path="/auth" element={<Navigate to="/login" replace />} />

            {/* Private Personal Workspace Routes */}
            <Route
              path="/dashboard"
              element={
                <ProtectedRoute>
                  <AppLayout title="Dashboard" />
                </ProtectedRoute>
              }
            >
              <Route index element={<DashboardPage />} />
            </Route>

            <Route
              path="/tasks"
              element={
                <ProtectedRoute>
                  <AppLayout title="My Tasks" />
                </ProtectedRoute>
              }
            >
              <Route index element={<TasksPage />} />
            </Route>

            <Route
              path="/planner"
              element={
                <ProtectedRoute>
                  <AppLayout title="24-Hour Planner" />
                </ProtectedRoute>
              }
            >
              <Route index element={<PlannerPage />} />
            </Route>

            <Route
              path="/calendar"
              element={
                <ProtectedRoute>
                  <AppLayout title="Calendar" />
                </ProtectedRoute>
              }
            >
              <Route index element={<CalendarPage />} />
            </Route>

            <Route
              path="/time-tracking"
              element={
                <ProtectedRoute>
                  <AppLayout title="Time Tracking" />
                </ProtectedRoute>
              }
            >
              <Route index element={<TimeTrackingPage />} />
            </Route>

            <Route
              path="/projects"
              element={
                <ProtectedRoute>
                  <AppLayout title="My Projects" />
                </ProtectedRoute>
              }
            >
              <Route index element={<ProjectsPage />} />
              <Route path=":id" element={<ProjectDetailsPage />} />
            </Route>

            <Route
              path="/reports"
              element={
                <ProtectedRoute>
                  <AppLayout title="Productivity Reports" />
                </ProtectedRoute>
              }
            >
              <Route index element={<ReportsPage />} />
            </Route>

            <Route
              path="/settings"
              element={
                <ProtectedRoute>
                  <AppLayout title="Settings" />
                </ProtectedRoute>
              }
            >
              <Route index element={<SettingsPage />} />
            </Route>

            {/* Root redirects to Dashboard (which redirects to /login if unauthenticated) */}
            <Route path="/" element={<Navigate to="/dashboard" replace />} />

            {/* Catch-all Not Found Route */}
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
