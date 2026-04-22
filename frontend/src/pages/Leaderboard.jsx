import { useEffect, useState } from 'react';
import { NavLink } from 'react-router';
import axiosClient from '../utils/axiosClient';

const medalColor = { 1: '#FFD700', 2: '#C0C0C0', 3: '#CD7F32' };

function Leaderboard() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetch = async () => {
      try {
        const res = await axiosClient.get('/user/leaderboard');
        setUsers(res.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, []);

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#1a1a1a', color: '#eff1f6' }}>
      {/* Navbar */}
      <nav style={{ backgroundColor: '#282828', borderBottom: '1px solid #3a3a3a', padding: '0 24px', height: '56px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <NavLink to="/" style={{ textDecoration: 'none', fontSize: '18px', fontWeight: '700', color: '#ffa116' }}>{'<'}CodeArena{'>'}</NavLink>
        <NavLink to="/" style={{ textDecoration: 'none', fontSize: '13px', color: '#8d8d8d', border: '1px solid #3a3a3a', borderRadius: '6px', padding: '5px 12px' }}
          onMouseEnter={e => e.target.style.color = '#eff1f6'}
          onMouseLeave={e => e.target.style.color = '#8d8d8d'}>
          ← Back
        </NavLink>
      </nav>

      <div style={{ maxWidth: '800px', margin: '0 auto', padding: '32px 24px' }}>
        <div style={{ textAlign: 'center', marginBottom: '32px' }}>
          <h1 style={{ fontSize: '28px', fontWeight: '700', marginBottom: '8px' }}>🏆 Leaderboard</h1>
          <p style={{ color: '#8d8d8d', fontSize: '14px' }}>Top coders ranked by points</p>
        </div>

        {/* Top 3 Podium */}
        {!loading && users.length >= 3 && (
          <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'flex-end', gap: '16px', marginBottom: '32px' }}>
            {[users[1], users[0], users[2]].map((u, i) => {
              const rank = i === 0 ? 2 : i === 1 ? 1 : 3;
              const heights = { 1: '120px', 2: '90px', 3: '70px' };
              return (
                <NavLink key={u._id} to={`/profile/${u._id}`} style={{ textDecoration: 'none', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px' }}>
                  <div style={{ width: '48px', height: '48px', borderRadius: '50%', backgroundColor: medalColor[rank], display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '18px', fontWeight: '700', color: '#1a1a1a' }}>
                    {u.firstName[0].toUpperCase()}
                  </div>
                  <span style={{ fontSize: '13px', fontWeight: '600', color: '#eff1f6' }}>{u.firstName}</span>
                  <span style={{ fontSize: '12px', color: '#ffa116', fontWeight: '700' }}>⚡ {u.points}</span>
                  <div style={{ width: '80px', height: heights[rank], backgroundColor: `${medalColor[rank]}20`, border: `1px solid ${medalColor[rank]}40`, borderRadius: '6px 6px 0 0', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '20px' }}>
                    {rank === 1 ? '🥇' : rank === 2 ? '🥈' : '🥉'}
                  </div>
                </NavLink>
              );
            })}
          </div>
        )}

        {/* Full Table */}
        <div style={{ backgroundColor: '#282828', border: '1px solid #3a3a3a', borderRadius: '12px', overflow: 'hidden' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '60px 1fr 100px 100px', padding: '10px 20px', borderBottom: '1px solid #3a3a3a', fontSize: '11px', color: '#8d8d8d', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            <span>Rank</span><span>User</span><span style={{ textAlign: 'right' }}>Solved</span><span style={{ textAlign: 'right' }}>Points</span>
          </div>

          {loading ? (
            <div style={{ display: 'flex', justifyContent: 'center', padding: '48px' }}>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#ffa116" strokeWidth="2" style={{ animation: 'spin 1s linear infinite' }}>
                <path d="M21 12a9 9 0 11-6.219-8.56" />
              </svg>
            </div>
          ) : users.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '48px', color: '#8d8d8d', fontSize: '14px' }}>No users yet</div>
          ) : (
            users.map((u, i) => (
              <NavLink key={u._id} to={`/profile/${u._id}`} style={{ textDecoration: 'none', display: 'grid', gridTemplateColumns: '60px 1fr 100px 100px', padding: '14px 20px', borderBottom: '1px solid #3a3a3a', alignItems: 'center', transition: 'background 0.15s', backgroundColor: 'transparent' }}
                onMouseEnter={e => e.currentTarget.style.backgroundColor = '#333'}
                onMouseLeave={e => e.currentTarget.style.backgroundColor = 'transparent'}>
                <span style={{ fontSize: '14px', fontWeight: '700', color: medalColor[u.rank] || '#8d8d8d' }}>
                  {u.rank <= 3 ? (u.rank === 1 ? '🥇' : u.rank === 2 ? '🥈' : '🥉') : `#${u.rank}`}
                </span>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <div style={{ width: '32px', height: '32px', borderRadius: '50%', backgroundColor: u.rank <= 3 ? medalColor[u.rank] : '#ffa11630', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '13px', fontWeight: '700', color: u.rank <= 3 ? '#1a1a1a' : '#ffa116', flexShrink: 0 }}>
                    {u.firstName[0].toUpperCase()}
                  </div>
                  <span style={{ fontSize: '14px', color: '#eff1f6', fontWeight: '500' }}>{u.firstName} {u.lastName || ''}</span>
                </div>
                <span style={{ fontSize: '14px', color: '#8d8d8d', textAlign: 'right' }}>{u.totalSolved}</span>
                <span style={{ fontSize: '14px', fontWeight: '700', color: '#ffa116', textAlign: 'right' }}>⚡ {u.points}</span>
              </NavLink>
            ))
          )}
        </div>
      </div>

      <style>{`@keyframes spin{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}`}</style>
    </div>
  );
}

export default Leaderboard;
