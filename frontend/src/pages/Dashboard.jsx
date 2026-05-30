import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { BookOpen, Award, CheckCircle2, AlertCircle, Clock, FileSpreadsheet, ArrowUpRight, Play, Eye } from 'lucide-react';

const Dashboard = () => {
  const { user } = useAuth();
  const [quizzes, setQuizzes] = useState([]);
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        // Load active quizzes and past user attempts concurrently
        const [quizData, submissionData] = await Promise.all([
          api.get('/quizzes'),
          api.get('/submissions/my')
        ]);
        setQuizzes(quizData);
        setSubmissions(submissionData);
      } catch (err) {
        console.error('Failed to load dashboard data:', err);
        setError('Could not retrieve active assessments. Please try again.');
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  // Compute stats
  const totalAttempts = submissions.length;
  
  const avgScorePercentage = submissions.length > 0 
    ? Math.round(
        submissions.reduce((acc, curr) => {
          const possible = curr.totalQuestions * (curr.quizId?.marksPerQuestion || 1);
          const percent = possible > 0 ? (curr.score / possible) * 100 : 0;
          return acc + percent;
        }, 0) / submissions.length
      )
    : 0;

  const passedAttempts = submissions.filter(s => {
    const possible = s.totalQuestions * (s.quizId?.marksPerQuestion || 1);
    const scorePct = possible > 0 ? (s.score / possible) * 100 : 0;
    return scorePct >= 50; // Standard 50% passing threshold
  }).length;

  if (loading) {
    return (
      <div style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '60vh',
        color: 'var(--text-secondary)'
      }}>
        <div style={{
          width: '50px',
          height: '50px',
          border: '3px solid var(--border-glass)',
          borderTopColor: 'var(--primary)',
          borderRadius: '50%',
          animation: 'spin-slow 1s linear infinite',
          marginBottom: '1rem'
        }} />
        <span>Syncing assessment records...</span>
      </div>
    );
  }

  return (
    <div style={{ animation: 'floatUp 0.6s ease-out' }}>
      {/* Welcome Hero Panel */}
      <div className="glass-panel" style={{
        padding: '2.5rem',
        borderRadius: 'var(--radius-lg)',
        marginBottom: '2rem',
        backgroundImage: 'radial-gradient(ellipse at top right, rgba(99, 102, 241, 0.15) 0%, transparent 60%)',
        position: 'relative',
        overflow: 'hidden'
      }}>
        <div style={{ maxWidth: '650px', position: 'relative', zIndex: 2 }}>
          <span className="badge badge-primary" style={{ marginBottom: '1rem' }}>Student Portal</span>
          <h1 style={{ fontSize: '2.25rem', marginBottom: '0.75rem', fontWeight: '800' }}>
            Hello, <span style={{ color: 'var(--primary)' }}>{user?.username}</span>!
          </h1>
          <p style={{ color: 'var(--text-secondary)', lineHeight: '1.6', fontSize: '1.05rem' }}>
            Welcome to your performance hub. Ready to validate your skills? Browse the available quizzes below, join timed assessments, and review rankings on the leaderboards.
          </p>
        </div>
      </div>

      {error && (
        <div className="badge badge-danger" style={{ width: '100%', padding: '1rem', marginBottom: '2rem', borderRadius: 'var(--radius-sm)' }}>
          <AlertCircle size={16} />
          <span style={{ marginLeft: '0.5rem' }}>{error}</span>
        </div>
      )}

      {/* Numerical Performance Stat Cards */}
      <div className="grid-dashboard">
        {/* Stat 1 */}
        <div className="glass-panel" style={{ padding: '1.5rem', display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
          <div style={{
            width: '48px',
            height: '48px',
            borderRadius: 'var(--radius-sm)',
            background: 'var(--primary-glow)',
            color: 'var(--primary)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}>
            <BookOpen size={24} />
          </div>
          <div>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Quizzes Active</p>
            <h2 style={{ fontSize: '1.75rem', fontWeight: '800', marginTop: '0.15rem' }}>{quizzes.length}</h2>
          </div>
        </div>

        {/* Stat 2 */}
        <div className="glass-panel" style={{ padding: '1.5rem', display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
          <div style={{
            width: '48px',
            height: '48px',
            borderRadius: 'var(--radius-sm)',
            background: 'rgba(139, 92, 246, 0.1)',
            color: 'var(--secondary)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}>
            <Clock size={24} />
          </div>
          <div>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Total Attempts</p>
            <h2 style={{ fontSize: '1.75rem', fontWeight: '800', marginTop: '0.15rem' }}>{totalAttempts}</h2>
          </div>
        </div>

        {/* Stat 3 */}
        <div className="glass-panel" style={{ padding: '1.5rem', display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
          <div style={{
            width: '48px',
            height: '48px',
            borderRadius: 'var(--radius-sm)',
            background: 'var(--success-glow)',
            color: 'var(--success)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}>
            <Award size={24} />
          </div>
          <div>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Avg. Score</p>
            <h2 style={{ fontSize: '1.75rem', fontWeight: '800', marginTop: '0.15rem' }}>{avgScorePercentage}%</h2>
          </div>
        </div>

        {/* Stat 4 */}
        <div className="glass-panel" style={{ padding: '1.5rem', display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
          <div style={{
            width: '48px',
            height: '48px',
            borderRadius: 'var(--radius-sm)',
            background: 'rgba(245, 158, 11, 0.1)',
            color: 'var(--accent)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}>
            <CheckCircle2 size={24} />
          </div>
          <div>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Passing Quizzes</p>
            <h2 style={{ fontSize: '1.75rem', fontWeight: '800', marginTop: '0.15rem' }}>{passedAttempts} / {totalAttempts}</h2>
          </div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '3fr 2fr', gap: '2rem', marginTop: '1rem' }} className="grid-responsive-layout">
        
        {/* Active Quizzes Container */}
        <div>
          <h2 style={{ fontSize: '1.5rem', fontWeight: '700', marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <FileSpreadsheet size={22} style={{ color: 'var(--primary)' }} />
            <span>Available Assessments</span>
          </h2>

          {quizzes.length === 0 ? (
            <div className="glass-panel" style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-secondary)' }}>
              No active quizzes available currently. Check back later or contact your instructor.
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {quizzes.map((quiz) => {
                // Check if user has already attempted this quiz
                const previousAttempt = submissions.find(s => s.quizId?._id === quiz._id);

                return (
                  <div key={quiz._id} className="glass-panel glass-panel-hover" style={{
                    padding: '1.5rem',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center'
                  }}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
                        <h3 style={{ fontSize: '1.2rem', fontWeight: '700' }}>{quiz.title}</h3>
                        {previousAttempt && (
                          <span className="badge badge-success">Completed</span>
                        )}
                        {quiz.negativeMarking && (
                          <span className="badge badge-danger" style={{ fontSize: '0.7rem' }}>Neg. Marking ({quiz.negativeMarksPerQuestion || 0.25})</span>
                        )}
                      </div>
                      
                      <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', maxWidth: '500px' }}>
                        {quiz.description || 'No description provided.'}
                      </p>

                      <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem', color: 'var(--text-muted)', fontSize: '0.825rem', marginTop: '0.25rem' }}>
                        <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                          <Clock size={14} />
                          {quiz.duration} mins
                        </span>
                        <span>•</span>
                        <span>{quiz.marksPerQuestion} mark(s) per question</span>
                      </div>
                    </div>

                    <div>
                      {previousAttempt ? (
                        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                          <div style={{ textAlign: 'right' }}>
                            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Best Score</span>
                            <p style={{ fontWeight: '700', color: 'var(--success)' }}>
                              {previousAttempt.score} pts
                            </p>
                          </div>
                          <button 
                            onClick={() => navigate(`/quiz/attempt/${previousAttempt._id}`)} 
                            className="btn btn-secondary"
                            style={{ padding: '0.5rem 0.85rem', display: 'flex', gap: '0.35rem', fontSize: '0.85rem' }}
                          >
                            <Eye size={16} />
                            <span>Review</span>
                          </button>
                        </div>
                      ) : (
                        <button 
                          onClick={() => navigate(`/quiz/take/${quiz._id}`)} 
                          className="btn btn-primary"
                          style={{ padding: '0.65rem 1.25rem', display: 'flex', gap: '0.5rem' }}
                        >
                          <Play size={16} fill="white" />
                          <span>Start Assessment</span>
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Sidebar History Panel */}
        <div>
          <h2 style={{ fontSize: '1.5rem', fontWeight: '700', marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Award size={22} style={{ color: 'var(--secondary)' }} />
            <span>Recent Attempts</span>
          </h2>

          {submissions.length === 0 ? (
            <div className="glass-panel" style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.95rem' }}>
              No quiz submission history logged yet. Complete a quiz to see achievements here!
            </div>
          ) : (
            <div className="glass-panel" style={{ padding: '1.25rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {submissions.map((sub, index) => {
                const totalPoints = sub.totalQuestions * (sub.quizId?.marksPerQuestion || 1);
                const scorePct = totalPoints > 0 ? Math.round((sub.score / totalPoints) * 100) : 0;
                
                return (
                  <div key={sub._id} style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '0.75rem 0',
                    borderBottom: index < submissions.length - 1 ? '1px solid var(--border-glass)' : 'none'
                  }}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                      <span style={{ fontSize: '0.95rem', fontWeight: '600' }}>
                        {sub.quizId?.title || 'Unknown Quiz'}
                      </span>
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                        {new Date(sub.submittedAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                      <div style={{ textAlign: 'right' }}>
                        <span style={{ fontSize: '0.95rem', fontWeight: '800', color: scorePct >= 50 ? 'var(--success)' : 'var(--danger)' }}>
                          {sub.score} pts
                        </span>
                        <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', display: 'block' }}>
                          ({scorePct}%)
                        </span>
                      </div>
                      
                      <button 
                        onClick={() => navigate(`/quiz/attempt/${sub._id}`)} 
                        style={{
                          background: 'transparent',
                          border: 'none',
                          color: 'var(--primary)',
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          padding: '0.25rem'
                        }}
                      >
                        <ArrowUpRight size={18} />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      <style dangerouslySetInnerHTML={{ __html: `
        @media (max-width: 900px) {
          .grid-responsive-layout {
            grid-template-columns: 1fr !important;
            gap: 2rem !important;
          }
        }
      `}} />
    </div>
  );
};

export default Dashboard;
