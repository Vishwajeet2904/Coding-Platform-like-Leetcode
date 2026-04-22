import { useState, useRef, useEffect } from 'react';
import { useNavigate, NavLink } from 'react-router';
import { useDispatch, useSelector } from 'react-redux';
import axiosClient from '../utils/axiosClient';
import { loginUser } from '../authSlice';
import { clearPendingEmail } from '../authSlice';

function VerifyOTP() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { pendingEmail, isAuthenticated } = useSelector(s => s.auth);
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [resendCooldown, setResendCooldown] = useState(0);
  const [resending, setResending] = useState(false);
  const inputs = useRef([]);

  useEffect(() => {
    if (!pendingEmail) navigate('/signup');
    if (isAuthenticated) navigate('/');
  }, [pendingEmail, isAuthenticated]);

  // Cooldown timer
  useEffect(() => {
    if (resendCooldown > 0) {
      const t = setTimeout(() => setResendCooldown(c => c - 1), 1000);
      return () => clearTimeout(t);
    }
  }, [resendCooldown]);

  const handleChange = (i, val) => {
    if (!/^\d*$/.test(val)) return;
    const newOtp = [...otp];
    newOtp[i] = val.slice(-1);
    setOtp(newOtp);
    setError('');
    if (val && i < 5) inputs.current[i + 1]?.focus();
  };

  const handleKeyDown = (i, e) => {
    if (e.key === 'Backspace' && !otp[i] && i > 0) {
      inputs.current[i - 1]?.focus();
    }
  };

  const handlePaste = (e) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
    if (pasted.length === 6) {
      setOtp(pasted.split(''));
      inputs.current[5]?.focus();
    }
  };

  const handleVerify = async () => {
    const otpStr = otp.join('');
    if (otpStr.length !== 6) return setError('Please enter the complete 6-digit OTP');
    setLoading(true);
    setError('');
    try {
      const res = await axiosClient.post('/user/verify-otp', { emailId: pendingEmail, otp: otpStr });
      dispatch(clearPendingEmail());
      // Manually set auth state since we got user back
      window.location.href = '/';
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid OTP');
      setOtp(['', '', '', '', '', '']);
      inputs.current[0]?.focus();
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    setResending(true);
    setError('');
    try {
      await axiosClient.post('/user/resend-otp', { emailId: pendingEmail });
      setResendCooldown(60);
      setOtp(['', '', '', '', '', '']);
      inputs.current[0]?.focus();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to resend OTP');
    } finally {
      setResending(false);
    }
  };

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#1a1a1a', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '16px' }}>
      <div style={{ width: '100%', maxWidth: '420px' }}>
        <div style={{ textAlign: 'center', marginBottom: '32px' }}>
          <span style={{ fontSize: '28px', fontWeight: '700', color: '#ffa116' }}>{'<'}CodeArena{'>'}</span>
        </div>

        <div style={{ backgroundColor: '#282828', borderRadius: '12px', padding: '32px', border: '1px solid #3a3a3a', textAlign: 'center' }}>
          <div style={{ fontSize: '48px', marginBottom: '16px' }}>📧</div>
          <h1 style={{ fontSize: '20px', fontWeight: '700', color: '#eff1f6', marginBottom: '8px' }}>Verify your email</h1>
          <p style={{ fontSize: '13px', color: '#8d8d8d', marginBottom: '4px' }}>
            We sent a 6-digit code to
          </p>
          <p style={{ fontSize: '14px', fontWeight: '600', color: '#ffa116', marginBottom: '28px' }}>
            {pendingEmail}
          </p>

          {error && (
            <div style={{ backgroundColor: '#ff375f20', border: '1px solid #ff375f40', borderRadius: '6px', padding: '10px 14px', marginBottom: '20px', color: '#ff375f', fontSize: '13px' }}>
              {error}
            </div>
          )}

          {/* OTP Input Boxes */}
          <div style={{ display: 'flex', gap: '10px', justifyContent: 'center', marginBottom: '28px' }}>
            {otp.map((digit, i) => (
              <input
                key={i}
                ref={el => inputs.current[i] = el}
                type="text"
                inputMode="numeric"
                maxLength={1}
                value={digit}
                onChange={e => handleChange(i, e.target.value)}
                onKeyDown={e => handleKeyDown(i, e)}
                onPaste={handlePaste}
                autoFocus={i === 0}
                style={{
                  width: '48px', height: '56px', textAlign: 'center', fontSize: '22px', fontWeight: '700',
                  backgroundColor: '#1a1a1a', border: `2px solid ${digit ? '#ffa116' : '#3a3a3a'}`,
                  borderRadius: '8px', color: '#eff1f6', outline: 'none', transition: 'border-color 0.15s',
                  fontFamily: 'monospace'
                }}
                onFocus={e => e.target.style.borderColor = '#ffa116'}
                onBlur={e => e.target.style.borderColor = digit ? '#ffa116' : '#3a3a3a'}
              />
            ))}
          </div>

          <button
            onClick={handleVerify}
            disabled={loading || otp.join('').length !== 6}
            style={{ width: '100%', padding: '12px', backgroundColor: loading || otp.join('').length !== 6 ? '#555' : '#ffa116', border: 'none', borderRadius: '8px', color: '#1a1a1a', fontWeight: '700', fontSize: '15px', cursor: loading || otp.join('').length !== 6 ? 'not-allowed' : 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', marginBottom: '20px' }}
          >
            {loading ? (
              <>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ animation: 'spin 1s linear infinite' }}>
                  <path d="M21 12a9 9 0 11-6.219-8.56" />
                </svg>
                Verifying...
              </>
            ) : 'Verify Email'}
          </button>

          <p style={{ fontSize: '13px', color: '#8d8d8d' }}>
            Didn't receive the code?{' '}
            {resendCooldown > 0 ? (
              <span style={{ color: '#555' }}>Resend in {resendCooldown}s</span>
            ) : (
              <button
                onClick={handleResend}
                disabled={resending}
                style={{ background: 'none', border: 'none', color: '#ffa116', cursor: 'pointer', fontSize: '13px', fontWeight: '600', padding: 0 }}
              >
                {resending ? 'Sending...' : 'Resend OTP'}
              </button>
            )}
          </p>

          <p style={{ marginTop: '16px', fontSize: '13px', color: '#555' }}>
            <NavLink to="/signup" onClick={() => dispatch(clearPendingEmail())} style={{ color: '#8d8d8d', textDecoration: 'none' }}>
              ← Back to signup
            </NavLink>
          </p>
        </div>
      </div>
      <style>{`@keyframes spin{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}`}</style>
    </div>
  );
}

export default VerifyOTP;
