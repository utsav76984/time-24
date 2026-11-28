import React from 'react';
import { Link } from 'react-router-dom';
import { Menu, Sun, Moon, LogOut } from 'lucide-react';
import { BrandLogo } from '../Brand/BrandLogo';
import { useTheme } from '../../../hooks/useTheme';
import { useAuth } from '../../../hooks/useAuth';
import { Badge } from '../../common/Badge/Badge';
import './Header.css';

export const Header = ({
  onToggleMobileMenu,
  title = 'Overview',
}) => {
  const { isDark, toggleTheme } = useTheme();
  const { logout, user } = useAuth();

  return (
    <header className="app-header">
      <div className="header-left">
        <button
          type="button"
          className="header-icon-btn mobile-menu-btn"
          onClick={onToggleMobileMenu}
          aria-label="Open mobile menu"
        >
          <Menu size={20} />
        </button>

        {/* 24horc compact logo for mobile header */}
        <div className="header-mobile-brand">
          <BrandLogo collapsed to="/dashboard" />
        </div>

        <div className="header-title-group">
          <h1 className="header-page-title">{title}</h1>
        </div>
      </div>

      <div className="header-right">
        {/* Quick status pill */}
        <div className="header-timer-status">
          <Badge variant="violet" size="sm" dot>
            24h Ready
          </Badge>
        </div>

        {/* Theme Toggle Button */}
        <button
          type="button"
          className="header-icon-btn theme-toggle-btn"
          onClick={toggleTheme}
          aria-label={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
        >
          {isDark ? <Sun size={19} /> : <Moon size={19} />}
        </button>

        {/* User Profile Access */}
        <Link
          to="/settings"
          className="header-user-profile"
          title={`Owner: ${user?.name || 'Workspace Owner'} (Tap to open Settings)`}
          aria-label="Open Profile and Settings"
        >
          <div className="user-avatar">
            24
          </div>
        </Link>

        {/* Sign Out Button */}
        <button
          type="button"
          className="header-icon-btn logout-header-btn"
          onClick={logout}
          aria-label="Sign out of workspace"
          title="Sign out of workspace"
        >
          <LogOut size={18} />
        </button>
      </div>
    </header>
  );
};
