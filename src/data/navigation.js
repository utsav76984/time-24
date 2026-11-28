import {
  LayoutDashboard,
  CheckSquare,
  CalendarDays,
  Calendar,
  Clock,
  FolderKanban,
  BarChart3,
  Settings,
} from 'lucide-react';

export const APP_NAVIGATION = [
  {
    title: 'Dashboard',
    path: '/dashboard',
    icon: LayoutDashboard,
    badge: null,
  },
  {
    title: 'My Tasks',
    path: '/tasks',
    icon: CheckSquare,
    badge: null,
  },
  {
    title: '24-Hour Planner',
    path: '/planner',
    icon: CalendarDays,
    badge: null,
  },
  {
    title: 'Calendar',
    path: '/calendar',
    icon: Calendar,
    badge: null,
  },
  {
    title: 'Time Tracking',
    path: '/time-tracking',
    icon: Clock,
    badge: 'Live',
    badgeVariant: 'violet',
  },
  {
    title: 'My Projects',
    path: '/projects',
    icon: FolderKanban,
    badge: null,
  },
  {
    title: 'Productivity Reports',
    path: '/reports',
    icon: BarChart3,
    badge: null,
  },
  {
    title: 'Settings',
    path: '/settings',
    icon: Settings,
    badge: null,
  },
];
