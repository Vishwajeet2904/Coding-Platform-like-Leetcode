import { useState } from 'react';
import { NavLink } from 'react-router';
import axiosClient from '../utils/axiosClient';

function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email) return;
    setLoading(true);
    setError('');
    try {
      await axiosClient.post('/user/forgot-password', { emailId: email });
      setSent(true);
    } catch {
      setError('Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#1a1a1a', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '16px' }}>
      <div style={{ width: '100%', maxWidth: '400px' }}>
        <div style={{ textAlign: 'center', marginBottom: '32px' }}>
          <span style={{ fontSize: '28px', fontWeight: '700', color: '#ffa116' }}>{'<'}CodeArena{'>'}</span>
        </div>

        <div style={{ backgroundColor: '#282828', borderRadius: '12px', padding: '32px', border: '1px solid #3a3a3a' }}>
          {!sent ? (
            <>
              <h1 style={{ fontSize: '20px', fontWeight: '600', color: '#eff1f6', marginBottom: '8px', textAlign: 'center' }}>Forgot Password</h1>
              <p style={{ fontSize: '13px', color: '#8d8d8d', textAlign: 'center', marginBottom: '24px' }}>
                Enter your email and we'll send you a reset link.
              </p>

              {error && (
                <div style={{ backgroundColor: '#ff375f20', border: '1px solid #ff375f40', borderRadius: '6px', padding: '10px 14px', marginBottom: '16px', color: '#ff375f', fontSize: '13px' }}>
                  {error}
                </div>
              )}

              <form onSubmit={handleSubmit}>
                <div style={{ marginBottom: '20px' }}>
                  <label style={{ display: 'block', fontSize: '13px', color: '#8d8d8d', marginBottom: '6px' }}>Email</label>
                  <input
                    type="email"
                    placeholder="name@example.com"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    required
                    style={{ width: '100%', padding: '10px 14px', backgroundColor: '#333', border: '1px solid #3a3a3a', borderRadius: '6px', color: '#eff1f6', fontSize: '14px', outline: 'none' }}
                    onFocus={e => e.target.style.borderColor = '#ffa116'}
                    onBlur={e => e.target.style.borderColor = '#3a3a3a'}
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  style={{ width: '100%', padding: '11px', backgroundColor: loading ? '#cc8010' : '#ffa116', border: 'none', borderRadius: '6px', color: '#1a1a1a', fontWeight: '700', fontSize: '14px', cursor: loading ? 'not-allowed' : 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}
                >
                  {loading ? (
                    <>
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ animation: 'spin 1s linear infinite' }}>
                        <path d="M21 12a9 9 0 11-6.219-8.56" />
                      </svg>
                      Sending...
                    </>
                  ) : 'Send Reset Link'}
                </button>
              </form>
            </>
          ) : (
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '48px', marginBottom: '16px' }}>📧</div>
              <h2 style={{ fontSize: '18px', fontWeight: '700', color: '#eff1f6', marginBottom: '8px' }}>Check your email</h2>
              <p style={{ fontSize: '13px', color: '#8d8d8d', lineHeight: '1.6', marginBottom: '24px' }}>
                We sent a password reset link to <strong style={{ color: '#eff1f6' }}>{email}</strong>. It expires in 15 minutes.
              </p>
              <button
                onClick={() => { setSent(false); setEmail(''); }}
                style={{ background: 'none', border: '1px solid #3a3a3a', borderRadius: '6px', color: '#8d8d8d', cursor: 'pointer', padding: '8px 16px', fontSize: '13px' }}
              >
                Try another email
              </button>
            </div>
          )}

          <p style={{ textAlign: 'center', marginTop: '20px', fontSize: '13px', color: '#8d8d8d' }}>
            Remember your password?{' '}
            <NavLink to="/login" style={{ color: '#ffa116', textDecoration: 'none', fontWeight: '500' }}>Sign in</NavLink>
          </p>
        </div>
      </div>
      <style>{`@keyframes spin{from{transform:rotate(0deg)}to{transform:rotate(360deg)}} input::placeholder{color:#555}`}</style>
    </div>
  );
}

export default ForgotPassword;
