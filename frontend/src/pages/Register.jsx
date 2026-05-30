import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Mail, Lock, User as UserIcon, AlertTriangle, ArrowRight, Loader, GraduationCap, Shield } from 'lucide-react';

const Register = () => {
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('user'); // Default to student
  const [localError, setLocalError] = useState('');
  const { register, loading } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLocalError('');

    if (!username || !email || !password) {
      setLocalError('Please fill in all fields');
      return;
    }

    if (password.length < 6) {
      setLocalError('Password must be at least 6 characters');
      return;
    }

    try {
      await register(username, email, password, role);
      navigate('/dashboard');
    } catch (err) {
      setLocalError(err.message || 'Registration failed. Try a different username/email.');
    }
  };

  return (
    <div className="auth-container" style={{ animation: 'floatUp 0.5s ease-out' }}>
      <div className="glass-panel auth-card" style={{ maxWidth: '480px' }}>
        <div className="auth-header">
          <div style={{
            background: 'linear-gradient(135deg, var(--primary) 0%, var(--secondary) 100%)',
            width: '48px',
            height: '48px',
            borderRadius: 'var(--radius-md)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'white',
            fontWeight: '900',
            fontSize: '1.5rem',
            margin: '0 auto 1rem auto',
            boxShadow: '0 8px 16px rgba(99, 102, 241, 0.4)'
          }}>
            Q
          </div>
          <h1 className="auth-title">Create Account</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Join the ultimate digital assessment environment</p>
        </div>

        {localError && (
          <div className="badge badge-danger" style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            width: '100%',
            padding: '0.75rem 1rem',
            marginBottom: '1.5rem',
            borderRadius: 'var(--radius-sm)',
            fontSize: '0.85rem'
          }}>
            <AlertTriangle size={16} />
            <span>{localError}</span>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          {/* Role selector widget - Extremely intuitive for training reviews! */}
          <div className="input-group" style={{ marginBottom: '1.5rem' }}>
            <label className="input-label">Choose Platform Role</label>
            <div style={{
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gap: '1rem'
            }}>
              <div 
                onClick={() => setRole('user')}
                style={{
                  padding: '0.75rem',
                  border: '1px solid',
                  borderColor: role === 'user' ? 'var(--primary)' : 'var(--border-glass)',
                  borderRadius: 'var(--radius-sm)',
                  background: role === 'user' ? 'var(--primary-glow)' : 'rgba(255, 255, 255, 0.01)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '0.5rem',
                  cursor: 'pointer',
                  fontWeight: '600',
                  color: role === 'user' ? 'var(--text-primary)' : 'var(--text-secondary)',
                  transition: 'var(--transition-fast)'
                }}
              >
                <GraduationCap size={18} />
                <span>Student</span>
              </div>
              
              <div 
                onClick={() => setRole('admin')}
                style={{
                  padding: '0.75rem',
                  border: '1px solid',
                  borderColor: role === 'admin' ? 'var(--primary)' : 'var(--border-glass)',
                  borderRadius: 'var(--radius-sm)',
                  background: role === 'admin' ? 'var(--primary-glow)' : 'rgba(255, 255, 255, 0.01)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '0.5rem',
                  cursor: 'pointer',
                  fontWeight: '600',
                  color: role === 'admin' ? 'var(--text-primary)' : 'var(--text-secondary)',
                  transition: 'var(--transition-fast)'
                }}
              >
                <Shield size={18} />
                <span>Teacher/Admin</span>
              </div>
            </div>
          </div>

          <div className="input-group">
            <label className="input-label" htmlFor="username">Username</label>
            <div style={{ position: 'relative' }}>
              <UserIcon size={18} style={{
                position: 'absolute',
                left: '12px',
                top: '50%',
                transform: 'translateY(-50%)',
                color: 'var(--text-muted)'
              }} />
              <input
                id="username"
                type="text"
                className="input-field"
                placeholder="johndoe"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                style={{ paddingLeft: '40px' }}
                disabled={loading}
              />
            </div>
          </div>

          <div className="input-group">
            <label className="input-label" htmlFor="email">Email Address</label>
            <div style={{ position: 'relative' }}>
              <Mail size={18} style={{
                position: 'absolute',
                left: '12px',
                top: '50%',
                transform: 'translateY(-50%)',
                color: 'var(--text-muted)'
              }} />
              <input
                id="email"
                type="email"
                className="input-field"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                style={{ paddingLeft: '40px' }}
                disabled={loading}
              />
            </div>
          </div>

          <div className="input-group" style={{ marginBottom: '2rem' }}>
            <label className="input-label" htmlFor="password">Password</label>
            <div style={{ position: 'relative' }}>
              <Lock size={18} style={{
                position: 'absolute',
                left: '12px',
                top: '50%',
                transform: 'translateY(-50%)',
                color: 'var(--text-muted)'
              }} />
              <input
                id="password"
                type="password"
                className="input-field"
                placeholder="•••••••• (Min 6 chars)"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                style={{ paddingLeft: '40px' }}
                disabled={loading}
              />
            </div>
          </div>

          <button type="submit" className="btn btn-primary" style={{ width: '100%', height: '48px' }} disabled={loading}>
            {loading ? (
              <Loader size={18} className="animate-spin" style={{ animation: 'spin-slow 1s linear infinite' }} />
            ) : (
              <>
                <span>Create Account</span>
                <ArrowRight size={18} />
              </>
            )}
          </button>
        </form>

        <div style={{
          textAlign: 'center',
          marginTop: '1.75rem',
          fontSize: '0.9rem',
          color: 'var(--text-secondary)'
        }}>
          Already have an account?{' '}
          <Link to="/login" style={{
            color: 'var(--primary)',
            fontWeight: '600',
            transition: 'var(--transition-fast)'
          }} onMouseOver={(e) => e.target.style.color = 'var(--secondary)'} onMouseOut={(e) => e.target.style.color = 'var(--primary)'}>
            Sign in here
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Register;
