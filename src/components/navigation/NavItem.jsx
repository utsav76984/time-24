import React from 'react';
import { NavLink } from 'react-router-dom';
import { Badge } from '../common/Badge/Badge';
import './NavItem.css';

export const NavItem = ({
  item,
  collapsed = false,
  onClick,
}) => {
  const Icon = item.icon;

  return (
    <NavLink
      to={item.path}
      onClick={onClick}
      className={({ isActive }) =>
        `nav-item ${isActive ? 'nav-item-active' : ''} ${
          collapsed ? 'nav-item-collapsed' : ''
        }`
      }
      title={collapsed ? item.title : undefined}
    >
      <span className="nav-item-icon">
        <Icon size={20} strokeWidth={2} />
      </span>

      {!collapsed && (
        <>
          <span className="nav-item-title">{item.title}</span>
          {item.badge && (
            <Badge
              variant={item.badgeVariant || 'neutral'}
              size="sm"
              className="nav-item-badge"
            >
              {item.badge}
            </Badge>
          )}
        </>
      )}
    </NavLink>
  );
};
