import React, { useState, useMemo, useEffect, useCallback } from 'react';
import {
  Clock,
  CheckCircle2,
  TrendingUp,
  Award,
  Layers,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  AreaChart,
  Area,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import { Badge } from '../../components/common/Badge/Badge';
import {
  getTodayStr,
  offsetDate,
  filterDataByRange,
  computeReportSummary,
  getDailyFocusChartData,
  getCategoryDistributionData,
  getPlannedVsActualData,
  getProjectFocusData,
} from './utils/reportsCalculations';
import { loadTrackingSessions } from '../TimeTracking/utils/timeTrackingStorage';
import { loadTasksFromStorage } from '../Tasks/utils/taskStorage';
import { loadPlannerFromStorage } from '../Calendar/utils/calendarStorage';
import './Reports.css';

// Custom Recharts Dark Tooltip
const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="reports-chart-tooltip">
        <span className="reports-tooltip-label">{label}</span>
        {payload.map((entry) => (
          <span key={entry.name} className="reports-tooltip-val" style={{ color: entry.color }}>
            {entry.name}: {entry.value}h
          </span>
        ))}
      </div>
    );
  }
  return null;
};

export const ReportsPage = () => {
  // Range Filter: 'today' | '7days' | '30days' | 'custom'
  const [rangeType, setRangeType] = useState('7days');
  const [customStart, setCustomStart] = useState(() => offsetDate(getTodayStr(), -14));
  const [customEnd, setCustomEnd] = useState(() => getTodayStr());

  // Raw Storage Data
  const [rawSessions, setRawSessions] = useState(() => loadTrackingSessions());
  const [rawTasks, setRawTasks] = useState(() => loadTasksFromStorage());
  const [rawPlanner, setRawPlanner] = useState(() => loadPlannerFromStorage());

  // Keep synced across views & storage events
  const reloadData = useCallback(() => {
    setRawSessions(loadTrackingSessions());
    setRawTasks(loadTasksFromStorage());
    setRawPlanner(loadPlannerFromStorage());
  }, []);

  useEffect(() => {
    window.addEventListener('storage', reloadData);
    return () => window.removeEventListener('storage', reloadData);
  }, [reloadData]);

  // Filtered Datasets based on selected range
  const filteredSessions = useMemo(() => {
    return filterDataByRange(rawSessions, 'date', rangeType, customStart, customEnd);
  }, [rawSessions, rangeType, customStart, customEnd]);

  const filteredTasks = useMemo(() => {
    return filterDataByRange(rawTasks, 'dueDate', rangeType, customStart, customEnd);
  }, [rawTasks, rangeType, customStart, customEnd]);

  const filteredPlanner = useMemo(() => {
    return filterDataByRange(rawPlanner, 'date', rangeType, customStart, customEnd);
  }, [rawPlanner, rangeType, customStart, customEnd]);

  // Number of days in active window
  const numDays = useMemo(() => {
    if (rangeType === 'today') return 1;
    if (rangeType === '30days') return 30;
    return 7;
  }, [rangeType]);

  // Summary Metrics
  const summary = useMemo(() => {
    return computeReportSummary(filteredSessions, filteredTasks, filteredPlanner, rangeType);
  }, [filteredSessions, filteredTasks, filteredPlanner, rangeType]);

  // Chart 1: Daily Focus Hours
  const dailyFocusData = useMemo(() => {
    return getDailyFocusChartData(filteredSessions, numDays);
  }, [filteredSessions, numDays]);

  // Chart 2: Category Distribution
  const categoryData = useMemo(() => {
    return getCategoryDistributionData(filteredSessions);
  }, [filteredSessions]);

  // Chart 3: Planned vs Actual
  const plannedVsActualData = useMemo(() => {
    return getPlannedVsActualData(filteredSessions, filteredPlanner, numDays);
  }, [filteredSessions, filteredPlanner, numDays]);

  // Chart 4: Project-wise Focus
  const projectFocusData = useMemo(() => {
    return getProjectFocusData(filteredSessions);
  }, [filteredSessions]);

  return (
    <div className="reports-view">
      {/* 1. Page Header */}
      <header className="reports-page-header">
        <div className="reports-header-left">
          <div className="reports-badge-row">
            <Badge variant="violet" dot>
              Productivity Intelligence
            </Badge>
          </div>
          <h1 className="reports-page-title">Productivity Reports</h1>
          <p className="reports-page-subtitle">
            Comprehensive personal insights, time distribution metrics, and weekly velocity trends.
          </p>
        </div>
      </header>

      {/* 2. Range Filter Bar */}
      <section className="reports-filter-card">
        <div className="reports-range-tabs" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={rangeType === 'today'}
            className={`reports-range-tab ${rangeType === 'today' ? 'active' : ''}`}
            onClick={() => setRangeType('today')}
          >
            Today
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={rangeType === '7days'}
            className={`reports-range-tab ${rangeType === '7days' ? 'active' : ''}`}
            onClick={() => setRangeType('7days')}
          >
            Last 7 Days
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={rangeType === '30days'}
            className={`reports-range-tab ${rangeType === '30days' ? 'active' : ''}`}
            onClick={() => setRangeType('30days')}
          >
            Last 30 Days
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={rangeType === 'custom'}
            className={`reports-range-tab ${rangeType === 'custom' ? 'active' : ''}`}
            onClick={() => setRangeType('custom')}
          >
            Custom Range
          </button>
        </div>

        {rangeType === 'custom' && (
          <div className="reports-custom-range-inputs">
            <input
              type="date"
              className="reports-date-input"
              value={customStart}
              onChange={(e) => setCustomStart(e.target.value)}
              aria-label="Start date"
            />
            <span style={{ color: 'var(--text-muted)' }}>to</span>
            <input
              type="date"
              className="reports-date-input"
              value={customEnd}
              onChange={(e) => setCustomEnd(e.target.value)}
              aria-label="End date"
            />
          </div>
        )}
      </section>

      {/* 3. Top Summary Metrics (4 Cards) */}
      <section className="reports-metrics-grid" aria-label="Reports Metrics">
        <div className="reports-metric-card">
          <div className="reports-metric-top">
            <span className="reports-metric-label">Total Focus Hours</span>
            <div className="reports-metric-icon-wrap reports-icon-violet">
              <Clock size={16} />
            </div>
          </div>
          <div>
            <div className="reports-metric-value-row">
              <span className="reports-metric-value">{summary.totalFocusHours}</span>
              <span className="reports-metric-unit">hrs</span>
            </div>
            <div className="reports-metric-footer">
              <span>Deep focus output logged</span>
            </div>
          </div>
        </div>

        <div className="reports-metric-card">
          <div className="reports-metric-top">
            <span className="reports-metric-label">Tasks Completed</span>
            <div className="reports-metric-icon-wrap reports-icon-emerald">
              <CheckCircle2 size={16} />
            </div>
          </div>
          <div>
            <div className="reports-metric-value-row">
              <span className="reports-metric-value">{summary.completedTasks}</span>
              <span className="reports-metric-unit">tasks</span>
            </div>
            <div className="reports-metric-footer">
              <span>Delivered in selected period</span>
            </div>
          </div>
        </div>

        <div className="reports-metric-card">
          <div className="reports-metric-top">
            <span className="reports-metric-label">Daily Average Focus</span>
            <div className="reports-metric-icon-wrap reports-icon-indigo">
              <TrendingUp size={16} />
            </div>
          </div>
          <div>
            <div className="reports-metric-value-row">
              <span className="reports-metric-value">{summary.dailyAvgHours}</span>
              <span className="reports-metric-unit">hrs / day</span>
            </div>
            <div className="reports-metric-footer">
              <span>Across {summary.numDays} days in scope</span>
            </div>
          </div>
        </div>

        <div className="reports-metric-card">
          <div className="reports-metric-top">
            <span className="reports-metric-label">Productivity Score</span>
            <div className="reports-metric-icon-wrap reports-icon-amber">
              <Award size={16} />
            </div>
          </div>
          <div>
            <div className="reports-metric-value-row">
              <span className="reports-metric-value">{summary.productivityScore}%</span>
            </div>
            <div className="reports-metric-footer">
              <span>Sprint velocity index</span>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Charts Grid */}
      <section className="reports-charts-grid">
        {/* Chart 1: Focus Hours Over Time */}
        <div className="reports-chart-card">
          <div className="reports-chart-header">
            <div>
              <h3 className="reports-chart-title">Focus Hours Output</h3>
              <p className="reports-chart-subtitle">Daily focus duration in selected time period</p>
            </div>
            <Badge variant="violet" size="sm">
              {dailyFocusData.reduce((acc, d) => acc + d.hours, 0).toFixed(1)}h Total
            </Badge>
          </div>

          <div className="reports-chart-container">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={dailyFocusData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <XAxis dataKey="label" stroke="#64748B" fontSize={11} tickLine={false} />
                <YAxis stroke="#64748B" fontSize={11} tickLine={false} />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="hours" name="Focus Hours" fill="#8B5CF6" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 2: Category Distribution */}
        <div className="reports-chart-card">
          <div className="reports-chart-header">
            <div>
              <h3 className="reports-chart-title">Category-wise Time Distribution</h3>
              <p className="reports-chart-subtitle">Cognitive energy distribution across disciplines</p>
            </div>
          </div>

          <div className="reports-chart-container">
            {categoryData.length === 0 ? (
              <div className="reports-chart-empty">
                <Layers size={24} />
                <span>No logged categories for this filter</span>
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={categoryData}
                    dataKey="hours"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={85}
                    paddingAngle={4}
                  >
                    {categoryData.map((entry) => (
                      <Cell key={entry.name} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip content={<CustomTooltip />} />
                  <Legend
                    verticalAlign="bottom"
                    iconType="circle"
                    formatter={(value) => <span style={{ color: 'var(--text-secondary)', fontSize: '11px' }}>{value}</span>}
                  />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Chart 3: Planned vs Actual Time */}
        <div className="reports-chart-card">
          <div className="reports-chart-header">
            <div>
              <h3 className="reports-chart-title">Planned vs Actual Focus</h3>
              <p className="reports-chart-subtitle">24h Planner scheduled targets vs tracked execution</p>
            </div>
          </div>

          <div className="reports-chart-container">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={plannedVsActualData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <XAxis dataKey="label" stroke="#64748B" fontSize={11} tickLine={false} />
                <YAxis stroke="#64748B" fontSize={11} tickLine={false} />
                <Tooltip content={<CustomTooltip />} />
                <Legend
                  verticalAlign="top"
                  align="right"
                  iconType="circle"
                  formatter={(value) => <span style={{ color: 'var(--text-secondary)', fontSize: '11px' }}>{value}</span>}
                />
                <Bar dataKey="planned" name="Planned" fill="#38BDF8" radius={[4, 4, 0, 0]} />
                <Bar dataKey="actual" name="Actual" fill="#8B5CF6" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 4: Project-wise Focus Hours */}
        <div className="reports-chart-card">
          <div className="reports-chart-header">
            <div>
              <h3 className="reports-chart-title">Project-wise Focus Hours</h3>
              <p className="reports-chart-subtitle">Time allocated across strategic initiatives</p>
            </div>
          </div>

          <div className="reports-chart-container">
            {projectFocusData.length === 0 ? (
              <div className="reports-chart-empty">
                <Layers size={24} />
                <span>No project focus logged for this filter</span>
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={projectFocusData} layout="vertical" margin={{ top: 10, right: 20, left: 40, bottom: 0 }}>
                  <XAxis type="number" stroke="#64748B" fontSize={11} tickLine={false} />
                  <YAxis type="category" dataKey="project" stroke="#64748B" fontSize={11} tickLine={false} />
                  <Tooltip content={<CustomTooltip />} />
                  <Bar dataKey="hours" name="Project Hours" fill="#6366F1" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Chart 5: Focus Trajectory Trend */}
        <div className="reports-chart-card full-width">
          <div className="reports-chart-header">
            <div>
              <h3 className="reports-chart-title">Focus Velocity Trajectory</h3>
              <p className="reports-chart-subtitle">Smooth momentum curve showing daily focus output</p>
            </div>
          </div>

          <div className="reports-chart-container" style={{ height: '240px' }}>
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={dailyFocusData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="velocityGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#8B5CF6" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#8B5CF6" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="label" stroke="#64748B" fontSize={11} tickLine={false} />
                <YAxis stroke="#64748B" fontSize={11} tickLine={false} />
                <Tooltip content={<CustomTooltip />} />
                <Area type="monotone" dataKey="hours" name="Focus Hours" stroke="#8B5CF6" strokeWidth={2} fillOpacity={1} fill="url(#velocityGradient)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>
    </div>
  );
};

export default ReportsPage;
