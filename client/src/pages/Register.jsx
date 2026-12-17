import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useLocationContext } from '../context/LocationContext';
import { apiError } from '../api';
import { ErrorMsg } from '../components/Feedback';
import LocationFields from '../components/LocationFields';

export default function Register() {
  const { requestOtp, verifyOtp } = useAuth();
  const { location: savedLocation, promptLocation } = useLocationContext();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', mobile: '', state: '', city: '', pincode: '' });
  const [otpMethod, setOtpMethod] = useState('email'); // 'email' or 'sms'
  const [code, setCode] = useState('');
  const [step, setStep] = useState('details'); // details | otpMethod | otp
  const [sentTo, setSentTo] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const setField = (patch) => setForm((f) => ({ ...f, ...patch }));

  const validate = () => {
    if (!form.name.trim()) return 'Name is required.';
    if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) return 'Enter a valid email address.';
    const digits = form.mobile.replace(/\D/g, '');
    const validMobile =
      (digits.length === 10 || (digits.length === 12 && digits.startsWith('91'))) &&
      /^[6-9]\d{9}$/.test(digits.slice(-10));
    if (!validMobile) {
      return 'Enter a valid 10-digit mobile number.';
    }
    if (form.pincode && !/^[1-9]\d{5}$/.test(form.pincode)) return 'PIN code must be 6 digits.';
    return '';
  };

  const proceedToOtpMethod = async (ev) => {
    ev?.preventDefault();
    setError('');
    const problem = validate();
    if (problem) {
      setError(problem);
      return;
    }
    setStep('otpMethod');
  };

  const sendCode = async (ev) => {
    ev?.preventDefault();
    setError('');
    setLoading(true);
    try {
      const data = await requestOtp({
        purpose: 'register',
        name: form.name.trim(),
        email: form.email.trim(),
        mobile: form.mobile,
        state: form.state,
        city: form.city,
        pincode: form.pincode,
        otpMethod,
      });
      setSentTo(data.sentTo);
      
      // Show warning if SMS was requested but email fallback happened
      if (data.fallbackToEmail && otpMethod === 'sms') {
        setError(`⚠️ SMS delivery failed: ${data.smsError || 'Service unavailable'}. OTP sent to email instead.`);
      }
      
      setStep('otp');
    } catch (err) {
      setError(apiError(err));
      setStep('otpMethod');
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
      await verifyOtp({ purpose: 'register', identifier: form.email.trim(), code: code.trim() });
      if (savedLocation?.status === 'idle') {
        promptLocation({ askNotification: true });
      }
      navigate('/', { replace: true });
    } catch (err) {
      setError(apiError(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-card auth-card-wide">
      <h2>Create your account</h2>
      <p className="muted">No passwords — we verify your email with a one-time code.</p>
      {error && <ErrorMsg message={error} />}

      {step === 'details' && (
        <form onSubmit={proceedToOtpMethod} noValidate>
          <label>
            Full name
            <input
              type="text"
              value={form.name}
              onChange={(e) => setField({ name: e.target.value })}
              placeholder="Your name"
              maxLength={60}
              autoFocus
            />
          </label>
          <label>
            Email
            <input
              type="email"
              value={form.email}
              onChange={(e) => setField({ email: e.target.value })}
              placeholder="you@example.com"
            />
          </label>
          <label>
            Mobile number
            <input
              type="tel"
              value={form.mobile}
              onChange={(e) => setField({ mobile: e.target.value.replace(/[^\d+]/g, '').slice(0, 13) })}
              placeholder="98XXXXXXXX"
            />
          </label>
          <LocationFields
            value={form}
            onChange={setField}
          />
          <button className="btn btn-block" disabled={loading}>
            {loading ? 'Validating…' : 'Continue'}
          </button>
        </form>
      )}

      {step === 'otpMethod' && (
        <form onSubmit={sendCode} noValidate>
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
              <div>
                <span>📧 Email</span>
                <p className="muted small" style={{ margin: '4px 0 0' }}>
                  Code will be sent to {form.email}
                </p>
              </div>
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
                  Code will be sent to +91{form.mobile.replace(/\D/g, '').slice(-10)}
                </p>
              </div>
            </label>
          </div>

          <button className="btn btn-block" disabled={loading}>
            {loading ? 'Sending code…' : 'Send OTP'}
          </button>

          <div className="auth-alt" style={{ display: 'flex', gap: 10, justifyContent: 'space-between', flexWrap: 'wrap' }}>
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={() => {
                setError('');
                setStep('details');
              }}
              disabled={loading}
            >
              ← Back
            </button>
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={() => {
                setError('');
                setSentTo(otpMethod === 'sms' ? form.mobile : form.email);
                setStep('otp');
              }}
              disabled={loading}
            >
              Already have a code?
            </button>
          </div>
        </form>
      )}

      {step === 'otp' && (
        <form onSubmit={verify} noValidate>
          <p className="muted">
            Enter the 6-digit code sent to <strong>{sentTo}</strong> to finish your registration.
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
            {loading ? 'Verifying…' : 'Verify & Register'}
          </button>
          <div className="auth-alt">
            <button type="button" className="btn btn-outline btn-sm" onClick={sendCode} disabled={loading}>
              Resend code
            </button>
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={() => setStep('otpMethod')}
              disabled={loading}
            >
              Change method
            </button>
            <button
              type="button"
              className="btn btn-link btn-sm"
              onClick={() => {
                setStep('details');
                setCode('');
                setError('');
              }}
              disabled={loading}
            >
              Edit details
            </button>
          </div>
        </form>
      )}

      <p className="muted">
        Already have an account? <Link to="/login">Login</Link>
      </p>
    </div>
  );
}
