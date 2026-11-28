import React from 'react';
import { PanelLeftClose, PanelLeft, X } from 'lucide-react';
import { BrandLogo } from '../Brand/BrandLogo';
import { NavItem } from '../../navigation/NavItem';
import { APP_NAVIGATION } from '../../../data/navigation';
import './Sidebar.css';

export const Sidebar = ({
  collapsed = false,
  onToggleCollapse,
  isMobile = false,
  isOpen = false,
  onCloseMobile,
}) => {
  return (
    <aside
      className={`app-sidebar ${collapsed ? 'sidebar-collapsed' : ''} ${
        isMobile ? 'sidebar-mobile' : ''
      } ${isMobile && isOpen ? 'sidebar-mobile-open' : ''}`}
      aria-label="Sidebar Navigation"
    >
      {/* Brand Header */}
      <div className="sidebar-header">
        <BrandLogo collapsed={collapsed} showTagline={!collapsed} to="/dashboard" />
        
        {isMobile ? (
          <button
            type="button"
            className="sidebar-close-btn"
            onClick={onCloseMobile}
            aria-label="Close sidebar"
          >
            <X size={20} />
          </button>
        ) : (
          <button
            type="button"
            className="sidebar-toggle-btn"
            onClick={onToggleCollapse}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {collapsed ? <PanelLeft size={18} /> : <PanelLeftClose size={18} />}
          </button>
        )}
      </div>

      {/* Nav List */}
      <nav className="sidebar-nav">
        <div className="sidebar-section-label">
          {!collapsed && <span>WORKSPACE</span>}
        </div>
        <ul className="sidebar-menu">
          {APP_NAVIGATION.map((item) => (
            <li key={item.path}>
              <NavItem
                item={item}
                collapsed={collapsed}
                onClick={isMobile ? onCloseMobile : undefined}
              />
            </li>
          ))}
        </ul>
      </nav>

      {/* Sidebar Footer - Single-User Workspace Status */}
      {!collapsed && (
        <div className="sidebar-footer">
          <div className="sidebar-owner-card">
            <div className="owner-card-header">
              <span className="owner-status-dot" aria-hidden="true" />
              <span className="owner-card-title">Private Workspace</span>
            </div>
            <p className="owner-card-text">
              Single-User OS • Active Session
            </p>
          </div>
        </div>
      )}
    </aside>
  );
};
