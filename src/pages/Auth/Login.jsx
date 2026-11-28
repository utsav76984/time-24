import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Eye, EyeOff, ShieldCheck, Sun, Moon, ArrowRight, AlertCircle, KeyRound } from 'lucide-react';
import { BrandLogo } from '../../components/layout/Brand/BrandLogo';
import { Button } from '../../components/common/Button/Button';
import { Badge } from '../../components/common/Badge/Badge';
import { useAuth } from '../../hooks/useAuth';
import { useTheme } from '../../hooks/useTheme';
import './Login.css';

export const Login = () => {
  const { isAuthenticated, login, user } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const location = useLocation();

  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  // Target route to redirect after login (default to /dashboard)
  const from = location.state?.from?.pathname || '/dashboard';

  useEffect(() => {
    if (isAuthenticated) {
      navigate('/dashboard', { replace: true });
    }
  }, [isAuthenticated, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!password.trim()) {
      setError('Please enter your access password or PIN.');
      return;
    }

    setIsLoading(true);
    try {
      await login(password, rememberMe);
      navigate(from, { replace: true });
    } catch (err) {
      setError(err.message || 'Authentication failed. Please check your credentials.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="login-shell">
      {/* Ambient background glow */}
      <div className="login-glow" aria-hidden="true" />

      {/* Top action bar: theme toggle */}
      <header className="login-topbar">
        <BrandLogo showTagline={false} to="/login" />
        <button
          type="button"
          className="login-theme-btn"
          onClick={toggleTheme}
          aria-label={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
        >
          {isDark ? <Sun size={18} /> : <Moon size={18} />}
        </button>
      </header>

      {/* Login Card */}
      <main className="login-card-container">
        <div className="login-card">
          <div className="login-header-group">
            <Badge variant="violet" dot size="sm" className="login-badge-pill">
              Single-User Private Mode
            </Badge>
            <h1 className="login-title">Owner Access</h1>
            <p className="login-subtitle">
              Sign in to your private 24horc productivity workspace.
            </p>
          </div>

          {error && (
            <div className="login-error-banner" role="alert">
              <AlertCircle size={16} className="shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="login-form">
            {/* Owner account display */}
            <div className="login-field">
              <div className="login-label-row">
                <label className="login-label">Authorized Account</label>
                <span className="login-owner-badge">{user?.email || 'owner@24horc.internal'}</span>
              </div>
            </div>

            {/* Password input field */}
            <div className="login-field">
              <div className="login-label-row">
                <label htmlFor="owner-password" className="login-label">
                  Owner Password / PIN
                </label>
              </div>

              <div className="login-input-wrapper">
                <KeyRound size={17} className="login-input-icon" />
                <input
                  id="owner-password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your owner password or PIN"
                  className="login-input"
                  autoFocus
                  autoComplete="current-password"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="login-toggle-pw"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  tabIndex={-1}
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            {/* Remember Me option */}
            <div className="login-options-row">
              <label className="login-remember-label">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="login-checkbox"
                />
                <span>Remember session</span>
              </label>

              <span className="login-session-info font-mono">Encrypted Local</span>
            </div>

            {/* Submit button */}
            <Button
              type="submit"
              variant="primary"
              size="lg"
              fullWidth
              isLoading={isLoading}
              iconRight={ArrowRight}
              className="login-submit-btn"
            >
              Enter Workspace
            </Button>
          </form>

          {/* Security & Private deployment notice */}
          <div className="login-footer-security">
            <ShieldCheck size={16} className="login-security-icon" />
            <span className="login-security-text">
              Private productivity system. Public registration and subscription billing tiers are permanently disabled.
            </span>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Login;
