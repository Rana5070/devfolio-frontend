import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FaTimes, FaUser, FaLock, FaEnvelope, FaEye, FaEyeSlash,
  FaCheckCircle, FaKey, FaSpinner, FaLightbulb, FaShieldAlt,
  FaRocket, FaExclamationTriangle, FaWifi, FaServer,
} from 'react-icons/fa';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import './AuthModal.css';

/* ── friendly error parser ── */
function parseError(err) {
  if (!navigator.onLine) return { msg: 'No internet connection. Check your network and try again.', type: 'network' };
  const status = err?.response?.status;
  const server = err?.response?.data?.message;
  if (server) {
    if (server.toLowerCase().includes('password')) return { msg: server, type: 'password' };
    if (server.toLowerCase().includes('email'))    return { msg: server, type: 'email' };
    return { msg: server, type: status >= 500 ? 'server' : 'client' };
  }
  if (status === 401) return { msg: 'Incorrect email or password. Please try again.', type: 'password' };
  if (status === 404) return { msg: 'Account not found. Please check your email address.', type: 'email' };
  if (status === 409) return { msg: 'An account with this email already exists. Try signing in instead.', type: 'email' };
  if (status === 429) return { msg: 'Too many attempts. Please wait a few minutes and try again.', type: 'client' };
  if (status >= 500) return { msg: 'Server error. Please try again in a moment.', type: 'server' };
  return { msg: 'Something went wrong. Please try again.', type: 'unknown' };
}

/* ── inline error block ── */
function InlineError({ message, type }) {
  if (!message) return null;
  const icons = {
    network:  <FaWifi />,
    server:   <FaServer />,
    password: <FaLock />,
    email:    <FaEnvelope />,
    client:   <FaExclamationTriangle />,
    unknown:  <FaExclamationTriangle />,
  };
  return (
    <motion.div
      className={`auth-err-block auth-err-${type}`}
      initial={{ opacity: 0, y: -6, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -6, scale: 0.97 }}
      transition={{ duration: 0.2 }}
    >
      <span className="auth-err-icon">{icons[type] || icons.unknown}</span>
      <span>{message}</span>
    </motion.div>
  );
}

/* ── 6-box OTP input ── */
function OtpInput({ value, onChange }) {
  const arr = Array.from({ length: 6 }, (_, i) => value[i] || '');
  const handleChange = (e, i) => {
    const d = e.target.value.replace(/\D/g, '');
    const next = arr.map((v, j) => j === i ? (d.slice(-1) || '') : v).join('');
    onChange(next.replace(/ /g, ''));
    if (d && i < 5) document.getElementById(`otp-${i + 1}`)?.focus();
  };
  const handleKey = (e, i) => {
    if (e.key === 'Backspace' && !arr[i] && i > 0) document.getElementById(`otp-${i - 1}`)?.focus();
  };
  return (
    <div className="otp-row">
      {arr.map((v, i) => (
        <input key={i} id={`otp-${i}`} type="text" maxLength={1} inputMode="numeric"
          className={`otp-box${v ? ' filled' : ''}`} value={v}
          onChange={e => handleChange(e, i)} onKeyDown={e => handleKey(e, i)}
          onFocus={e => e.target.select()} />
      ))}
    </div>
  );
}

/* ── tips (no admin credentials) ── */
function LoginTips() {
  const tips = [
    { Icon: FaRocket,    text: 'Sign in to send direct messages to the admin dashboard.' },
    { Icon: FaShieldAlt, text: 'Your password is hashed with bcrypt — completely secure.' },
    { Icon: FaLightbulb, text: 'After verifying your email you can rate projects and leave reviews.' },
  ];
  return (
    <div className="auth-tips">
      {tips.map(({ Icon, text }, i) => (
        <motion.div key={i} className="auth-tip-card"
          initial={{ opacity: 0, x: -12 }} animate={{ opacity: 1, x: 0 }}
          transition={{ delay: i * 0.1 }}
          whileHover={{ borderColor: 'var(--green)' }}>
          <Icon className="tip-icon" />
          <span>{text}</span>
        </motion.div>
      ))}
    </div>
  );
}

