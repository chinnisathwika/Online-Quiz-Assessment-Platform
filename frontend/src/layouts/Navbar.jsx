import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Trophy, LayoutDashboard, LogOut, Menu, X, User, ShieldCheck } from 'lucide-react';

const Navbar = () => {
  const { user, logout, isAdmin } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navLinkStyle = ({ isActive }) => ({
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    padding: '0.5rem 1rem',
    borderRadius: 'var(--radius-sm)',
    color: isActive ? 'var(--text-primary)' : 'var(--text-secondary)',
    background: isActive ? 'rgba(255, 255, 255, 0.06)' : 'transparent',
    border: '1px solid',
    borderColor: isActive ? 'var(--border-glass)' : 'transparent',
    fontWeight: '500',
    transition: 'var(--transition-fast)'
  });

  return (
    <nav className="glass-panel" style={{
      position: 'sticky',
      top: '1rem',
      margin: '1rem auto',
      width: '95%',
      maxWidth: '1200px',
      zIndex: 100,
      padding: '0.75rem 1.5rem',
      borderRadius: 'var(--radius-md)'
    }}>
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between'
      }}>
        {/* Branding Logo */}
        <Link to="/dashboard" style={{
          display: 'flex',
          alignItems: 'center',
          gap: '0.75rem',
          fontSize: '1.25rem',
          fontWeight: '800',
          fontFamily: 'var(--font-heading)'
        }}>
          <div style={{
            background: 'linear-gradient(135deg, var(--primary) 0%, var(--secondary) 100%)',
            width: '36px',
            height: '36px',
            borderRadius: 'var(--radius-sm)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'white',
            fontWeight: '900',
            boxShadow: '0 4px 10px rgba(99, 102, 241, 0.3)'
          }}>
            Q
          </div>
          <span style={{
            background: 'linear-gradient(to right, #ffffff, #a5b4fc)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent'
          }}>
            Quizify
          </span>
        </Link>

        {/* Desktop Navigation Links */}
        <div style={{
          display: 'none',
          alignItems: 'center',
          gap: '1rem'
        }} className="desktop-nav">
          <NavLink to="/dashboard" style={navLinkStyle}>
            <LayoutDashboard size={18} />
            <span>Dashboard</span>
          </NavLink>
          
          <NavLink to="/leaderboard" style={navLinkStyle}>
            <Trophy size={18} />
            <span>Leaderboard</span>
          </NavLink>

          {isAdmin && (
            <NavLink to="/admin" style={navLinkStyle}>
              <ShieldCheck size={18} color="#f59e0b" />
              <span style={{ color: '#fbbf24' }}>Admin Panel</span>
            </NavLink>
          )}
        </div>

        {/* Profile and Logout Controls */}
        <div style={{
          display: 'none',
          alignItems: 'center',
          gap: '1rem'
        }} className="desktop-nav">
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.75rem',
            background: 'rgba(255, 255, 255, 0.03)',
            padding: '0.35rem 0.85rem',
            borderRadius: 'var(--radius-full)',
            border: '1px solid var(--border-glass)'
          }}>
            <div style={{
              width: '26px',
              height: '26px',
              borderRadius: '50%',
              background: 'var(--primary)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'white',
              fontSize: '0.85rem',
              fontWeight: '700',
              fontFamily: 'var(--font-heading)'
            }}>
              {user?.username ? user.username[0].toUpperCase() : 'U'}
            </div>
            <span style={{ fontSize: '0.9rem', fontWeight: '500' }}>{user?.username}</span>
          </div>

          <button 
            onClick={handleLogout}
            className="btn btn-secondary" 
            style={{ padding: '0.45rem 1rem', fontSize: '0.85rem' }}
          >
            <LogOut size={16} />
            <span>Logout</span>
          </button>
        </div>

        {/* Mobile Menu Toggle */}
        <button 
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          style={{
            display: 'none',
            background: 'transparent',
            border: 'none',
            color: 'var(--text-primary)',
            cursor: 'pointer'
          }} 
          className="mobile-toggle"
        >
          {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="animate-float" style={{
          display: 'none',
          flexDirection: 'column',
          gap: '1rem',
          marginTop: '1.25rem',
          paddingTop: '1.25rem',
          borderTop: '1px solid var(--border-glass)'
        }} className="mobile-nav">
          <NavLink to="/dashboard" style={navLinkStyle} onClick={() => setMobileMenuOpen(false)}>
            <LayoutDashboard size={18} />
            <span>Dashboard</span>
          </NavLink>
          
          <NavLink to="/leaderboard" style={navLinkStyle} onClick={() => setMobileMenuOpen(false)}>
            <Trophy size={18} />
            <span>Leaderboard</span>
          </NavLink>

          {isAdmin && (
            <NavLink to="/admin" style={navLinkStyle} onClick={() => setMobileMenuOpen(false)}>
              <ShieldCheck size={18} color="#f59e0b" />
              <span>Admin Panel</span>
            </NavLink>
          )}

          <div style={{
            height: '1px',
            background: 'var(--border-glass)',
            margin: '0.5rem 0'
          }} />

          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '0 0.5rem'
          }}>
            <span style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>Logged in as: <strong>{user?.username}</strong></span>
            <button 
              onClick={handleLogout}
              className="btn btn-secondary" 
              style={{ padding: '0.4rem 0.85rem', fontSize: '0.8rem' }}
            >
              <LogOut size={14} />
              <span>Logout</span>
            </button>
          </div>
        </div>
      )}

      {/* Embedded CSS for responsive toggle because we are in vanilla CSS */}
      <style dangerouslySetInnerHTML={{ __html: `
        @media (min-width: 768px) {
          .desktop-nav { display: flex !important; }
          .mobile-toggle { display: none !important; }
          .mobile-nav { display: none !important; }
        }
        @media (max-width: 767px) {
          .desktop-nav { display: none !important; }
          .mobile-toggle { display: block !important; }
          .mobile-nav { display: flex !important; }
        }
      `}} />
    </nav>
  );
};

export default Navbar;
