import { useState, useEffect } from 'react';
import axiosClient from '../utils/axiosClient';

const statusStyle = (status) => {
  const m = {
    accepted: { color: '#00b8a3', bg: '#00b8a315' },
    wrong: { color: '#ff375f', bg: '#ff375f15' },
    error: { color: '#ffc01e', bg: '#ffc01e15' },
    pending: { color: '#8d8d8d', bg: '#8d8d8d15' }
  };
  return m[status] || m.pending;
};

const formatMemory = (m) => m < 1024 ? `${m} KB` : `${(m / 1024).toFixed(1)} MB`;
const formatDate = (d) => new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });

const SubmissionHistory = ({ problemId }) => {
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    const fetch = async () => {
      try {
        setLoading(true);
        const res = await axiosClient.get(`/problem/submittedProblem/${problemId}`);
        setSubmissions(Array.isArray(res.data) ? res.data : []);
      } catch {
        setError('Failed to load submissions');
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, [problemId]);

  if (loading) return (
    <div style={{ display: 'flex', justifyContent: 'center', padding: '48px' }}>
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#ffa116" strokeWidth="2" style={{ animation: 'spin 1s linear infinite' }}>
        <path d="M21 12a9 9 0 11-6.219-8.56" />
      </svg>
      <style>{`@keyframes spin{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}`}</style>
    </div>
  );

  if (error) return <div style={{ color: '#ff375f', fontSize: '14px', padding: '16px' }}>{error}</div>;

  if (submissions.length === 0) return (
    <div style={{ textAlign: 'center', padding: '48px', color: '#8d8d8d', fontSize: '14px' }}>
      No submissions yet. Submit your solution to see history.
    </div>
  );

  return (
    <div>
      <div style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid #3a3a3a' }}>
              {['Status', 'Language', 'Runtime', 'Memory', 'Passed', 'Date', ''].map(h => (
                <th key={h} style={{ padding: '8px 12px', textAlign: 'left', color: '#8d8d8d', fontWeight: '600', fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {submissions.map((sub, i) => {
              const s = statusStyle(sub.status);
              return (
                <tr key={sub._id} style={{ borderBottom: '1px solid #3a3a3a', transition: 'background 0.15s' }}
                  onMouseEnter={e => e.currentTarget.style.backgroundColor = '#282828'}
                  onMouseLeave={e => e.currentTarget.style.backgroundColor = 'transparent'}>
                  <td style={{ padding: '10px 12px' }}>
                    <span style={{ fontSize: '12px', fontWeight: '600', color: s.color, backgroundColor: s.bg, padding: '3px 8px', borderRadius: '10px', textTransform: 'capitalize' }}>
                      {sub.status}
                    </span>
                  </td>
                  <td style={{ padding: '10px 12px', color: '#eff1f6', fontFamily: 'monospace' }}>{sub.language}</td>
                  <td style={{ padding: '10px 12px', color: '#8d8d8d', fontFamily: 'monospace' }}>{sub.runtime}s</td>
                  <td style={{ padding: '10px 12px', color: '#8d8d8d', fontFamily: 'monospace' }}>{formatMemory(sub.memory)}</td>
                  <td style={{ padding: '10px 12px', color: '#8d8d8d' }}>{sub.testCasesPassed}/{sub.testCasesTotal}</td>
                  <td style={{ padding: '10px 12px', color: '#8d8d8d' }}>{formatDate(sub.createdAt)}</td>
                  <td style={{ padding: '10px 12px' }}>
                    <button onClick={() => setSelected(sub)} style={{ background: 'none', border: '1px solid #3a3a3a', borderRadius: '4px', color: '#8d8d8d', cursor: 'pointer', padding: '3px 10px', fontSize: '12px' }}
                      onMouseEnter={e => { e.target.style.borderColor = '#ffa116'; e.target.style.color = '#ffa116'; }}
                      onMouseLeave={e => { e.target.style.borderColor = '#3a3a3a'; e.target.style.color = '#8d8d8d'; }}>
                      View
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Modal */}
      {selected && (
        <div style={{ position: 'fixed', inset: 0, backgroundColor: '#00000080', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px' }} onClick={() => setSelected(null)}>
          <div style={{ backgroundColor: '#282828', border: '1px solid #3a3a3a', borderRadius: '12px', width: '100%', maxWidth: '800px', maxHeight: '80vh', overflow: 'hidden', display: 'flex', flexDirection: 'column' }} onClick={e => e.stopPropagation()}>
            <div style={{ padding: '16px 20px', borderBottom: '1px solid #3a3a3a', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                <span style={{ fontSize: '14px', fontWeight: '600', color: '#eff1f6' }}>Submission</span>
                <span style={{ fontSize: '12px', fontWeight: '600', color: statusStyle(selected.status).color, backgroundColor: statusStyle(selected.status).bg, padding: '2px 8px', borderRadius: '10px', textTransform: 'capitalize' }}>{selected.status}</span>
                <span style={{ fontSize: '12px', color: '#8d8d8d', fontFamily: 'monospace' }}>{selected.language}</span>
              </div>
              <button onClick={() => setSelected(null)} style={{ background: 'none', border: 'none', color: '#8d8d8d', cursor: 'pointer', fontSize: '18px', lineHeight: 1 }}>×</button>
            </div>
            {selected.errorMessage && (
              <div style={{ padding: '10px 20px', backgroundColor: '#ff375f15', borderBottom: '1px solid #ff375f30', fontSize: '13px', color: '#ff375f', fontFamily: 'monospace' }}>
                {selected.errorMessage}
              </div>
            )}
            <div style={{ flex: 1, overflowY: 'auto' }}>
              <pre style={{ margin: 0, padding: '20px', backgroundColor: '#1e1e1e', fontSize: '13px', color: '#d4d4d4', fontFamily: 'monospace', lineHeight: '1.6' }}>
                <code>{selected.code}</code>
              </pre>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SubmissionHistory;
