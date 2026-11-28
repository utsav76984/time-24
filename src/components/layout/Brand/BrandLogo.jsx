import React from 'react';
import { Link } from 'react-router-dom';
import { Clock } from 'lucide-react';
import './BrandLogo.css';

export const BrandLogo = ({
  showTagline = false,
  collapsed = false,
  to = '/',
  className = '',
}) => {
  return (
    <Link to={to} className={`brand-logo ${className}`}>
      <div className="brand-icon-wrapper">
        <Clock className="brand-icon" size={22} strokeWidth={2.5} />
        <span className="brand-glow" aria-hidden="true" />
      </div>

      {!collapsed && (
        <div className="brand-text-group">
          <span className="brand-name">
            24<span className="brand-accent">horc</span>
          </span>
          {showTagline && (
            <span className="brand-tagline">Make Every Hour Count.</span>
          )}
        </div>
      )}
    </Link>
  );
};
