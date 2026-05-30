import React, { useState, useEffect } from 'react';
import { api } from '../api/client';
import { Trophy, Medal, Search, HelpCircle, Loader, Filter, Clock } from 'lucide-react';

const Leaderboard = () => {
  const [quizzes, setQuizzes] = useState([]);
  const [selectedQuizId, setSelectedQuizId] = useState('global'); // 'global' or quiz ID
  const [rankings, setRankings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [error, setError] = useState('');

  // Fetch list of active quizzes for filter dropdown on mount
  useEffect(() => {
    const fetchQuizzes = async () => {
      try {
        const data = await api.get('/quizzes');
        setQuizzes(data);
      } catch (err) {
        console.error('Failed to load quizzes for leaderboard list:', err);
      }
    };
    fetchQuizzes();
  }, []);

  // Fetch ranking list whenever selected filter changes
  useEffect(() => {
    const fetchRankings = async () => {
      try {
        setLoading(true);
        setError('');
        let endpoint = '/leaderboard/global';
        if (selectedQuizId !== 'global') {
          endpoint = `/leaderboard/quiz/${selectedQuizId}`;
        }
        const data = await api.get(endpoint);
        setRankings(data);
      } catch (err) {
        console.error('Failed to load leaderboard rankings:', err);
        setError('Unable to compile ranking leaderboard. Please try again.');
      } finally {
        setLoading(false);
      }
    };
    fetchRankings();
  }, [selectedQuizId]);

  // Filter rankings based on search query
  const filteredRankings = rankings.filter(user => 
    user.username.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Isolate top 3 and runner-ups (ranks 4+)
  const topThree = filteredRankings.slice(0, 3);
  const runnerUps = filteredRankings.slice(3);

  // Position arrangements for visual podium layout: [2nd Place, 1st Place, 3rd Place]
  const podiumOrder = [];
  if (topThree[1]) podiumOrder.push({ ...topThree[1], pos: 2 }); // 2nd
  if (topThree[0]) podiumOrder.push({ ...topThree[0], pos: 1 }); // 1st
  if (topThree[2]) podiumOrder.push({ ...topThree[2], pos: 3 }); // 3rd

  const formatTime = (secs) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m}m ${s}s`;
  };

  return (
    <div style={{ animation: 'floatUp 0.6s ease-out' }}>
      {/* Title & Filter Control Box */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '1rem',
        marginBottom: '2rem'
      }}>
        <div>
          <h1 style={{ fontSize: '2.25rem', fontWeight: '800', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <Trophy size={36} color="#f59e0b" style={{ filter: 'drop-shadow(0 4px 10px rgba(245, 158, 11, 0.4))' }} />
            <span>Leaderboard Rankings</span>
          </h1>
          <p style={{ color: 'var(--text-secondary)', marginTop: '0.25rem' }}>
            Compete with peers, track scores, and rise in ranks!
          </p>
        </div>

        {/* Filters */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
          <div style={{ position: 'relative' }} className="search-box">
            <Search size={18} style={{
              position: 'absolute',
              left: '12px',
              top: '50%',
              transform: 'translateY(-50%)',
              color: 'var(--text-muted)'
            }} />
            <input
              type="text"
              placeholder="Search user..."
              className="input-field"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{ paddingLeft: '38px', width: '220px', height: '42px', fontSize: '0.875rem' }}
            />
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Filter size={18} style={{ color: 'var(--text-muted)' }} />
            <select
              value={selectedQuizId}
              onChange={(e) => setSelectedQuizId(e.target.value)}
              className="input-field"
              style={{
                height: '42px',
                padding: '0 1.5rem 0 1rem',
                fontSize: '0.875rem',
                width: '240px',
                background: 'var(--bg-secondary)',
                cursor: 'pointer'
              }}
            >
              <option value="global">Global standings (Cumulative)</option>
              {quizzes.map(q => (
                <option key={q._id} value={q._id}>{q.title}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {loading ? (
        <div style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          minHeight: '40vh',
          color: 'var(--text-secondary)'
        }}>
          <Loader size={36} className="animate-spin" style={{ animation: 'spin-slow 1s linear infinite', marginBottom: '1rem', color: 'var(--primary)' }} />
          <span>Compiling scores...</span>
        </div>
      ) : filteredRankings.length === 0 ? (
        <div className="glass-panel" style={{ padding: '4rem', textAlign: 'center', color: 'var(--text-secondary)' }}>
          No rankings recorded. Be the first to attempt a quiz and claim rank #1!
        </div>
      ) : (
        <>
          {/* Stunning Podiums View for Top 3 */}
          {podiumOrder.length > 0 && (
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(3, 1fr)',
              alignItems: 'flex-end',
              justifyContent: 'center',
              gap: '1rem',
              maxWidth: '750px',
              margin: '0 auto 3.5rem auto',
              padding: '0 1rem',
              minHeight: '280px'
            }} className="podium-grid">
              
              {podiumOrder.map((user) => {
                // Style variables based on placement (pos: 1st, 2nd, 3rd)
                const isFirst = user.pos === 1;
                const isSecond = user.pos === 2;
                
                const height = isFirst ? '200px' : isSecond ? '150px' : '120px';
                const podiumColor = isFirst 
                  ? 'rgba(245, 158, 11, 0.12)' 
                  : isSecond 
                    ? 'rgba(255, 255, 255, 0.05)' 
                    : 'rgba(217, 119, 6, 0.05)';
                const borderColor = isFirst 
                  ? 'rgba(245, 158, 11, 0.3)' 
                  : isSecond 
                    ? 'rgba(255, 255, 255, 0.12)' 
                    : 'rgba(217, 119, 6, 0.15)';
                const accentColor = isFirst 
                  ? 'var(--accent)' 
                  : isSecond 
                    ? '#cbd5e1' 
                    : '#b45309';

                return (
                  <div key={user._id} style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    order: user.pos === 2 ? 1 : user.pos === 1 ? 2 : 3, // Sort left-middle-right visually
                    animation: 'floatUp 0.6s cubic-bezier(0.34, 1.56, 0.64, 1) forwards'
                  }}>
                    {/* User Avatar & Info */}
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginBottom: '0.75rem', textAlign: 'center' }}>
                      <div style={{
                        position: 'relative',
                        marginBottom: '0.5rem'
                      }}>
                        {isFirst && (
                          <Trophy size={20} fill="#f59e0b" color="#f59e0b" style={{
                            position: 'absolute',
                            top: '-18px',
                            left: '50%',
                            transform: 'translateX(-50%)',
                            filter: 'drop-shadow(0 0 8px rgba(245, 158, 11, 0.6))'
                          }} />
                        )}
                        <div style={{
                          width: isFirst ? '72px' : '60px',
                          height: isFirst ? '72px' : '60px',
                          borderRadius: '50%',
                          background: isFirst ? 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)' : 'var(--primary)',
                          border: `3px solid ${accentColor}`,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          color: 'white',
                          fontSize: isFirst ? '1.5rem' : '1.25rem',
                          fontWeight: '800',
                          fontFamily: 'var(--font-heading)',
                          boxShadow: isFirst ? '0 0 20px rgba(245, 158, 11, 0.3)' : 'none'
                        }}>
                          {user.username[0].toUpperCase()}
                        </div>
                        <div style={{
                          position: 'absolute',
                          bottom: '-4px',
                          right: '-4px',
                          background: accentColor,
                          color: 'white',
                          borderRadius: '50%',
                          width: '24px',
                          height: '24px',
                          fontSize: '0.8rem',
                          fontWeight: '800',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          border: '2px solid var(--bg-primary)'
                        }}>
                          {user.pos}
                        </div>
                      </div>
                      <span style={{ fontSize: '0.95rem', fontWeight: '700', maxWidth: '120px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', display: 'block' }}>
                        {user.username}
                      </span>
                      <span style={{ fontSize: '0.85rem', fontWeight: '800', color: accentColor, marginTop: '0.1rem' }}>
                        {user.totalScore !== undefined ? `${user.totalScore} pts` : `${user.score} pts`}
                      </span>
                    </div>

                    {/* Visual Podium block */}
                    <div className="glass-panel" style={{
                      width: '100%',
                      height: height,
                      background: podiumColor,
                      borderColor: borderColor,
                      borderRadius: 'var(--radius-md) var(--radius-md) 0 0',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      justifyContent: 'center',
                      padding: '1rem',
                      boxShadow: isFirst ? '0 0 30px rgba(99, 102, 241, 0.08)' : 'none'
                    }}>
                      <div style={{ color: 'var(--text-secondary)', fontSize: '0.75rem', textAlign: 'center' }}>
                        {selectedQuizId === 'global' ? (
                          <>
                            <div style={{ fontWeight: '700', color: 'var(--text-primary)' }}>{user.quizzesAttempted} Quiz(zes)</div>
                            <div style={{ marginTop: '0.15rem' }}>{user.accuracyRate}% Accuracy</div>
                          </>
                        ) : (
                          <>
                            <div style={{ fontWeight: '700', color: 'var(--text-primary)' }}>{user.correctAnswersCount}/{user.totalQuestions} Correct</div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.2rem', justifyContent: 'center', marginTop: '0.25rem' }}>
                              <Clock size={12} />
                              <span>{formatTime(user.timeTaken)}</span>
                            </div>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Leaderboard ranks 4+ list table */}
          {runnerUps.length > 0 ? (
            <div className="table-container glass-panel" style={{ padding: '0.5rem', animation: 'floatUp 0.7s ease-out' }}>
              <table>
                <thead>
                  <tr>
                    <th style={{ width: '80px', textAlign: 'center' }}>Rank</th>
                    <th>User</th>
                    {selectedQuizId === 'global' ? (
                      <>
                        <th style={{ textAlign: 'center' }}>Quizzes Attempted</th>
                        <th style={{ textAlign: 'center' }}>Accuracy rate</th>
                        <th style={{ textAlign: 'right' }}>Cumulative Score</th>
                      </>
                    ) : (
                      <>
                        <th style={{ textAlign: 'center' }}>Correct Answers</th>
                        <th style={{ textAlign: 'center' }}>Completion Speed</th>
                        <th style={{ textAlign: 'right' }}>Final Score</th>
                      </>
                    )}
                  </tr>
                </thead>
                <tbody>
                  {runnerUps.map((user, index) => {
                    const rank = index + 4;
                    return (
                      <tr key={user._id}>
                        <td style={{ textAlign: 'center', fontWeight: '800', color: 'var(--text-secondary)' }}>
                          #{rank}
                        </td>
                        <td>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                            <div style={{
                              width: '32px',
                              height: '32px',
                              borderRadius: '50%',
                              background: 'rgba(255, 255, 255, 0.05)',
                              border: '1px solid var(--border-glass)',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              fontSize: '0.85rem',
                              fontWeight: '600',
                              color: 'var(--text-secondary)'
                            }}>
                              {user.username[0].toUpperCase()}
                            </div>
                            <div style={{ display: 'flex', flexDirection: 'column' }}>
                              <span style={{ fontWeight: '600' }}>{user.username}</span>
                              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{user.email}</span>
                            </div>
                          </div>
                        </td>
                        
                        {selectedQuizId === 'global' ? (
                          <>
                            <td style={{ textAlign: 'center', fontWeight: '600' }}>{user.quizzesAttempted}</td>
                            <td style={{ textAlign: 'center' }}>
                              <span className="badge badge-primary">{user.accuracyRate}%</span>
                            </td>
                            <td style={{ textAlign: 'right', fontWeight: '800', color: 'var(--primary)' }}>
                              {user.totalScore} pts
                            </td>
                          </>
                        ) : (
                          <>
                            <td style={{ textAlign: 'center', fontWeight: '600' }}>
                              {user.correctAnswersCount} / {user.totalQuestions}
                            </td>
                            <td style={{ textAlign: 'center' }}>
                              <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
                                <Clock size={14} />
                                <span>{formatTime(user.timeTaken)}</span>
                              </div>
                            </td>
                            <td style={{ textAlign: 'right', fontWeight: '800', color: 'var(--primary)' }}>
                              {user.score} pts
                            </td>
                          </>
                        )}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : podiumOrder.length >= 3 ? (
            <div style={{ textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.9rem', marginTop: '2rem' }}>
              Rankings complete. Only the top 3 users have registered submissions for this filter.
            </div>
          ) : null}
        </>
      )}

      <style dangerouslySetInnerHTML={{ __html: `
        @media (max-width: 600px) {
          .podium-grid {
            grid-template-columns: 1fr !important;
            align-items: center !important;
            gap: 2rem !important;
            min-height: auto !important;
            margin-bottom: 2rem !important;
          }
          .podium-grid > div {
            order: unset !important;
          }
          .podium-grid div[style*="height"] {
            height: 100px !important;
          }
          .search-box input {
            width: 100% !important;
          }
        }
      `}} />
    </div>
  );
};

export default Leaderboard;
