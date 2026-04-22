import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, NavLink } from 'react-router';
import { registerUser } from '../authSlice';

const signupSchema = z.object({
  firstName: z.string().min(3, "Minimum 3 characters required"),
  emailId: z.string().email("Invalid email address"),
  password: z.string().min(8, "Password must be at least 8 characters")
});

function Signup() {
  const [showPassword, setShowPassword] = useState(false);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { isAuthenticated, loading, error } = useSelector((state) => state.auth);
  const { register, handleSubmit, formState: { errors } } = useForm({ resolver: zodResolver(signupSchema) });

  useEffect(() => {
    if (isAuthenticated) navigate('/');
  }, [isAuthenticated, navigate]);

  // Redirect to OTP page when pendingEmail is set
  const { pendingEmail } = useSelector((state) => state.auth);
  useEffect(() => {
    if (pendingEmail) navigate('/verify-otp');
  }, [pendingEmail, navigate]);

  const onSubmit = (data) => dispatch(registerUser(data));

  const inputStyle = (hasError) => ({
    width: '100%', padding: '10px 14px', backgroundColor: '#333333',
    border: `1px solid ${hasError ? '#ff375f' : '#3a3a3a'}`,
    borderRadius: '6px', color: '#eff1f6', fontSize: '14px', outline: 'none'
  });

  const labelStyle = {
    display: 'block', fontSize: '13px', fontWeight: '500', color: '#8d8d8d', marginBottom: '6px'
  };

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#1a1a1a', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '16px' }}>
      <div style={{ width: '100%', maxWidth: '400px' }}>
        {/* Logo */}
        <div style={{ textAlign: 'center', marginBottom: '32px' }}>
          <span style={{ fontSize: '28px', fontWeight: '700', color: '#ffa116' }}>
            {'<'}CodeArena{'>'}
          </span>
        </div>

        {/* Card */}
        <div style={{ backgroundColor: '#282828', borderRadius: '12px', padding: '32px', border: '1px solid #3a3a3a' }}>
          <h1 style={{ fontSize: '20px', fontWeight: '600', color: '#eff1f6', marginBottom: '24px', textAlign: 'center' }}>
            Create your account
          </h1>

          {error && (
            <div style={{ backgroundColor: '#ff375f20', border: '1px solid #ff375f40', borderRadius: '6px', padding: '10px 14px', marginBottom: '16px', color: '#ff375f', fontSize: '14px' }}>
              Registration failed. Email may already be in use.
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)}>
            {/* First Name */}
            <div style={{ marginBottom: '16px' }}>
              <label style={labelStyle}>First Name</label>
              <input
                type="text"
                placeholder="John"
                {...register('firstName')}
                style={inputStyle(errors.firstName)}
                onFocus={e => e.target.style.borderColor = '#ffa116'}
                onBlur={e => e.target.style.borderColor = errors.firstName ? '#ff375f' : '#3a3a3a'}
              />
              {errors.firstName && <p style={{ color: '#ff375f', fontSize: '12px', marginTop: '4px' }}>{errors.firstName.message}</p>}
            </div>

            {/* Email */}
            <div style={{ marginBottom: '16px' }}>
              <label style={labelStyle}>Email</label>
              <input
                type="email"
                placeholder="name@example.com"
                {...register('emailId')}
                style={inputStyle(errors.emailId)}
                onFocus={e => e.target.style.borderColor = '#ffa116'}
                onBlur={e => e.target.style.borderColor = errors.emailId ? '#ff375f' : '#3a3a3a'}
              />
              {errors.emailId && <p style={{ color: '#ff375f', fontSize: '12px', marginTop: '4px' }}>{errors.emailId.message}</p>}
            </div>

            {/* Password */}
            <div style={{ marginBottom: '24px' }}>
              <label style={labelStyle}>Password</label>
              <div style={{ position: 'relative' }}>
                <input
                  type={showPassword ? 'text' : 'password'}
                  placeholder="••••••••"
                  {...register('password')}
                  style={{ ...inputStyle(errors.password), paddingRight: '40px' }}
                  onFocus={e => e.target.style.borderColor = '#ffa116'}
                  onBlur={e => e.target.style.borderColor = errors.password ? '#ff375f' : '#3a3a3a'}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: '#8d8d8d' }}
                >
                  {showPassword ? (
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
                    </svg>
                  ) : (
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                    </svg>
                  )}
                </button>
              </div>
              {errors.password && <p style={{ color: '#ff375f', fontSize: '12px', marginTop: '4px' }}>{errors.password.message}</p>}
            </div>

            <button
              type="submit"
              disabled={loading}
              style={{
                width: '100%', padding: '11px', backgroundColor: loading ? '#cc8010' : '#ffa116',
                color: '#1a1a1a', fontWeight: '600', fontSize: '14px', borderRadius: '6px',
                border: 'none', cursor: loading ? 'not-allowed' : 'pointer',
                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px'
              }}
              onMouseEnter={e => { if (!loading) e.target.style.backgroundColor = '#ffb84d' }}
              onMouseLeave={e => { if (!loading) e.target.style.backgroundColor = '#ffa116' }}
            >
              {loading ? (
                <>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ animation: 'spin 1s linear infinite' }}>
                    <path d="M21 12a9 9 0 11-6.219-8.56" />
                  </svg>
                  Creating account...
                </>
              ) : 'Create Account'}
            </button>
          </form>

          <p style={{ textAlign: 'center', marginTop: '20px', fontSize: '13px', color: '#8d8d8d' }}>
            Already have an account?{' '}
            <NavLink to="/login" style={{ color: '#ffa116', textDecoration: 'none', fontWeight: '500' }}>
              Sign in
            </NavLink>
          </p>
        </div>
      </div>

      <style>{`
        @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
        input::placeholder { color: #555; }
      `}</style>
    </div>
  );
}

export default Signup;
