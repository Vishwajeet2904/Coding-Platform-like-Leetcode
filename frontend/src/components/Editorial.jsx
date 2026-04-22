import { useState, useEffect } from 'react';
import axiosClient from '../utils/axiosClient';

const Editorial = ({ problem }) => {
  const [editorial, setEditorial] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    const generate = async () => {
      setLoading(true);
      setError(false);
      try {
        const res = await axiosClient.post('/ai/editorial', {
          title: problem.title,
          description: problem.description,
          difficulty: problem.difficulty,
          tags: problem.tags,
          visibleTestCases: problem.visibleTestCases
        });
        setEditorial(res.data.editorial);
      } catch {
        setError(true);
      } finally {
        setLoading(false);
      }
    };
    generate();
  }, [problem.title]);

  const renderEditorial = (text) => {
    return text.split('\n').map((line, i) => {
      if (line.startsWith('## ')) {
        return <h3 key={i} style={{ fontSize: '15px', fontWeight: '700', color: '#ffa116', marginTop: '20px', marginBottom: '8px' }}>{line.replace('## ', '')}</h3>;
      }
      if (line.includes('**')) {
        const parts = line.split('**');
        return (
          <p key={i} style={{ fontSize: '13px', color: '#d4d4d4', lineHeight: '1.7', marginBottom: '4px' }}>
            {parts.map((part, j) => j % 2 === 1 ? <strong key={j} style={{ color: '#eff1f6' }}>{part}</strong> : part)}
          </p>
        );
      }
      if (line.trim() === '') return <div key={i} style={{ height: '6px' }} />;
      return <p key={i} style={{ fontSize: '13px', color: '#d4d4d4', lineHeight: '1.7', marginBottom: '4px' }}>{line}</p>;
    });
  };

  if (loading) return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '64px 24px', gap: '16px' }}>
      <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#ffa116" strokeWidth="2" style={{ animation: 'spin 1s linear infinite' }}>
        <path d="M21 12a9 9 0 11-6.219-8.56" />
      </svg>
      <span style={{ fontSize: '13px', color: '#8d8d8d' }}>Loading editorial...</span>
      <style>{`@keyframes spin{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}`}</style>
    </div>
  );

  if (error) return (
    <div style={{ textAlign: 'center', padding: '48px', color: '#8d8d8d', fontSize: '14px' }}>
      Failed to load editorial. Please try again.
    </div>
  );

  return (
    <div style={{ backgroundColor: '#282828', border: '1px solid #3a3a3a', borderRadius: '10px', padding: '20px' }}>
      {renderEditorial(editorial)}
    </div>
  );
};

export default Editorial;
