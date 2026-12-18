import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { HeartPulse } from 'lucide-react';
import api, { getError } from '../api';
import { useAuth } from '../context/AuthContext';
import { homeFor } from '../utils/helpers';

export default function AuthPage() {
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'patient', licenseNumber: '' });
  const [message, setMessage] = useState(null);
  const [busy, setBusy] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setBusy(true);
    setMessage(null);

    try {
      if (mode === 'login') {
        const user = await login(form.email, form.password);
        const cameFrom = location.state?.from?.pathname;
        navigate(cameFrom || homeFor(user.role));
      } else {
        const res = await api.post('/auth/register', form);
        setMessage({ type: 'success', text: res.data.message });
        setMode('login');
      }
    } catch (err) {
      setMessage({ type: 'error', text: getError(err) });
    }
    setBusy(false);
  }

  const needsLicense = form.role === 'doctor' || form.role === 'lab';

  return (
    <div className="auth-page">
      <section className="auth-hero">
        <HeartPulse size={48} />
        <h1>Health Atlas</h1>
        <p>Your medical history in one place. Share it with your doctor only when you say so.</p>
      </section>

      <section className="auth-panel">
        <div className="card auth-card">
          <div className="tabs">
            <button type="button" className={`tab ${mode === 'login' ? 'active' : ''}`} onClick={() => setMode('login')}>Login</button>
            <button type="button" className={`tab ${mode === 'register' ? 'active' : ''}`} onClick={() => setMode('register')}>Register</button>
          </div>

          {message && <div className={`alert alert-${message.type} mt`}>{message.text}</div>}

          <form onSubmit={handleSubmit} className="mt">
            {mode === 'register' && (
              <>
                <div className="field">
                  <label htmlFor="role">I am a</label>
                  <select id="role" name="role" value={form.role} onChange={handleChange}>
                    <option value="patient">Patient</option>
                    <option value="doctor">Doctor</option>
                    <option value="lab">Lab</option>
                  </select>
                </div>
                <div className="field">
                  <label htmlFor="name">Full name</label>
                  <input id="name" name="name" value={form.name} onChange={handleChange} required />
                </div>
              </>
            )}

            <div className="field">
              <label htmlFor="email">Email</label>
              <input id="email" name="email" type="email" value={form.email} onChange={handleChange} required />
            </div>
            <div className="field">
              <label htmlFor="password">Password</label>
              <input id="password" name="password" type="password" minLength={6} value={form.password} onChange={handleChange} required />
            </div>

            {mode === 'register' && needsLicense && (
              <div className="field">
                <label htmlFor="license">License number</label>
                <input id="license" name="licenseNumber" value={form.licenseNumber} onChange={handleChange} required />
                <span className="muted small">An admin will check this before you can log in.</span>
              </div>
            )}

            <button className="btn btn-primary btn-block" disabled={busy}>
              {busy ? 'Please wait...' : mode === 'login' ? 'Login' : 'Create account'}
            </button>
          </form>
        </div>
      </section>
    </div>
  );
}
