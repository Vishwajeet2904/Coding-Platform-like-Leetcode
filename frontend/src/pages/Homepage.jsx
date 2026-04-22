import { useEffect, useState } from 'react';
import { NavLink } from 'react-router';
import { useDispatch, useSelector } from 'react-redux';
import axiosClient from '../utils/axiosClient';
import { logoutUser } from '../authSlice';

function Homepage() {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const [problems, setProblems] = useState([]);
  const [solvedProblems, setSolvedProblems] = useState([]);
  const [filters, setFilters] = useState({ difficulty: 'all', tag: 'all', status: 'all' });
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [dailyProblem, setDailyProblem] = useState(null);
  const [search, setSearch] = useState('');

  useEffect(() => {
    const fetchProblems = async () => {
      try {
        const { data } = await axiosClient.get('/problem/getAllProblem');
        setProblems(data);
      } catch (error) {
        console.error('Error fetching problems:', error);
      }
    };
    const fetchSolvedProblems = async () => {
      try {
        const { data } = await axiosClient.get('/problem/problemSolvedByUser');
        setSolvedProblems(data);
      } catch (error) {
        console.error('Error fetching solved problems:', error);
      }
    };
    fetchProblems();
    if (user) fetchSolvedProblems();

    // Fetch daily challenge
    axiosClient.get('/problem/daily').then(r => setDailyProblem(r.data)).catch(() => {});
  }, [user]);

  const handleLogout = () => {
    dispatch(logoutUser());
    setSolvedProblems([]);
    setDropdownOpen(false);
  };

  const filteredProblems = problems.filter(problem => {
    const difficultyMatch = filters.difficulty === 'all' || problem.difficulty === filters.difficulty;
    const tagMatch = filters.tag === 'all' || problem.tags === filters.tag;
    const isSolved = solvedProblems.some(sp => sp._id === problem._id);
    const statusMatch = filters.status === 'all' || (filters.status === 'solved' && isSolved);
    const searchMatch = !search || problem.title.toLowerCase().includes(search.toLowerCase());
    return difficultyMatch && tagMatch && statusMatch && searchMatch;
  });

  const solvedCount = problems.filter(p => solvedProblems.some(sp => sp._id === p._id)).length;
  const easyCount = problems.filter(p => p.difficulty === 'easy').length;
  const mediumCount = problems.filter(p => p.difficulty === 'medium').length;
  const hardCount = problems.filter(p => p.difficulty === 'hard').length;

  const difficultyStyle = (d) => {
    const map = { easy: { color: '#00b8a3', bg: '#00b8a315' }, medium: { color: '#ffc01e', bg: '#ffc01e15' }, hard: { color: '#ff375f', bg: '#ff375f15' } };
    return map[d] || { color: '#8d8d8d', bg: '#8d8d8d15' };
  };

  const selectStyle = {
    backgroundColor: '#282828', border: '1px solid #3a3a3a', borderRadius: '6px',
    color: '#eff1f6', padding: '7px 12px', fontSize: '13px', cursor: 'pointer', outline: 'none'
  };

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#1a1a1a', color: '#eff1f6' }}>

      {/* Navbar */}
      <nav style={{ backgroundColor: '#282828', borderBottom: '1px solid #3a3a3a', padding: '0 24px', height: '56px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', position: 'sticky', top: 0, zIndex: 100 }}>
        <NavLink to="/" style={{ textDecoration: 'none', fontSize: '20px', fontWeight: '700', color: '#ffa116' }}>
          {'<'}CodeArena{'>'}
        </NavLink>

        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <NavLink to="/leaderboard" style={{ textDecoration: 'none', fontSize: '13px', color: '#8d8d8d' }}
            onMouseEnter={e => e.target.style.color = '#eff1f6'}
            onMouseLeave={e => e.target.style.color = '#8d8d8d'}>
            🏆 Leaderboard
          </NavLink>

          {/* Streak */}
          {user?.streak > 0 && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '4px', backgroundColor: '#ff375f15', border: '1px solid #ff375f30', borderRadius: '20px', padding: '4px 12px' }}>
              <span style={{ fontSize: '14px' }}>🔥</span>
              <span style={{ fontSize: '13px', fontWeight: '700', color: '#ff375f' }}>{user.streak}</span>
              <span style={{ fontSize: '11px', color: '#8d8d8d' }}>day streak</span>
            </div>
          )}

        <div style={{ position: 'relative' }}>
          <button
            onClick={() => setDropdownOpen(!dropdownOpen)}
            style={{ display: 'flex', alignItems: 'center', gap: '8px', backgroundColor: '#333', border: '1px solid #3a3a3a', borderRadius: '6px', padding: '6px 12px', cursor: 'pointer', color: '#eff1f6', fontSize: '13px' }}
          >
            <NavLink
              to={`/profile/${user?._id}`}
              onClick={e => e.stopPropagation()}
              style={{ textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '8px' }}
            >
              <div style={{ width: '26px', height: '26px', borderRadius: '50%', backgroundColor: '#ffa116', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#1a1a1a', fontWeight: '700', fontSize: '12px' }}>
                {user?.firstName?.[0]?.toUpperCase()}
              </div>
              <span style={{ color: '#eff1f6' }}>{user?.firstName}</span>
            </NavLink>
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M6 9l6 6 6-6" />
            </svg>
          </button>

          {dropdownOpen && (
            <div style={{ position: 'absolute', right: 0, top: '44px', backgroundColor: '#282828', border: '1px solid #3a3a3a', borderRadius: '8px', minWidth: '160px', zIndex: 200, overflow: 'hidden', boxShadow: '0 8px 24px rgba(0,0,0,0.4)' }}>
              <NavLink
                to={`/profile/${user?._id}`}
                onClick={() => setDropdownOpen(false)}
                style={{ display: 'block', padding: '10px 16px', color: '#eff1f6', textDecoration: 'none', fontSize: '13px', borderBottom: '1px solid #3a3a3a' }}
                onMouseEnter={e => e.target.style.backgroundColor = '#333'}
                onMouseLeave={e => e.target.style.backgroundColor = 'transparent'}
              >
                👤 My Profile
              </NavLink>
              {user?.role === 'admin' && (
                <NavLink
                  to="/admin"
                  onClick={() => setDropdownOpen(false)}
                  style={{ display: 'block', padding: '10px 16px', color: '#ffa116', textDecoration: 'none', fontSize: '13px', borderBottom: '1px solid #3a3a3a' }}
                  onMouseEnter={e => e.target.style.backgroundColor = '#333'}
                  onMouseLeave={e => e.target.style.backgroundColor = 'transparent'}
                >
                  ⚙️ Admin Panel
                </NavLink>
              )}
              <button
                onClick={handleLogout}
                style={{ display: 'block', width: '100%', padding: '10px 16px', color: '#ff375f', background: 'none', border: 'none', cursor: 'pointer', fontSize: '13px', textAlign: 'left' }}
                onMouseEnter={e => e.target.style.backgroundColor = '#333'}
                onMouseLeave={e => e.target.style.backgroundColor = 'transparent'}
              >
                Sign out
              </button>
            </div>
          )}
        </div>
        </div>
      </nav>

      <div style={{ maxWidth: '1100px', margin: '0 auto', padding: '32px 24px' }}>

        {/* Daily Challenge */}
        {dailyProblem && (
          <NavLink to={`/problem/${dailyProblem._id}`} style={{ textDecoration: 'none', display: 'block', marginBottom: '24px' }}>
            <div style={{ background: 'linear-gradient(135deg, #ffa11615 0%, #ff375f10 100%)', border: '1px solid #ffa11630', borderRadius: '12px', padding: '16px 20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', transition: 'border-color 0.2s' }}
              onMouseEnter={e => e.currentTarget.style.borderColor = '#ffa116'}
              onMouseLeave={e => e.currentTarget.style.borderColor = '#ffa11630'}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                <span style={{ fontSize: '28px' }}>☀️</span>
                <div>
                  <div style={{ fontSize: '11px', fontWeight: '700', color: '#ffa116', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '4px' }}>Daily Challenge</div>
                  <div style={{ fontSize: '15px', fontWeight: '600', color: '#eff1f6' }}>{dailyProblem.title}</div>
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <span style={{ fontSize: '12px', fontWeight: '600', color: dailyProblem.difficulty === 'easy' ? '#00b8a3' : dailyProblem.difficulty === 'medium' ? '#ffc01e' : '#ff375f', backgroundColor: dailyProblem.difficulty === 'easy' ? '#00b8a315' : dailyProblem.difficulty === 'medium' ? '#ffc01e15' : '#ff375f15', padding: '3px 10px', borderRadius: '12px', textTransform: 'capitalize' }}>
                  {dailyProblem.difficulty}
                </span>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#8d8d8d" strokeWidth="2">
                  <path d="M9 18l6-6-6-6"/>
                </svg>
              </div>
            </div>
          </NavLink>
        )}

        {/* Stats Row */}
        <div style={{ display: 'flex', gap: '12px', marginBottom: '28px', flexWrap: 'wrap' }}>
          {[
            { label: 'Solved', value: solvedCount, total: problems.length, color: '#ffa116' },
            { label: 'Easy', value: easyCount, color: '#00b8a3' },
            { label: 'Medium', value: mediumCount, color: '#ffc01e' },
            { label: 'Hard', value: hardCount, color: '#ff375f' },
          ].map(stat => (
            <div key={stat.label} style={{ backgroundColor: '#282828', border: '1px solid #3a3a3a', borderRadius: '8px', padding: '12px 20px', display: 'flex', alignItems: 'center', gap: '10px' }}>
              <span style={{ fontSize: '20px', fontWeight: '700', color: stat.color }}>{stat.value}</span>
              <span style={{ fontSize: '12px', color: '#8d8d8d' }}>{stat.label}{stat.total ? ` / ${stat.total}` : ''}</span>
            </div>
          ))}
        </div>

        {/* Filter Bar */}
        <div style={{ display: 'flex', gap: '10px', marginBottom: '16px', flexWrap: 'wrap', alignItems: 'center' }}>
          {/* Search */}
          <div style={{ position: 'relative', flex: '1', minWidth: '200px' }}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#8d8d8d" strokeWidth="2" style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }}>
              <circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35"/>
            </svg>
            <input
              type="text"
              placeholder="Search problems..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              style={{ width: '100%', padding: '7px 12px 7px 32px', backgroundColor: '#282828', border: '1px solid #3a3a3a', borderRadius: '6px', color: '#eff1f6', fontSize: '13px', outline: 'none' }}
              onFocus={e => e.target.style.borderColor = '#ffa116'}
              onBlur={e => e.target.style.borderColor = '#3a3a3a'}
            />
          </div>
          <select style={selectStyle} value={filters.status} onChange={e => setFilters({ ...filters, status: e.target.value })}>
            <option value="all">All Problems</option>
            <option value="solved">Solved</option>
          </select>
          <select style={selectStyle} value={filters.difficulty} onChange={e => setFilters({ ...filters, difficulty: e.target.value })}>
            <option value="all">Difficulty</option>
            <option value="easy">Easy</option>
            <option value="medium">Medium</option>
            <option value="hard">Hard</option>
          </select>
          <select style={selectStyle} value={filters.tag} onChange={e => setFilters({ ...filters, tag: e.target.value })}>
            <option value="all">Topic</option>
            <option value="array">Array</option>
            <option value="linkedList">Linked List</option>
            <option value="graph">Graph</option>
            <option value="dp">DP</option>
            <option value="stack">Stack</option>
            <option value="queue">Queue</option>
          </select>
          <span style={{ fontSize: '13px', color: '#8d8d8d', whiteSpace: 'nowrap' }}>
            {filteredProblems.length} problem{filteredProblems.length !== 1 ? 's' : ''}
          </span>
        </div>

        {/* Problem Table */}
        <div style={{ backgroundColor: '#282828', border: '1px solid #3a3a3a', borderRadius: '10px', overflow: 'hidden' }}>
          {/* Table Header */}
          <div style={{ display: 'grid', gridTemplateColumns: '50px 1fr 100px 100px 50px', padding: '10px 20px', borderBottom: '1px solid #3a3a3a', fontSize: '12px', color: '#8d8d8d', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            <span>#</span>
            <span>Title</span>
            <span>Difficulty</span>
            <span>Topic</span>
            <span></span>
          </div>

          {/* Rows */}
          {filteredProblems.length === 0 ? (
            <div style={{ padding: '48px', textAlign: 'center', color: '#8d8d8d', fontSize: '14px' }}>
              No problems match your filters
            </div>
          ) : (
            filteredProblems.map((problem, index) => {
              const isSolved = solvedProblems.some(sp => sp._id === problem._id);
              const diff = difficultyStyle(problem.difficulty);
              return (
                <div
                  key={problem._id}
                  style={{ display: 'grid', gridTemplateColumns: '50px 1fr 100px 100px 50px', padding: '14px 20px', borderBottom: '1px solid #3a3a3a', alignItems: 'center', transition: 'background-color 0.15s', backgroundColor: index % 2 === 0 ? 'transparent' : '#2e2e2e' }}
                  onMouseEnter={e => e.currentTarget.style.backgroundColor = '#333'}
                  onMouseLeave={e => e.currentTarget.style.backgroundColor = index % 2 === 0 ? 'transparent' : '#2e2e2e'}
                >
                  <span style={{ fontSize: '13px', color: '#8d8d8d' }}>{index + 1}</span>
                  <NavLink
                    to={`/problem/${problem._id}`}
                    style={{ textDecoration: 'none', color: '#eff1f6', fontSize: '14px', fontWeight: '500' }}
                    onMouseEnter={e => e.target.style.color = '#ffa116'}
                    onMouseLeave={e => e.target.style.color = '#eff1f6'}
                  >
                    {problem.title}
                  </NavLink>
                  <span style={{ fontSize: '12px', fontWeight: '600', color: diff.color, backgroundColor: diff.bg, padding: '3px 10px', borderRadius: '12px', display: 'inline-block', textTransform: 'capitalize' }}>
                    {problem.difficulty}
                  </span>
                  <span style={{ fontSize: '12px', color: '#8d8d8d', backgroundColor: '#33333380', padding: '3px 10px', borderRadius: '12px', display: 'inline-block' }}>
                    {problem.tags}
                  </span>
                  <span>
                    {isSolved && (
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#00b8a3" strokeWidth="2.5">
                        <path d="M20 6L9 17l-5-5" />
                      </svg>
                    )}
                  </span>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Close dropdown on outside click */}
      {dropdownOpen && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 99 }} onClick={() => setDropdownOpen(false)} />
      )}
    </div>
  );
}

export default Homepage;
