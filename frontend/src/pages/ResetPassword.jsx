import { useState } from 'react';
import { useParams, useNavigate, NavLink } from 'react-router';
import axiosClient from '../utils/axiosClient';

function ResetPassword() {
  const { token } = useParams();
  const navigate = useNavigate();
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [showPass, setShowPass] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (password.length < 8) return setError('Password must be at least 8 characters');
    if (password !== confirm) return setError('Passwords do not match');

    setLoading(true);
    try {
      await axiosClient.post(`/user/reset-password/${token}`, { password });
      setSuccess(true);
      setTimeout(() => navigate('/login'), 2500);
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid or expired reset link');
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
          {success ? (
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '48px', marginBottom: '16px' }}>✅</div>
              <h2 style={{ fontSize: '18px', fontWeight: '700', color: '#00b8a3', marginBottom: '8px' }}>Password Reset!</h2>
              <p style={{ fontSize: '13px', color: '#8d8d8d' }}>Redirecting to login...</p>
            </div>
          ) : (
            <>
              <h1 style={{ fontSize: '20px', fontWeight: '600', color: '#eff1f6', marginBottom: '8px', textAlign: 'center' }}>Set New Password</h1>
              <p style={{ fontSize: '13px', color: '#8d8d8d', textAlign: 'center', marginBottom: '24px' }}>
                Enter your new password below.
              </p>

              {error && (
                <div style={{ backgroundColor: '#ff375f20', border: '1px solid #ff375f40', borderRadius: '6px', padding: '10px 14px', marginBottom: '16px', color: '#ff375f', fontSize: '13px' }}>
                  {error}
                </div>
              )}

              <form onSubmit={handleSubmit}>
                <div style={{ marginBottom: '16px' }}>
                  <label style={{ display: 'block', fontSize: '13px', color: '#8d8d8d', marginBottom: '6px' }}>New Password</label>
                  <div style={{ position: 'relative' }}>
                    <input
                      type={showPass ? 'text' : 'password'}
                      placeholder="••••••••"
                      value={password}
                      onChange={e => setPassword(e.target.value)}
                      required
                      style={{ width: '100%', padding: '10px 40px 10px 14px', backgroundColor: '#333', border: '1px solid #3a3a3a', borderRadius: '6px', color: '#eff1f6', fontSize: '14px', outline: 'none' }}
                      onFocus={e => e.target.style.borderColor = '#ffa116'}
                      onBlur={e => e.target.style.borderColor = '#3a3a3a'}
                    />
                    <button type="button" onClick={() => setShowPass(!showPass)} style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: '#8d8d8d' }}>
                      {showPass ? '🙈' : '👁'}
                    </button>
                  </div>
                </div>

                <div style={{ marginBottom: '24px' }}>
                  <label style={{ display: 'block', fontSize: '13px', color: '#8d8d8d', marginBottom: '6px' }}>Confirm Password</label>
                  <input
                    type="password"
                    placeholder="••••••••"
                    value={confirm}
                    onChange={e => setConfirm(e.target.value)}
                    required
                    style={{ width: '100%', padding: '10px 14px', backgroundColor: '#333', border: `1px solid ${confirm && confirm !== password ? '#ff375f' : '#3a3a3a'}`, borderRadius: '6px', color: '#eff1f6', fontSize: '14px', outline: 'none' }}
                    onFocus={e => e.target.style.borderColor = '#ffa116'}
                    onBlur={e => e.target.style.borderColor = confirm && confirm !== password ? '#ff375f' : '#3a3a3a'}
                  />
                  {confirm && confirm !== password && <p style={{ color: '#ff375f', fontSize: '12px', marginTop: '4px' }}>Passwords do not match</p>}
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
                      Resetting...
                    </>
                  ) : 'Reset Password'}
                </button>
              </form>
            </>
          )}

          <p style={{ textAlign: 'center', marginTop: '20px', fontSize: '13px', color: '#8d8d8d' }}>
            <NavLink to="/login" style={{ color: '#ffa116', textDecoration: 'none' }}>← Back to login</NavLink>
          </p>
        </div>
      </div>
      <style>{`@keyframes spin{from{transform:rotate(0deg)}to{transform:rotate(360deg)}} input::placeholder{color:#555}`}</style>
    </div>
  );
}

export default ResetPassword;
