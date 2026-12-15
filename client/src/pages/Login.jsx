import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useLocationContext } from '../context/LocationContext';
import { apiError } from '../api';
import { ErrorMsg } from '../components/Feedback';

export default function Login() {
  const { requestOtp, verifyOtp } = useAuth();
  const { location: savedLocation, promptLocation } = useLocationContext();
  const navigate = useNavigate();
  const routerLocation = useLocation();
  const [identifier, setIdentifier] = useState('');
  const [otpMethod, setOtpMethod] = useState('email');
  const [code, setCode] = useState('');
  const [step, setStep] = useState('identifier'); // identifier | otpMethod | otp
  const [sentTo, setSentTo] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const isEmail = /\S+@\S+\.\S+/.test(identifier.trim());
  const rawDigits = identifier.replace(/\D/g, '');
  const isMobile =
    (rawDigits.length === 10 || (rawDigits.length === 12 && rawDigits.startsWith('91'))) &&
    /^[6-9]\d{9}$/.test(rawDigits.slice(-10));

  const proceedToOtpMethod = async (ev) => {
    ev?.preventDefault();
    setError('');
    const id = identifier.trim();
    if (!isEmail && !isMobile) {
      setError('Enter a valid email address or 10-digit mobile number.');
      return;
    }
    // If it's email, default to email OTP. If mobile, allow choice.
    if (isEmail) {
      setOtpMethod('email');
      setStep('otp');
      await sendCode(null, 'email');
    } else {
      setStep('otpMethod');
    }
  };

  const sendCode = async (ev, methodOverride = null) => {
    ev?.preventDefault();
    setError('');
    const method = methodOverride || otpMethod;
    setLoading(true);
    try {
      const data = await requestOtp({ purpose: 'login', identifier: identifier.trim(), otpMethod: method });
      setSentTo(data.sentTo);
      setStep('otp');
    } catch (err) {
      setError(apiError(err));
    } finally {
      setLoading(false);
    }
  };

  const verify = async (ev) => {
    ev.preventDefault();
    setError('');
    if (!/^\d{6}$/.test(code.trim())) {
      setError('Enter the 6-digit code from your email or SMS.');
      return;
    }
    setLoading(true);
    try {
      const user = await verifyOtp({ purpose: 'login', identifier: identifier.trim(), code: code.trim() });
      if (savedLocation?.status === 'idle') {
        promptLocation({ askNotification: true });
      }
      const from = routerLocation.state?.from;
      navigate(from || (user.role === 'admin' ? '/admin' : '/'), { replace: true });
    } catch (err) {
      setError(apiError(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-card">
      <h2>Welcome back</h2>
      <p className="muted">Log in with your email or mobile number and a one-time code.</p>
      {error && <ErrorMsg message={error} />}

      {step === 'identifier' && (
        <form onSubmit={proceedToOtpMethod} noValidate>
          <label>
            Email or mobile number
            <input
              type="text"
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              placeholder="you@example.com or 98XXXXXXXX"
              autoFocus
            />
          </label>
          <button className="btn btn-block" disabled={loading}>
            {loading ? 'Processing…' : 'Continue'}
          </button>
        </form>
      )}

      {step === 'otpMethod' && (
        <form onSubmit={(ev) => sendCode(ev, otpMethod)} noValidate>
          <p className="muted" style={{ marginBottom: '20px' }}>
            How would you like to receive the verification code?
          </p>
          <div className="otp-method-list">
            <label className={`otp-method-card ${otpMethod === 'email' ? 'selected' : ''}`}>
              <input
                type="radio"
                value="email"
                checked={otpMethod === 'email'}
                onChange={(e) => setOtpMethod(e.target.value)}
              />
              <span>📧 Email</span>
            </label>

            <label className={`otp-method-card ${otpMethod === 'sms' ? 'selected' : ''}`}>
              <input
                type="radio"
                value="sms"
                checked={otpMethod === 'sms'}
                onChange={(e) => setOtpMethod(e.target.value)}
              />
              <div>
                <span>📱 SMS</span>
                <p className="muted small" style={{ margin: '4px 0 0' }}>
                  Code will be sent to +91{rawDigits.slice(-10)}
                </p>
              </div>
            </label>
          </div>

          <button className="btn btn-block" disabled={loading}>
            {loading ? 'Sending code…' : 'Send OTP'}
          </button>

          <div className="auth-alt">
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={() => {
                setStep('identifier');
                setError('');
              }}
              disabled={loading}
            >
              ← Back
            </button>
          </div>
        </form>
      )}

      {step === 'otp' && (
        <form onSubmit={verify} noValidate>
          <p className="muted">
            Enter the 6-digit code sent to <strong>{sentTo}</strong>.
          </p>
          <label>
            One-time code
            <input
              type="text"
              inputMode="numeric"
              value={code}
              onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
              placeholder="123456"
              maxLength={6}
              autoFocus
            />
          </label>
          <button className="btn btn-block" disabled={loading}>
            {loading ? 'Verifying…' : 'Verify & Login'}
          </button>
          <div className="auth-alt">
            <button 
              type="button" 
              className="btn btn-outline btn-sm" 
              onClick={() => sendCode(null, otpMethod)} 
              disabled={loading}
            >
              Resend code
            </button>
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={() => {
                setStep('otpMethod');
                setCode('');
                setError('');
              }}
              disabled={loading}
            >
              Change method
            </button>
          </div>
        </form>
      )}

      <p className="muted">
        No account? <Link to="/register">Register</Link>
      </p>
    </div>
  );
}
