import React, { useState, useEffect } from 'react';
import { Outlet } from 'react-router-dom';
import { Sidebar } from '../components/layout/Sidebar/Sidebar';
import { Header } from '../components/layout/Header/Header';
import { useMediaQuery } from '../hooks/useMediaQuery';
import './AppLayout.css';

export const AppLayout = ({ title }) => {
  const isMobile = useMediaQuery('(max-width: 900px)');
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  // Lock body scroll when mobile drawer is open
  useEffect(() => {
    if (isMobile && mobileOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isMobile, mobileOpen]);

  const handleToggleSidebar = () => {
    setCollapsed((prev) => !prev);
  };

  const handleToggleMobileMenu = () => {
    setMobileOpen((prev) => !prev);
  };

  const handleCloseMobile = () => {
    setMobileOpen(false);
  };

  return (
    <div className={`app-shell ${collapsed ? 'shell-collapsed' : ''}`}>
      {/* Mobile Backdrop */}
      {isMobile && mobileOpen && (
        <div
          className="app-backdrop"
          onClick={handleCloseMobile}
          aria-hidden="true"
        />
      )}

      {/* Sidebar Component */}
      <Sidebar
        collapsed={isMobile ? false : collapsed}
        onToggleCollapse={handleToggleSidebar}
        isMobile={isMobile}
        isOpen={mobileOpen}
        onCloseMobile={handleCloseMobile}
      />

      {/* Main Content Area */}
      <div className="app-main-wrapper">
        <Header
          onToggleMobileMenu={handleToggleMobileMenu}
          title={title}
        />

        <main className="app-content-container">
          <Outlet />
        </main>
      </div>
    </div>
  );
};
