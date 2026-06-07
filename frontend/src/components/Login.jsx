import React, { useState } from 'react';
import { Mail, Lock, User, Eye, EyeOff, Loader, ShieldAlert, Sparkles } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export const Login = () => {
  const { login, register } = useAuth();
  
  // Tab and visibility states
  const [isRegister, setIsRegister] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  
  // Form values
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  
  // UI states
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Validate inputs
  const validateForm = () => {
    if (isRegister && !name.trim()) {
      setError('Name is required.');
      return false;
    }
    if (!email.trim()) {
      setError('Email is required.');
      return false;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email.trim())) {
      setError('Please enter a valid email address.');
      return false;
    }
    if (!password) {
      setError('Password is required.');
      return false;
    }
    if (isRegister && password.length < 8) {
      setError('Password must be at least 8 characters long.');
      return false;
    }
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    
    if (!validateForm()) return;
    
    setLoading(true);
    let result;
    
    if (isRegister) {
      result = await register(name.trim(), email.trim(), password);
    } else {
      result = await login(email.trim(), password);
    }
    
    setLoading(false);
    if (!result.success) {
      setError(result.message);
    }
  };

  const toggleTab = (toRegister) => {
    setIsRegister(toRegister);
    setError('');
    setName('');
    setEmail('');
    setPassword('');
    setShowPassword(false);
  };

  return (
    <div className="login-container">
      <div className="login-card">
        {/* Brand Logo header */}
        <div className="login-brand">
          <div className="brand-logo-glow">
            <svg className="login-brand-icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
              <circle cx="9" cy="7" r="4" />
              <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
              <path d="M16 3.13a4 4 0 0 1 0 7.75" />
            </svg>
          </div>
          <h2>ApexCRM</h2>
          <p className="login-subtitle">Small Business Lead Management</p>
        </div>

        {/* Tabs */}
        <div className="login-tabs">
          <button 
            type="button" 
            className={`login-tab ${!isRegister ? 'active' : ''}`} 
            onClick={() => toggleTab(false)}
          >
            Sign In
          </button>
          <button 
            type="button" 
            className={`login-tab ${isRegister ? 'active' : ''}`} 
            onClick={() => toggleTab(true)}
          >
            Create Account
          </button>
        </div>

        {/* Error Notification */}
        {error && (
          <div className="login-error-box">
            <ShieldAlert size={16} className="error-icon" />
            <span>{error}</span>
          </div>
        )}

        {/* Auth Form */}
        <form onSubmit={handleSubmit} className="login-form">
          {/* Name Field (Registration only) */}
          {isRegister && (
            <div className="login-form-group">
              <label htmlFor="name-input">Full Name</label>
              <div className="input-icon-wrapper">
                <User size={16} className="input-icon" />
                <input
                  id="name-input"
                  type="text"
                  placeholder="Enter your name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  disabled={loading}
                />
              </div>
            </div>
          )}

          {/* Email Field */}
          <div className="login-form-group">
            <label htmlFor="email-input">Email Address</label>
            <div className="input-icon-wrapper">
              <Mail size={16} className="input-icon" />
              <input
                id="email-input"
                type="text"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={loading}
                autoComplete="email"
              />
            </div>
          </div>

          {/* Password Field */}
          <div className="login-form-group">
            <label htmlFor="password-input">Password</label>
            <div className="input-icon-wrapper">
              <Lock size={16} className="input-icon" />
              <input
                id="password-input"
                type={showPassword ? "text" : "password"}
                placeholder={isRegister ? "Minimum 8 characters" : "Enter password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={loading}
                autoComplete="current-password"
              />
              <button
                type="button"
                className="password-toggle-btn"
                onClick={() => setShowPassword(!showPassword)}
                title={showPassword ? "Hide password" : "Show password"}
                tabIndex="-1"
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          {/* Submit Button */}
          <button type="submit" className="btn btn-primary login-submit-btn" disabled={loading}>
            {loading ? (
              <>
                <Loader size={16} className="animate-spin" />
                {isRegister ? 'Creating Account...' : 'Authenticating...'}
              </>
            ) : (
              <>
                {isRegister ? 'Register & Start' : 'Sign In to Dashboard'}
              </>
            )}
          </button>
        </form>

        {/* Security badge footer */}
        <div className="login-footer">
          <Sparkles size={12} style={{ color: 'var(--primary-accent)' }} />
          <span>Secured with JWT Encrypted Sessions</span>
        </div>
      </div>
    </div>
  );
};

export default Login;
