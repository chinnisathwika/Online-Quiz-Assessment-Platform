import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { api } from '../api/client';
import { Trophy, HelpCircle, CheckCircle2, XCircle, AlertCircle, Clock, ArrowLeft, RefreshCw, Eye } from 'lucide-react';

const SubmissionReview = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  
  const [submission, setSubmission] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notification, setNotification] = useState('');

  // Extract navigation notifications (e.g. auto-submit message) on load
  useEffect(() => {
    if (location.state && location.state.notification) {
      setNotification(location.state.notification);
    }
  }, [location]);

  // Load attempt results
  useEffect(() => {
    const fetchSubmissionDetails = async () => {
      try {
        setLoading(true);
        const data = await api.get(`/submissions/${id}`);
        setSubmission(data);
      } catch (err) {
        console.error('Failed to load submission details:', err);
        setError('Failed to download assessment attempt data.');
      } finally {
        setLoading(false);
      }
    };

    fetchSubmissionDetails();
  }, [id]);

  const formatTime = (secs) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m}m ${s}s`;
  };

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
        <span>Compiling scorecard metrics...</span>
      </div>
    );
  }

  if (error || !submission) {
    return (
      <div style={{ padding: '3rem', textAlign: 'center', maxWidth: '600px', margin: '0 auto' }}>
        <div className="badge badge-danger" style={{ padding: '1.5rem', borderRadius: 'var(--radius-md)' }}>
          <AlertCircle size={24} style={{ margin: '0 auto 0.5rem auto' }} />
          <h3>Error Loading Review</h3>
          <p style={{ marginTop: '0.5rem', fontSize: '0.9rem' }}>{error || 'Submission record could not be fetched.'}</p>
        </div>
        <button onClick={() => navigate('/dashboard')} className="btn btn-secondary" style={{ marginTop: '1.5rem' }}>Back to Dashboard</button>
      </div>
    );
  }

  // Score stats
  const quiz = submission.quizId;
  const marksPerQuestion = quiz?.marksPerQuestion || 1;
  const maxPossibleScore = submission.totalQuestions * marksPerQuestion;
  const scorePct = maxPossibleScore > 0 ? Math.round((submission.score / maxPossibleScore) * 100) : 0;
  
  // Custom rank badges
  let statusColor = 'var(--text-secondary)';
  let ratingText = 'Pass';
  let badgeClass = 'badge-primary';

  if (scorePct >= 90) {
    statusColor = 'var(--success)';
    ratingText = 'Excellent (90%+)';
    badgeClass = 'badge-success';
  } else if (scorePct >= 70) {
    statusColor = 'var(--primary)';
    ratingText = 'Proficient (70%+)';
    badgeClass = 'badge-primary';
  } else if (scorePct >= 50) {
    statusColor = 'var(--accent)';
    ratingText = 'Average (50%+)';
    badgeClass = 'badge-warning';
  } else {
    statusColor = 'var(--danger)';
    ratingText = 'Needs Work (<50%)';
    badgeClass = 'badge-danger';
  }

  return (
    <div style={{ animation: 'floatUp 0.6s ease-out' }}>
      
      {/* Return button controls */}
      <button 
        onClick={() => navigate('/dashboard')} 
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '0.45rem',
          color: 'var(--text-secondary)',
          background: 'transparent',
          border: 'none',
          cursor: 'pointer',
          marginBottom: '1.5rem',
          fontSize: '0.95rem'
        }}
        onMouseOver={(e) => e.target.style.color = 'var(--text-primary)'}
        onMouseOut={(e) => e.target.style.color = 'var(--text-secondary)'}
      >
        <ArrowLeft size={16} />
        <span>Return to Dashboard</span>
      </button>

      {/* Auto-submit or completion prompt banners */}
      {notification && (
        <div className="badge badge-warning" style={{
          display: 'flex',
          alignItems: 'center',
          gap: '0.5rem',
          width: '100%',
          padding: '1rem',
          marginBottom: '2rem',
          borderRadius: 'var(--radius-sm)',
          fontSize: '0.95rem',
          color: '#fbbf24'
        }}>
          <AlertCircle size={18} />
          <span>{notification}</span>
        </div>
      )}

      {/* Core Score Summary Hero Box */}
      <div className="glass-panel" style={{
        padding: '2.5rem',
        borderRadius: 'var(--radius-lg)',
        marginBottom: '2rem',
        display: 'grid',
        gridTemplateColumns: '2fr 1fr',
        gap: '2rem',
        backgroundImage: 'radial-gradient(ellipse at bottom right, rgba(99, 102, 241, 0.08) 0%, transparent 60%)'
      }} className="review-hero">
        
        {/* Statistics block */}
        <div>
          <span className={`badge ${badgeClass}`} style={{ marginBottom: '0.75rem' }}>{ratingText}</span>
          <h1 style={{ fontSize: '2rem', fontWeight: '800', marginBottom: '0.5rem' }}>{quiz?.title || 'Unknown Quiz'}</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', lineHeight: '1.5', maxWidth: '600px' }}>
            Excellent job completing this assessment. Take a look at the breakdown below to pinpoint your strengths and identify specific questions for correction.
          </p>

          {/* Correct / Incorrect stats boxes */}
          <div style={{
            display: 'flex',
            gap: '1.5rem',
            marginTop: '2rem',
            flexWrap: 'wrap'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <CheckCircle2 size={20} color="var(--success)" />
              <span style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                <strong>{submission.correctAnswersCount}</strong> Correct
              </span>
            </div>
            
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <XCircle size={20} color="var(--danger)" />
              <span style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                <strong>{submission.incorrectAnswersCount}</strong> Incorrect
              </span>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <HelpCircle size={20} color="#fbbf24" />
              <span style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                <strong>{submission.skippedAnswersCount}</strong> Skipped
              </span>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Clock size={20} color="var(--text-muted)" />
              <span style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                Time Taken: <strong>{formatTime(submission.timeTaken)}</strong>
              </span>
            </div>
          </div>
        </div>

        {/* Circular visual score representation */}
        <div style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          borderLeft: '1px solid var(--border-glass)',
          paddingLeft: '2rem'
        }} className="score-circle-container">
          <div style={{
            width: '120px',
            height: '120px',
            borderRadius: '50%',
            border: `6px solid rgba(255, 255, 255, 0.03)`,
            borderTopColor: statusColor,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            background: 'rgba(255, 255, 255, 0.01)',
            boxShadow: `0 0 25px rgba(255,255,255,0.01)`
          }}>
            <span style={{ fontSize: '1.75rem', fontWeight: '900', color: 'white' }}>{submission.score}</span>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Of {maxPossibleScore} pts</span>
          </div>
          <span style={{ color: 'var(--text-secondary)', fontWeight: '700', fontSize: '0.9rem', marginTop: '1rem' }}>
            Grade: {scorePct}%
          </span>
        </div>
      </div>

      {/* Detailed Question review grid */}
      <h2 style={{ fontSize: '1.5rem', fontWeight: '700', marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
        <Eye size={22} style={{ color: 'var(--primary)' }} />
        <span>Performance Breakdown Review</span>
      </h2>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
        {quiz?.questions.map((question, qIdx) => {
          // Get user submission answer matching this question ID
          const submissionAns = submission.answers.find(a => a.questionId === question._id);
          const userChoice = submissionAns ? submissionAns.selectedOption : null;
          const correctChoice = question.correctOption;
          const isCorrect = submissionAns ? submissionAns.isCorrect : false;

          return (
            <div key={question._id} className="glass-panel" style={{
              padding: '2rem',
              borderLeft: `4px solid ${
                userChoice === null 
                  ? '#fbbf24' // Yellow for skipped
                  : isCorrect 
                    ? 'var(--success)' // Green for correct
                    : 'var(--danger)' // Red for incorrect
              }`
            }}>
              {/* Question header */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '1rem', marginBottom: '1.5rem' }}>
                <h3 style={{ fontSize: '1.15rem', fontWeight: '600', lineHeight: '1.5' }}>
                  <span style={{ color: 'var(--text-muted)', marginRight: '0.5rem' }}>{qIdx + 1}.</span>
                  {question.questionText}
                </h3>

                {/* Score indicators */}
                <div>
                  {userChoice === null ? (
                    <span className="badge badge-warning">Skipped</span>
                  ) : isCorrect ? (
                    <span className="badge badge-success">+{marksPerQuestion} pts</span>
                  ) : (
                    <span className="badge badge-danger">
                      {quiz.negativeMarking ? `-${quiz.negativeMarksPerQuestion} penalty` : '0 pts'}
                    </span>
                  )}
                </div>
              </div>

              {/* MCQ Options Display */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginBottom: '1.5rem' }}>
                {question.options.map((option, oIdx) => {
                  const wasChosen = userChoice === oIdx;
                  const wasCorrect = correctChoice === oIdx;

                  let optionBg = 'rgba(255, 255, 255, 0.01)';
                  let optionBorder = '1px solid var(--border-glass)';
                  let optionTextColor = 'var(--text-secondary)';
                  let badge = null;

                  if (wasCorrect) {
                    optionBg = 'rgba(16, 185, 129, 0.08)';
                    optionBorder = '1px solid rgba(16, 185, 129, 0.3)';
                    optionTextColor = 'var(--success)';
                    badge = (
                      <span className="badge badge-success" style={{ fontSize: '0.65rem', padding: '0.15rem 0.5rem', marginLeft: 'auto' }}>
                        Correct Answer
                      </span>
                    );
                  }

                  if (wasChosen && !isCorrect) {
                    optionBg = 'rgba(239, 68, 68, 0.08)';
                    optionBorder = '1px solid rgba(239, 68, 68, 0.3)';
                    optionTextColor = 'var(--danger)';
                    badge = (
                      <span className="badge badge-danger" style={{ fontSize: '0.65rem', padding: '0.15rem 0.5rem', marginLeft: 'auto' }}>
                        Your Choice (Incorrect)
                      </span>
                    );
                  } else if (wasChosen && isCorrect) {
                    badge = (
                      <span className="badge badge-success" style={{ fontSize: '0.65rem', padding: '0.15rem 0.5rem', marginLeft: 'auto' }}>
                        Your Choice (Correct)
                      </span>
                    );
                  }

                  return (
                    <div
                      key={oIdx}
                      style={{
                        padding: '0.85rem 1.25rem',
                        background: optionBg,
                        border: optionBorder,
                        borderRadius: 'var(--radius-sm)',
                        color: optionTextColor,
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.75rem',
                        fontSize: '0.95rem'
                      }}
                    >
                      <div style={{
                        width: '22px',
                        height: '22px',
                        borderRadius: '50%',
                        background: wasCorrect ? 'var(--success)' : wasChosen ? 'var(--danger)' : 'rgba(255, 255, 255, 0.05)',
                        color: wasCorrect || wasChosen ? 'white' : 'var(--text-muted)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '0.75rem',
                        fontWeight: '800'
                      }}>
                        {String.fromCharCode(65 + oIdx)}
                      </div>
                      <span>{option}</span>
                      {badge}
                    </div>
                  );
                })}
              </div>

              {/* Question explanation feedback */}
              {question.explanation && (
                <div className="glass-card" style={{
                  padding: '1rem 1.25rem',
                  borderRadius: 'var(--radius-sm)',
                  display: 'flex',
                  gap: '0.75rem',
                  alignItems: 'flex-start',
                  fontSize: '0.9rem',
                  lineHeight: '1.5',
                  color: 'var(--text-secondary)',
                  background: 'rgba(255, 255, 255, 0.02)'
                }}>
                  <HelpCircle size={18} style={{ color: 'var(--primary)', flexShrink: 0, marginTop: '0.1rem' }} />
                  <div>
                    <strong style={{ color: 'var(--text-primary)', display: 'block', marginBottom: '0.25rem' }}>Explanation:</strong>
                    <span>{question.explanation}</span>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      <style dangerouslySetInnerHTML={{ __html: `
        @media (max-width: 768px) {
          .review-hero {
            grid-template-columns: 1fr !important;
            gap: 1.5rem !important;
          }
          .score-circle-container {
            border-left: none !important;
            padding-left: 0 !important;
            padding-top: 1.5rem !important;
            border-top: 1px solid var(--border-glass) !important;
          }
        }
      `}} />
    </div>
  );
};

export default SubmissionReview;
