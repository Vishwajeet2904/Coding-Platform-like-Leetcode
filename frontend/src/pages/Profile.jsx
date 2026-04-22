import { useEffect, useState } from 'react';
import { useParams, NavLink, useNavigate } from 'react-router';
import { useDispatch, useSelector } from 'react-redux';
import axiosClient from '../utils/axiosClient';
import { logoutUser } from '../authSlice';

const diffColor = { easy: '#00b8a3', medium: '#ffc01e', hard: '#ff375f' };
const statusColor = { accepted: '#00b8a3', wrong: '#ff375f', error: '#ffc01e', pending: '#8d8d8d' };

// Build last 52 weeks of dates
function toLocalDateStr(d) {
  return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
}

function buildHeatmapDates() {
  const dates = [];
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const start = new Date(today);
  start.setDate(start.getDate() - 363);
  // Align to Sunday
  start.setDate(start.getDate() - start.getDay());
  const cur = new Date(start);
  while (cur <= today) {
    dates.push(toLocalDateStr(cur));
    cur.setDate(cur.getDate() + 1);
  }
  return dates;
}

function getHeatColor(count) {
  if (!count) return '#1e1e1e';
  if (count === 1) return '#ffa11650';
  if (count <= 3) return '#ffa11680';
  if (count <= 6) return '#ffa116bb';
  return '#ffa116';
}

