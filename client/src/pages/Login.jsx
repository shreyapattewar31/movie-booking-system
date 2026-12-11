import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { apiError } from '../api';
import { ErrorMsg } from '../components/Feedback';

export default function Login() {
  const { requestOtp, verifyOtp } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [identifier, setIdentifier] = useState('');
  const [code, setCode] = useState('');
  const [step, setStep] = useState('identifier'); // identifier | otp
  const [sentTo, setSentTo] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const isEmail = /\S+@\S+\.\S+/.test(identifier.trim());

  const sendCode = async (ev) => {
    ev?.preventDefault();
    setError('');
    const id = identifier.trim();
    if (!isEmail && !/^[6-9]\d{9}$/.test(id.replace(/\D/g, '').slice(-10))) {
      setError('Enter a valid email address or 10-digit mobile number.');
      return;
    }
    setLoading(true);
    try {
      const data = await requestOtp({ purpose: 'login', identifier: id });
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
      setError('Enter the 6-digit code from your email.');
      return;
    }
    setLoading(true);
    try {
      const user = await verifyOtp({ purpose: 'login', identifier: identifier.trim(), code: code.trim() });
      const from = location.state?.from;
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
        <form onSubmit={sendCode} noValidate>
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
            {loading ? 'Sending code…' : 'Send OTP'}
          </button>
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
            <button type="button" className="btn btn-outline btn-sm" onClick={sendCode} disabled={loading}>
              Resend code
            </button>
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={() => {
                setStep('identifier');
                setCode('');
                setError('');
              }}
            >
              Change {isEmail ? 'email' : 'number'}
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
