import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiRequest } from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({ name: '', email: '', password: '', phone: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  function update(event) {
    setForm(current => ({ ...current, [event.target.name]: event.target.value }));
  }

  async function submit(event) {
    event.preventDefault();
    setError('');
    setBusy(true);
    try {
      if (mode === 'register') {
        await apiRequest('/auth/register', { method: 'POST', body: form });
      }
      const result = await apiRequest('/auth/login', {
        method: 'POST',
        body: { email: form.email, password: form.password }
      });
      login(result);
      navigate(result.user.role === 'doctor' ? '/doctor' : '/book');
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="auth-layout">
      <section className="auth-intro">
        <div className="brand brand-light"><span className="brand-mark">M</span> MediSlot</div>
        <p className="eyebrow">CARE, WITHOUT THE WAIT</p>
        <h1>Your health deserves a better appointment.</h1>
        <p>Find your specialist, choose a convenient slot and keep every visit in one place.</p>
        <div className="intro-stat"><strong>Simple.</strong><span>Secure appointment management.</span></div>
      </section>
      <section className="auth-card">
        <p className="eyebrow">WELCOME TO MEDISLOT</p>
        <h2>{mode === 'login' ? 'Sign in to continue' : 'Create your patient account'}</h2>
        <p className="muted">Use your account to manage clinic visits.</p>
        <form onSubmit={submit} className="form-stack">
          {mode === 'register' && <>
            <label>Full name<input name="name" value={form.name} onChange={update} required minLength="2" /></label>
            <label>Phone number<input name="phone" value={form.phone} onChange={update} required pattern="[0-9]{10}" maxLength="10" /></label>
          </>}
          <label>Email address<input type="email" name="email" value={form.email} onChange={update} required /></label>
          <label>Password<input type="password" name="password" value={form.password} onChange={update} required minLength="8" /></label>
          {error && <p className="alert error">{error}</p>}
          <button className="button button-primary full" disabled={busy}>{busy ? 'Please wait…' : mode === 'login' ? 'Sign in' : 'Create account'}</button>
        </form>
        <p className="switch-mode">
          {mode === 'login' ? 'New to MediSlot?' : 'Already registered?'}{' '}
          <button onClick={() => { setMode(mode === 'login' ? 'register' : 'login'); setError(''); }}>
            {mode === 'login' ? 'Create an account' : 'Sign in'}
          </button>
        </p>
      </section>
    </main>
  );
}