function Profile() {
  const { userId } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { user: currentUser } = useSelector(s => s.auth);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [tooltip, setTooltip] = useState(null);
  const isOwnProfile = currentUser?._id === userId;

  const handleLogout = () => {
    dispatch(logoutUser());
    navigate('/login');
  };

  useEffect(() => {
    const fetch = async () => {
      try {
        const res = await axiosClient.get(`/user/profile/${userId}`);
        setData(res.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, [userId]);

  if (loading) return (
    <div style={{ height: '100vh', backgroundColor: '#1a1a1a', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#ffa116" strokeWidth="2" style={{ animation: 'spin 1s linear infinite' }}>
        <path d="M21 12a9 9 0 11-6.219-8.56" />
      </svg>
      <style>{`@keyframes spin{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}`}</style>
    </div>
  );

  if (!data) return (
    <div style={{ minHeight: '100vh', backgroundColor: '#1a1a1a', color: '#eff1f6', display: 'flex', flexDirection: 'column' }}>
      <nav style={{ backgroundColor: '#282828', borderBottom: '1px solid #3a3a3a', padding: '0 24px', height: '56px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <NavLink to="/" style={{ textDecoration: 'none', fontSize: '18px', fontWeight: '700', color: '#ffa116' }}>{'<'}CodeArena{'>'}</NavLink>
        <NavLink to="/" style={{ textDecoration: 'none', fontSize: '13px', color: '#8d8d8d', border: '1px solid #3a3a3a', borderRadius: '6px', padding: '5px 12px' }}>← Back</NavLink>
      </nav>
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '16px' }}>
        <div style={{ fontSize: '64px' }}>🔍</div>
        <h2 style={{ fontSize: '24px', fontWeight: '700', color: '#eff1f6' }}>User Not Found</h2>
        <p style={{ color: '#8d8d8d', fontSize: '14px' }}>This user doesn't exist or may have been removed.</p>
        <NavLink to="/" style={{ textDecoration: 'none', backgroundColor: '#ffa116', color: '#1a1a1a', padding: '10px 24px', borderRadius: '8px', fontWeight: '600', fontSize: '14px' }}>
          Back to Home
        </NavLink>
      </div>
    </div>
  );

  const { user, recentSubmissions, heatmap } = data;
  const heatmapDates = buildHeatmapDates();
  const totalSubmissions = Object.values(heatmap || {}).reduce((a, b) => a + b, 0);

  // Language stats from recent submissions
  const langStats = recentSubmissions.reduce((acc, sub) => {
    acc[sub.language] = (acc[sub.language] || 0) + 1;
    return acc;
  }, {});

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#1a1a1a', color: '#eff1f6' }}>
      {/* Navbar */}
      <nav style={{ backgroundColor: '#282828', borderBottom: '1px solid #3a3a3a', padding: '0 24px', height: '56px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', position: 'sticky', top: 0, zIndex: 100 }}>
        <NavLink to="/" style={{ textDecoration: 'none', fontSize: '18px', fontWeight: '700', color: '#ffa116' }}>{'<'}CodeArena{'>'}</NavLink>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <NavLink to="/" style={{ textDecoration: 'none', fontSize: '13px', color: '#8d8d8d', padding: '5px 12px', border: '1px solid #3a3a3a', borderRadius: '6px' }}
            onMouseEnter={e => e.target.style.color = '#eff1f6'}
            onMouseLeave={e => e.target.style.color = '#8d8d8d'}>
            Problems
          </NavLink>
          <NavLink to="/leaderboard" style={{ textDecoration: 'none', fontSize: '13px', color: '#8d8d8d', padding: '5px 12px', border: '1px solid #3a3a3a', borderRadius: '6px' }}
            onMouseEnter={e => e.target.style.color = '#eff1f6'}
            onMouseLeave={e => e.target.style.color = '#8d8d8d'}>
            🏆 Leaderboard
          </NavLink>
          {isOwnProfile && currentUser?.role === 'admin' && (
            <NavLink to="/admin" style={{ textDecoration: 'none', fontSize: '13px', color: '#ffa116', padding: '5px 12px', border: '1px solid #ffa11640', borderRadius: '6px' }}>
              ⚙️ Admin
            </NavLink>
          )}
          {isOwnProfile && (
            <button
              onClick={handleLogout}
              style={{ fontSize: '13px', color: '#ff375f', backgroundColor: 'transparent', border: '1px solid #ff375f40', borderRadius: '6px', padding: '5px 12px', cursor: 'pointer' }}
              onMouseEnter={e => { e.target.style.backgroundColor = '#ff375f15'; }}
              onMouseLeave={e => { e.target.style.backgroundColor = 'transparent'; }}
            >
              Sign out
            </button>
          )}
        </div>
      </nav>

      <div style={{ maxWidth: '1000px', margin: '0 auto', padding: '32px 24px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '260px 1fr', gap: '20px', alignItems: 'start' }}>

          {/* ── LEFT COLUMN ── */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>

            {/* User Card */}
            <div style={{ backgroundColor: '#282828', border: '1px solid #3a3a3a', borderRadius: '12px', padding: '24px', textAlign: 'center' }}>
              <div style={{ width: '88px', height: '88px', borderRadius: '50%', backgroundColor: '#ffa116', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px', fontSize: '36px', fontWeight: '800', color: '#1a1a1a' }}>
                {user.firstName[0].toUpperCase()}
              </div>
              <h1 style={{ fontSize: '18px', fontWeight: '700', marginBottom: '4px' }}>{user.firstName} {user.lastName || ''}</h1>
              <p style={{ fontSize: '12px', color: '#8d8d8d', marginBottom: '16px' }}>{user.emailId}</p>

              {/* Badges row */}
              <div style={{ display: 'flex', justifyContent: 'center', gap: '8px', marginBottom: '16px', flexWrap: 'wrap' }}>
                <div style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', backgroundColor: '#ffa11615', border: '1px solid #ffa11640', borderRadius: '20px', padding: '4px 12px' }}>
                  <span>⚡</span>
                  <span style={{ fontSize: '13px', fontWeight: '700', color: '#ffa116' }}>{user.points}</span>
                  <span style={{ fontSize: '11px', color: '#8d8d8d' }}>pts</span>
                </div>
                {user.streak > 0 && (
                  <div style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', backgroundColor: '#ff375f15', border: '1px solid #ff375f40', borderRadius: '20px', padding: '4px 12px' }}>
                    <span>🔥</span>
                    <span style={{ fontSize: '13px', fontWeight: '700', color: '#ff375f' }}>{user.streak}</span>
                    <span style={{ fontSize: '11px', color: '#8d8d8d' }}>streak</span>
                  </div>
                )}
              </div>

              <div style={{ fontSize: '12px', color: '#8d8d8d', borderTop: '1px solid #3a3a3a', paddingTop: '12px' }}>
                Joined {new Date(user.createdAt).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
              </div>
            </div>

            {/* Solved Stats */}
            <div style={{ backgroundColor: '#282828', border: '1px solid #3a3a3a', borderRadius: '12px', padding: '20px' }}>
              <h3 style={{ fontSize: '13px', fontWeight: '600', marginBottom: '16px', color: '#eff1f6' }}>Problems Solved</h3>

              {/* Donut */}
              <div style={{ position: 'relative', width: '120px', height: '120px', margin: '0 auto 20px' }}>
                <svg width="120" height="120" viewBox="0 0 100 100" style={{ transform: 'rotate(-90deg)' }}>
                  <circle cx="50" cy="50" r="40" fill="transparent" stroke="#1e1e1e" strokeWidth="10" />
                  <circle cx="50" cy="50" r="40" fill="transparent" stroke="#ffa116"
                    strokeWidth="10"
                    strokeDasharray={`${Math.min((user.totalSolved / Math.max(user.easySolved + user.mediumSolved + user.hardSolved + 1, 1)) * 251, 251)} 251`}
                    strokeLinecap="round" />
                </svg>
                <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                  <div style={{ fontSize: '24px', fontWeight: '800', color: '#eff1f6', lineHeight: 1 }}>{user.totalSolved}</div>
                  <div style={{ fontSize: '10px', color: '#8d8d8d', marginTop: '2px' }}>Solved</div>
                </div>
              </div>

              {[
                { label: 'Easy', count: user.easySolved, color: '#00b8a3' },
                { label: 'Medium', count: user.mediumSolved, color: '#ffc01e' },
                { label: 'Hard', count: user.hardSolved, color: '#ff375f' },
              ].map(item => (
                <div key={item.label} style={{ marginBottom: '12px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', marginBottom: '5px' }}>
                    <span style={{ color: item.color, fontWeight: '600' }}>{item.label}</span>
                    <span style={{ color: '#eff1f6', fontWeight: '600' }}>{item.count}</span>
                  </div>
                  <div style={{ height: '4px', backgroundColor: '#1e1e1e', borderRadius: '2px', overflow: 'hidden' }}>
                    <div style={{ height: '100%', width: `${Math.min((item.count / Math.max(user.totalSolved, 1)) * 100, 100)}%`, backgroundColor: item.color, borderRadius: '2px', transition: 'width 0.8s ease' }} />
                  </div>
                </div>
              ))}
            </div>

            {/* Languages */}
            {Object.keys(langStats).length > 0 && (
              <div style={{ backgroundColor: '#282828', border: '1px solid #3a3a3a', borderRadius: '12px', padding: '20px' }}>
                <h3 style={{ fontSize: '13px', fontWeight: '600', marginBottom: '14px', color: '#eff1f6' }}>Languages Used</h3>
                {Object.entries(langStats).sort((a, b) => b[1] - a[1]).map(([lang, count]) => (
                  <div key={lang} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '10px' }}>
                    <span style={{ fontSize: '13px', color: '#eff1f6', fontFamily: 'monospace' }}>{lang}</span>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <div style={{ width: '60px', height: '4px', backgroundColor: '#1e1e1e', borderRadius: '2px', overflow: 'hidden' }}>
                        <div style={{ height: '100%', width: `${(count / recentSubmissions.length) * 100}%`, backgroundColor: '#ffa116', borderRadius: '2px' }} />
                      </div>
                      <span style={{ fontSize: '11px', color: '#8d8d8d', minWidth: '20px', textAlign: 'right' }}>{count}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* ── RIGHT COLUMN ── */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>

            {/* Heatmap */}
            <div style={{ backgroundColor: '#282828', border: '1px solid #3a3a3a', borderRadius: '12px', padding: '20px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                <h3 style={{ fontSize: '13px', fontWeight: '600', color: '#eff1f6' }}>
                  {totalSubmissions} submissions in the last year
                </h3>
              </div>

              <div style={{ overflowX: 'auto' }}>
                <div style={{ display: 'flex', gap: '3px', minWidth: 'fit-content' }}>
                  {Array.from({ length: Math.ceil(heatmapDates.length / 7) }).map((_, weekIdx) => (
                    <div key={weekIdx} style={{ display: 'flex', flexDirection: 'column', gap: '3px' }}>
                      {Array.from({ length: 7 }).map((_, dayIdx) => {
                        const dateStr = heatmapDates[weekIdx * 7 + dayIdx];
                        if (!dateStr) return <div key={dayIdx} style={{ width: '11px', height: '11px' }} />;
                        const count = heatmap?.[dateStr] || 0;
                        return (
                          <div
                            key={dayIdx}
                            style={{ width: '11px', height: '11px', borderRadius: '2px', backgroundColor: getHeatColor(count), cursor: count > 0 ? 'pointer' : 'default', position: 'relative' }}
                            onMouseEnter={e => {
                              if (count > 0) setTooltip({ date: dateStr, count, x: e.clientX, y: e.clientY });
                            }}
                            onMouseLeave={() => setTooltip(null)}
                          />
                        );
                      })}
                    </div>
                  ))}
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '4px', marginTop: '10px', justifyContent: 'flex-end' }}>
                <span style={{ fontSize: '10px', color: '#8d8d8d' }}>Less</span>
                {['#1e1e1e', '#ffa11630', '#ffa11660', '#ffa116aa', '#ffa116'].map(c => (
                  <div key={c} style={{ width: '11px', height: '11px', borderRadius: '2px', backgroundColor: c }} />
                ))}
                <span style={{ fontSize: '10px', color: '#8d8d8d' }}>More</span>
              </div>
            </div>

            {/* Recent Submissions */}
            <div style={{ backgroundColor: '#282828', border: '1px solid #3a3a3a', borderRadius: '12px', padding: '20px' }}>
              <h3 style={{ fontSize: '13px', fontWeight: '600', marginBottom: '16px', color: '#eff1f6' }}>Recent Submissions</h3>
              {recentSubmissions.length === 0 ? (
                <p style={{ color: '#8d8d8d', fontSize: '13px', textAlign: 'center', padding: '24px 0' }}>No submissions yet</p>
              ) : (
                recentSubmissions.map((sub, i) => (
                  <div key={sub._id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 0', borderBottom: i < recentSubmissions.length - 1 ? '1px solid #3a3a3a' : 'none' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <div style={{ width: '28px', height: '28px', borderRadius: '6px', backgroundColor: `${statusColor[sub.status] || '#8d8d8d'}20`, display: 'flex', alignItems: 'center', justifyContent: 'center', color: statusColor[sub.status] || '#8d8d8d', fontSize: '13px', fontWeight: '700', flexShrink: 0 }}>
                        {sub.status === 'accepted' ? '✓' : '✗'}
                      </div>
                      <div>
                        <NavLink to={`/problem/${sub.problemId?._id}`} style={{ display: 'block', fontSize: '13px', fontWeight: '500', color: '#eff1f6', textDecoration: 'none' }}
                          onMouseEnter={e => e.target.style.color = '#ffa116'}
                          onMouseLeave={e => e.target.style.color = '#eff1f6'}>
                          {sub.problemId?.title || 'Unknown Problem'}
                        </NavLink>
                        <span style={{ fontSize: '11px', color: '#555' }}>
                          {new Date(sub.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                        </span>
                      </div>
                    </div>
                    <div style={{ textAlign: 'right', flexShrink: 0 }}>
                      <span style={{ display: 'block', fontSize: '12px', fontWeight: '600', color: statusColor[sub.status] || '#8d8d8d', textTransform: 'capitalize' }}>{sub.status}</span>
                      <span style={{ fontSize: '11px', color: '#555', fontFamily: 'monospace' }}>{sub.language}</span>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Solved Problems */}
            {user.problemSolved.length > 0 && (
              <div style={{ backgroundColor: '#282828', border: '1px solid #3a3a3a', borderRadius: '12px', padding: '20px' }}>
                <h3 style={{ fontSize: '13px', fontWeight: '600', marginBottom: '14px', color: '#eff1f6' }}>
                  Solved Problems <span style={{ color: '#8d8d8d', fontWeight: '400' }}>({user.problemSolved.length})</span>
                </h3>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                  {user.problemSolved.map(p => (
                    <NavLink key={p._id} to={`/problem/${p._id}`}
                      style={{ textDecoration: 'none', fontSize: '12px', color: diffColor[p.difficulty] || '#8d8d8d', backgroundColor: `${diffColor[p.difficulty] || '#8d8d8d'}15`, border: `1px solid ${diffColor[p.difficulty] || '#8d8d8d'}30`, padding: '3px 10px', borderRadius: '12px', transition: 'all 0.15s' }}
                      onMouseEnter={e => e.currentTarget.style.backgroundColor = `${diffColor[p.difficulty] || '#8d8d8d'}30`}
                      onMouseLeave={e => e.currentTarget.style.backgroundColor = `${diffColor[p.difficulty] || '#8d8d8d'}15`}>
                      {p.title}
                    </NavLink>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Heatmap Tooltip */}
      {tooltip && (
        <div style={{ position: 'fixed', left: tooltip.x + 10, top: tooltip.y - 40, backgroundColor: '#333', border: '1px solid #3a3a3a', borderRadius: '6px', padding: '6px 10px', fontSize: '12px', color: '#eff1f6', pointerEvents: 'none', zIndex: 9999, whiteSpace: 'nowrap' }}>
          {tooltip.count} submission{tooltip.count !== 1 ? 's' : ''} on {tooltip.date}
        </div>
      )}

      <style>{`@keyframes spin{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}`}</style>
    </div>
  );
}

export default Profile;
