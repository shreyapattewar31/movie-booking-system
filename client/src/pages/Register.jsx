import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { apiError } from '../api';
import { ErrorMsg } from '../components/Feedback';
import LocationFields from '../components/LocationFields';

export default function Register() {
  const { requestOtp, verifyOtp } = useAuth();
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
    if (!/^[6-9]\d{9}$/.test(form.mobile.replace(/\D/g, '').slice(-10))) {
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
          <div style={{ display: 'grid', gap: '12px', marginBottom: '20px' }}>
            <label style={{
              padding: '15px',
              border: otpMethod === 'email' ? '2px solid #E50914' : '1px solid #ddd',
              borderRadius: '6px',
              cursor: 'pointer',
              backgroundColor: otpMethod === 'email' ? '#fff5f5' : 'white',
              transition: 'all 0.2s'
            }}>
              <input
                type="radio"
                value="email"
                checked={otpMethod === 'email'}
                onChange={(e) => setOtpMethod(e.target.value)}
                style={{ marginRight: '12px' }}
              />
              <span style={{ fontWeight: '500' }}>📧 Email</span>
              <p style={{ margin: '5px 0 0 24px', fontSize: '13px', color: '#666' }}>
                Code will be sent to {form.email}
              </p>
            </label>

            <label style={{
              padding: '15px',
              border: otpMethod === 'sms' ? '2px solid #E50914' : '1px solid #ddd',
              borderRadius: '6px',
              cursor: 'pointer',
              backgroundColor: otpMethod === 'sms' ? '#fff5f5' : 'white',
              transition: 'all 0.2s'
            }}>
              <input
                type="radio"
                value="sms"
                checked={otpMethod === 'sms'}
                onChange={(e) => setOtpMethod(e.target.value)}
                style={{ marginRight: '12px' }}
              />
              <span style={{ fontWeight: '500' }}>📱 SMS</span>
              <p style={{ margin: '5px 0 0 24px', fontSize: '13px', color: '#666' }}>
                Code will be sent to +91{form.mobile.replace(/\D/g, '').slice(-10)}
              </p>
            </label>
          </div>

          <button className="btn btn-block" disabled={loading}>
            {loading ? 'Sending code…' : 'Send OTP'}
          </button>

          <div className="auth-alt">
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={() => setStep('details')}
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
