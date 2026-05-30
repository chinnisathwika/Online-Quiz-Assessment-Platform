import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { Clock, ChevronLeft, ChevronRight, AlertTriangle, CheckSquare, ListOrdered, Send } from 'lucide-react';

const QuizTake = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  // Core quiz states
  const [quiz, setQuiz] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState({}); // { questionId: selectedOptionIndex }
  
  // Timer States
  const [timeLeft, setTimeLeft] = useState(0); // In seconds
  const [initialTime, setInitialTime] = useState(0);
  const timerRef = useRef(null);

  // Load Quiz on mount
  useEffect(() => {
    const fetchQuiz = async () => {
      try {
        setLoading(true);
        const data = await api.get(`/quizzes/${id}`);
        setQuiz(data);
        
        // Convert minutes to seconds
        const totalSecs = data.duration * 60;
        setTimeLeft(totalSecs);
        setInitialTime(totalSecs);
        
        // Initialize empty selected answers
        const initialAnswers = {};
        data.questions.forEach(q => {
          initialAnswers[q._id] = null; // Unanswered default
        });
        setSelectedAnswers(initialAnswers);
      } catch (err) {
        console.error('Failed to load quiz:', err);
        setError('Failed to download quiz questions. The test might be inactive.');
      } finally {
        setLoading(false);
      }
    };

    fetchQuiz();
  }, [id]);

  // Handle active timer tick
  useEffect(() => {
    if (loading || !quiz || timeLeft <= 0) return;

    timerRef.current = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timerRef.current);
          handleAutoSubmit(); // Trigger auto-submit on countdown completion!
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timerRef.current);
  }, [loading, quiz]);

  // Handle option click
  const handleSelectOption = (questionId, optionIndex) => {
    setSelectedAnswers(prev => ({
      ...prev,
      [questionId]: optionIndex
    }));
  };

  // Convert answers state to backend array format
  const getPayloadAnswers = () => {
    return Object.entries(selectedAnswers).map(([questionId, selectedOption]) => ({
      questionId,
      selectedOption: selectedOption === undefined ? null : selectedOption
    }));
  };

  // Gracefully submit attempt
  const submitQuiz = async (isAuto = false) => {
    try {
      if (timerRef.current) clearInterval(timerRef.current);
      
      const timeSpent = initialTime - timeLeft;
      const formattedAnswers = getPayloadAnswers();

      const submission = await api.post('/submissions', {
        quizId: id,
        answers: formattedAnswers,
        timeTaken: timeSpent
      });

      // Navigate to detailed review screen
      navigate(`/quiz/attempt/${submission._id}`, { 
        state: { 
          notification: isAuto ? "Time limit exceeded! Your quiz was automatically submitted." : "Quiz submitted successfully." 
        } 
      });
    } catch (err) {
      console.error('Submission failed:', err);
      setError('An error occurred while uploading scores. Contact system admin.');
    }
  };

  // Prompted submission handler
  const handleUserSubmit = () => {
    const unansweredCount = getUnansweredCount();
    const confirmMessage = unansweredCount > 0
      ? `You have ${unansweredCount} unanswered question(s). Are you sure you want to submit the assessment?`
      : 'Are you sure you want to complete and submit this assessment?';

    if (window.confirm(confirmMessage)) {
      submitQuiz(false);
    }
  };

  // Auto-submit triggers when timer hits 0
  const handleAutoSubmit = () => {
    submitQuiz(true);
  };

  const getUnansweredCount = () => {
    return Object.values(selectedAnswers).filter(val => val === null).length;
  };

  const getAnsweredCount = () => {
    return Object.values(selectedAnswers).filter(val => val !== null).length;
  };

  // Format seconds as MM:SS
  const formatTimer = () => {
    const mins = Math.floor(timeLeft / 60);
    const secs = timeLeft % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  if (loading) {
    return (
      <div style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '80vh',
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
        <span>Caching secure questions environment...</span>
      </div>
    );
  }

  if (error || !quiz) {
    return (
      <div style={{ padding: '3rem', textAlign: 'center', maxWidth: '600px', margin: '0 auto' }}>
        <div className="badge badge-danger" style={{ padding: '1.5rem', borderRadius: 'var(--radius-md)' }}>
          <AlertTriangle size={24} style={{ margin: '0 auto 0.5rem auto' }} />
          <h3>Error Loading Quiz</h3>
          <p style={{ marginTop: '0.5rem', fontSize: '0.9rem' }}>{error || 'Quiz data could not be retrieved.'}</p>
        </div>
        <button onClick={() => navigate('/dashboard')} className="btn btn-secondary" style={{ marginTop: '1.5rem' }}>Back to Dashboard</button>
      </div>
    );
  }

  // Active question pointers
  const currentQuestion = quiz.questions[currentQuestionIndex];
  const totalQuestions = quiz.questions.length;
  const isTimeCritical = timeLeft / initialTime <= 0.15; // Pulsing alert when time is under 15%

  return (
    <div style={{
      display: 'grid',
      gridTemplateColumns: '3fr 1fr',
      gap: '2rem',
      paddingTop: '1rem',
      animation: 'floatUp 0.6s ease-out'
    }} className="quiz-take-layout">
      
      {/* LEFT COLUMN: Main Quiz taking dashboard */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
        {/* Floating Top Stats Panel */}
        <div className="glass-panel" style={{
          padding: '1.25rem 1.75rem',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center'
        }}>
          <div>
            <h1 style={{ fontSize: '1.35rem', fontWeight: '800' }}>{quiz.title}</h1>
            <div style={{ display: 'flex', gap: '1rem', color: 'var(--text-muted)', fontSize: '0.8rem', marginTop: '0.15rem' }}>
              <span>Question {currentQuestionIndex + 1} of {totalQuestions}</span>
              <span>•</span>
              <span style={{ color: quiz.negativeMarking ? 'var(--danger)' : 'var(--success)' }}>
                {quiz.negativeMarking ? `Negatives penalty active (-${quiz.negativeMarksPerQuestion})` : 'No negative marking'}
              </span>
            </div>
          </div>

          {/* PULSING TIMER ACCENT */}
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.65rem',
            background: isTimeCritical ? 'var(--danger-glow)' : 'rgba(255, 255, 255, 0.03)',
            padding: '0.5rem 1.25rem',
            borderRadius: 'var(--radius-full)',
            border: `1px solid ${isTimeCritical ? 'var(--danger)' : 'var(--border-glass)'}`,
            color: isTimeCritical ? 'var(--danger)' : 'var(--text-primary)',
            animation: isTimeCritical ? 'timerPulse 1.2s infinite' : 'none',
            fontWeight: '800',
            fontFamily: 'var(--font-heading)',
            fontSize: '1.15rem'
          }}>
            <Clock size={20} className={isTimeCritical ? 'animate-pulse' : ''} />
            <span>{formatTimer()}</span>
          </div>
        </div>

        {/* Core Active Question Card */}
        <div className="glass-panel" style={{ padding: '2.5rem', minHeight: '380px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <div>
            {/* Question Text */}
            <h2 style={{
              fontSize: '1.35rem',
              lineHeight: '1.5',
              fontWeight: '600',
              marginBottom: '2rem'
            }}>
              {currentQuestion.questionText}
            </h2>

            {/* Answer Options Grid */}
            <div style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '1rem'
            }}>
              {currentQuestion.options.map((option, index) => {
                const isSelected = selectedAnswers[currentQuestion._id] === index;
                
                return (
                  <button
                    key={index}
                    onClick={() => handleSelectOption(currentQuestion._id, index)}
                    style={{
                      width: '100%',
                      textAlign: 'left',
                      padding: '1.15rem 1.5rem',
                      background: isSelected ? 'var(--primary-glow)' : 'rgba(255, 255, 255, 0.01)',
                      border: '1px solid',
                      borderColor: isSelected ? 'var(--primary)' : 'var(--border-glass)',
                      borderRadius: 'var(--radius-md)',
                      color: isSelected ? 'var(--text-primary)' : 'var(--text-secondary)',
                      cursor: 'pointer',
                      fontSize: '1rem',
                      fontWeight: isSelected ? '600' : '500',
                      transition: 'var(--transition-fast)',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '1rem'
                    }}
                    className="option-btn"
                  >
                    <div style={{
                      width: '26px',
                      height: '26px',
                      borderRadius: '50%',
                      background: isSelected ? 'var(--primary)' : 'rgba(255,255,255,0.05)',
                      border: `1px solid ${isSelected ? 'var(--primary)' : 'var(--border-glass)'}`,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: 'white',
                      fontSize: '0.85rem',
                      fontWeight: '800'
                    }}>
                      {String.fromCharCode(65 + index)} {/* A, B, C, D */}
                    </div>
                    <span>{option}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Navigation Controls Bar */}
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginTop: '3rem',
            paddingTop: '1.5rem',
            borderTop: '1px solid var(--border-glass)'
          }}>
            <button
              onClick={() => setCurrentQuestionIndex(prev => Math.max(0, prev - 1))}
              disabled={currentQuestionIndex === 0}
              className="btn btn-secondary"
              style={{ opacity: currentQuestionIndex === 0 ? 0.4 : 1, cursor: currentQuestionIndex === 0 ? 'not-allowed' : 'pointer' }}
            >
              <ChevronLeft size={18} />
              <span>Previous</span>
            </button>

            {/* Clear option button */}
            {selectedAnswers[currentQuestion._id] !== null && (
              <button 
                onClick={() => handleSelectOption(currentQuestion._id, null)}
                style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', fontSize: '0.85rem', cursor: 'pointer' }}
                onMouseOver={(e) => e.target.style.color = 'var(--text-secondary)'}
                onMouseOut={(e) => e.target.style.color = 'var(--text-muted)'}
              >
                Clear Selected Option
              </button>
            )}

            {currentQuestionIndex < totalQuestions - 1 ? (
              <button
                onClick={() => setCurrentQuestionIndex(prev => Math.min(totalQuestions - 1, prev + 1))}
                className="btn btn-secondary"
              >
                <span>Next</span>
                <ChevronRight size={18} />
              </button>
            ) : (
              <button
                onClick={handleUserSubmit}
                className="btn btn-success"
                style={{ padding: '0.75rem 1.75rem' }}
              >
                <span>Finish & Submit</span>
                <Send size={16} />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* RIGHT COLUMN: Grid Nav Panel & Progress */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
        {/* Statistics progress card */}
        <div className="glass-panel" style={{ padding: '1.5rem' }}>
          <h3 style={{ fontSize: '1rem', fontWeight: '700', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
            <CheckSquare size={16} style={{ color: 'var(--primary)' }} />
            <span>Progress Card</span>
          </h3>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', fontSize: '0.875rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-secondary)' }}>
              <span>Answered:</span>
              <strong style={{ color: 'var(--success)' }}>{getAnsweredCount()}</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-secondary)' }}>
              <span>Skipped/Remaining:</span>
              <strong style={{ color: '#fbbf24' }}>{getUnansweredCount()}</strong>
            </div>
            <div style={{ marginTop: '0.5rem', width: '100%', height: '6px', background: 'rgba(255,255,255,0.05)', borderRadius: 'var(--radius-full)', overflow: 'hidden' }}>
              <div style={{
                height: '100%',
                background: 'linear-gradient(to right, var(--primary), var(--secondary))',
                width: `${(getAnsweredCount() / totalQuestions) * 100}%`,
                transition: 'var(--transition-smooth)'
              }} />
            </div>
          </div>
        </div>

        {/* Questions Jump Grid */}
        <div className="glass-panel" style={{ padding: '1.5rem', flex: 1, display: 'flex', flexDirection: 'column' }}>
          <h3 style={{ fontSize: '1rem', fontWeight: '700', marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
            <ListOrdered size={16} style={{ color: 'var(--secondary)' }} />
            <span>Question Index</span>
          </h3>

          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(42px, 1fr))',
            gap: '0.75rem',
            maxHeight: '300px',
            overflowY: 'auto',
            paddingRight: '0.25rem'
          }} className="jump-grid">
            {quiz.questions.map((q, index) => {
              const isAnswered = selectedAnswers[q._id] !== null;
              const isCurrent = currentQuestionIndex === index;
              
              let borderStyle = '1px solid var(--border-glass)';
              let backgroundStyle = 'rgba(255,255,255,0.01)';
              let colorStyle = 'var(--text-secondary)';

              if (isAnswered) {
                backgroundStyle = 'rgba(99, 102, 241, 0.1)';
                borderStyle = '1px solid rgba(99, 102, 241, 0.3)';
                colorStyle = 'var(--text-primary)';
              }

              if (isCurrent) {
                borderStyle = '2px solid var(--primary)';
                colorStyle = 'white';
                if (!isAnswered) {
                  backgroundStyle = 'rgba(255, 255, 255, 0.05)';
                }
              }

              return (
                <button
                  key={q._id}
                  onClick={() => setCurrentQuestionIndex(index)}
                  style={{
                    height: '42px',
                    borderRadius: 'var(--radius-sm)',
                    background: backgroundStyle,
                    border: borderStyle,
                    color: colorStyle,
                    fontWeight: '700',
                    cursor: 'pointer',
                    fontSize: '0.9rem',
                    fontFamily: 'var(--font-heading)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    transition: 'var(--transition-fast)',
                    boxShadow: isCurrent ? '0 0 10px rgba(99,102,241,0.2)' : 'none'
                  }}
                  onMouseOver={(e) => {
                    if (!isCurrent) e.target.style.borderColor = 'var(--border-glass-hover)';
                  }}
                  onMouseOut={(e) => {
                    if (!isCurrent) e.target.style.borderColor = isAnswered ? 'rgba(99,102,241,0.3)' : 'var(--border-glass)';
                  }}
                >
                  {index + 1}
                </button>
              );
            })}
          </div>

          <div style={{ marginTop: 'auto', paddingTop: '1.5rem' }}>
            <button
              onClick={handleUserSubmit}
              className="btn btn-primary"
              style={{ width: '100%', height: '44px' }}
            >
              <span>Submit Assessment</span>
            </button>
          </div>
        </div>
      </div>

      <style dangerouslySetInnerHTML={{ __html: `
        @media (max-width: 900px) {
          .quiz-take-layout {
            grid-template-columns: 1fr !important;
            gap: 2rem !important;
          }
        }
      `}} />
    </div>
  );
};

export default QuizTake;