export default function AuthModal({ onClose }) {
  const [tab,        setTab]      = useState('login');
  const [step,       setStep]     = useState('form');   // form | otp | done
  const [showPass,   setShowPass] = useState(false);
  const [loading,    setLoading]  = useState(false);
  const [forgotMode, setForgot]   = useState(false);
  const [forgotDone, setFDone]    = useState(false);
  const [otp,        setOtp]      = useState('');
  const [otpLoading, setOtpLoad]  = useState(false);
  const [regEmail,   setRegEmail] = useState('');
  const [error,      setError]    = useState({ msg: '', type: '' });
  const [otpError,   setOtpError] = useState({ msg: '', type: '' });
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const { register, verifyOtp, resendOtp, login } = useAuth();

  const clearErr = () => setError({ msg: '', type: '' });
  const upd = e => { setForm(p => ({ ...p, [e.target.name]: e.target.value })); clearErr(); };

  const submit = async e => {
    e.preventDefault();
    clearErr();
    setLoading(true);
    try {
      if (forgotMode) {
        const { authAPI } = await import('../services/api');
        await authAPI.forgotPass(form.email);
        setFDone(true);
        setLoading(false);
        return;
      }
      if (tab === 'register') {
        const res = await register({ name: form.name, email: form.email, password: form.password });
        if (res.success) { setRegEmail(form.email); setStep('otp'); }
        else setError({ msg: res.message || 'Registration failed.', type: 'client' });
      } else {
        await login({ email: form.email, password: form.password });
        toast.success('Welcome back!');
        onClose();
      }
    } catch (err) {
      setError(parseError(err));
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async () => {
    if (otp.length < 6) { setOtpError({ msg: 'Please enter all 6 digits.', type: 'client' }); return; }
    setOtpError({ msg: '', type: '' });
    setOtpLoad(true);
    try {
      const res = await verifyOtp(regEmail, otp);
      if (res.success) { setStep('done'); setTimeout(onClose, 2200); }
      else setOtpError({ msg: res.message || 'Invalid code. Please try again.', type: 'client' });
    } catch (err) {
      setOtpError(parseError(err));
    } finally {
      setOtpLoad(false);
    }
  };

  const handleResend = async () => {
    try {
      await resendOtp(regEmail);
      setOtp('');
      setOtpError({ msg: '', type: '' });
      toast.success('New code sent to your email!');
    } catch (err) {
      const { msg } = parseError(err);
      toast.error(msg);
    }
  };

  /* ── Success screen ── */
  if (step === 'done') return (
    <div className="modal-overlay">
      <motion.div className="modal-box auth-modal" initial={{ scale: .9 }} animate={{ scale: 1 }}>
        <div className="auth-success">
          <motion.div className="auth-success-icon"
            initial={{ scale: 0 }} animate={{ scale: 1 }}
            transition={{ type: 'spring', stiffness: 300 }}>
            <FaCheckCircle />
          </motion.div>
          <h2>Account Verified!</h2>
          <p>Your account is active. Welcome to DevFolio!</p>
        </div>
      </motion.div>
    </div>
  );

  /* ── OTP screen ── */
  if (step === 'otp') return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <motion.div className="modal-box auth-modal"
        initial={{ scale: .93, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>
        <button className="modal-close" onClick={onClose}><FaTimes /></button>
        <div className="auth-otp-screen">
          <div className="auth-otp-icon"><FaKey /></div>
          <h2>Verify Your Email</h2>
          <p>We sent a 6-digit code to <strong>{regEmail}</strong>.</p>
          <OtpInput value={otp} onChange={v => { setOtp(v); setOtpError({ msg: '', type: '' }); }} />

          <AnimatePresence>
            {otpError.msg && <InlineError message={otpError.msg} type={otpError.type} />}
          </AnimatePresence>

          <button className="btn-green auth-submit-btn"
            onClick={handleVerifyOtp} disabled={otpLoading || otp.length < 6}>
            {otpLoading ? <FaSpinner className="spin-anim" /> : <><FaShieldAlt /> Verify Account</>}
          </button>
          <p className="auth-resend-text">
            Didn't receive it?{' '}
            <button className="auth-resend-btn" onClick={handleResend}>Resend code</button>
          </p>
        </div>
      </motion.div>
    </div>
  );

  /* ── Forgot password sent ── */
  if (forgotDone) return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <motion.div className="modal-box auth-modal"
        initial={{ scale: .93, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>
        <button className="modal-close" onClick={onClose}><FaTimes /></button>
        <div className="auth-success">
          <div className="auth-success-icon" style={{ color: 'var(--blue)' }}><FaCheckCircle /></div>
          <h2>Reset Link Sent!</h2>
          <p>Check <strong>{form.email}</strong> for the reset link. It expires in 1 hour.</p>
          <button className="btn-outline" style={{ marginTop: '1rem' }}
            onClick={() => { setForgot(false); setFDone(false); }}>
            Back to Sign In
          </button>
        </div>
      </motion.div>
    </div>
  );

  /* ── Main form ── */
  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <motion.div className="modal-box auth-modal"
        initial={{ scale: .93, opacity: 0, y: 20 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        transition={{ duration: .25, ease: [.4, 0, .2, 1] }}>
        <button className="modal-close" onClick={onClose}><FaTimes /></button>

        {!forgotMode && (
          <div className="auth-tabs">
            <button className={tab === 'login' ? 'active' : ''}
              onClick={() => { setTab('login'); clearErr(); }}>Sign In</button>
            <button className={tab === 'register' ? 'active' : ''}
              onClick={() => { setTab('register'); clearErr(); }}>Create Account</button>
          </div>
        )}

        <div className="auth-header">
          <h2>{forgotMode ? 'Reset Password' : tab === 'login' ? 'Welcome back' : 'Join DevFolio'}</h2>
          <p>
            {forgotMode
              ? 'Enter your email to receive a secure reset link.'
              : tab === 'login'
              ? 'Sign in to access messaging, booking, and reviews.'
              : 'Create your account — verify by 6-digit OTP email.'}
          </p>
        </div>

        {/* Inline error block */}
        <AnimatePresence>
          {error.msg && <InlineError message={error.msg} type={error.type} />}
        </AnimatePresence>

        <form className="auth-form" onSubmit={submit}>
          {tab === 'register' && !forgotMode && (
            <div className={`auth-field${error.type === 'client' ? ' field-err' : ''}`}>
              <FaUser className="af-icon" />
              <input name="name" value={form.name} onChange={upd}
                placeholder="Full Name" required minLength={2} />
            </div>
          )}
          <div className={`auth-field${error.type === 'email' ? ' field-err' : ''}`}>
            <FaEnvelope className="af-icon" />
            <input type="email" name="email" value={form.email} onChange={upd}
              placeholder="Email address" required />
          </div>
          {!forgotMode && (
            <div className={`auth-field${error.type === 'password' ? ' field-err' : ''}`}>
              <FaLock className="af-icon" />
              <input
                type={showPass ? 'text' : 'password'} name="password"
                value={form.password} onChange={upd}
                placeholder={tab === 'register' ? 'Min 8 chars with letters & numbers' : 'Your password'}
                required minLength={8} />
              <button type="button" className="af-eye" onClick={() => setShowPass(v => !v)}>
                {showPass ? <FaEyeSlash /> : <FaEye />}
              </button>
            </div>
          )}

          {tab === 'login' && !forgotMode && (
            <div className="auth-forgot-row">
              <button type="button" className="auth-forgot-btn"
                onClick={() => { setForgot(true); clearErr(); }}>
                Forgot password?
              </button>
            </div>
          )}

          <button type="submit" className="btn-green auth-submit-btn" disabled={loading}>
            {loading
              ? <FaSpinner className="spin-anim" />
              : forgotMode ? 'Send Reset Link'
              : tab === 'login' ? 'Sign In'
              : 'Create Account'}
          </button>
        </form>

        {forgotMode && (
          <button className="auth-back-btn" onClick={() => { setForgot(false); clearErr(); }}>
            ← Back to Sign In
          </button>
        )}

        {tab === 'login' && !forgotMode && <LoginTips />}
      </motion.div>
    </div>
  );
}
