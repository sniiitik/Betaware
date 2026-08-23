import { useState } from 'react';
import { navigate } from '../app/navigation';

const initialForm = {
  name: '',
  username: '',
  email: '',
  password: '',
  confirmPassword: '',
};

export function LoginPage({ onLogin, onRegister, user }) {
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState(initialForm);
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);

  if (user) {
    return (
      <main className="stack-page">
        <section className="panel status-panel">
          <p className="eyebrow">SESSION ACTIVE</p>
          <h2>You are already signed in.</h2>
          <p>Use the profile page to manage your account and submissions.</p>
        </section>
      </main>
    );
  }

  function updateField(event) {
    const { name, value } = event.target;
    setError(null);
    setForm((current) => ({
      ...current,
      [name]: value,
    }));
  }

  function switchMode(nextMode) {
    setMode(nextMode);
    setError(null);
    setForm(initialForm);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setBusy(true);
    setError(null);

    try {
      if (mode === 'login') {
        await onLogin({
          email: form.email,
          password: form.password,
        });
      } else {
        if (form.password.length < 8) {
          throw new Error('Password must be at least 8 characters long');
        }

        if (form.password !== form.confirmPassword) {
          throw new Error('Passwords do not match');
        }

        await onRegister({
          name: form.name,
          username: form.username,
          email: form.email,
          password: form.password,
        });
      }
      navigate('/profile');
    } catch (submissionError) {
      setError(submissionError.message || 'We could not complete that request.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="stack-page">
      <section className="auth-layout brutal-grid">
        <article className="submit-copy">
          <p className="eyebrow">FOUNDER ACCESS</p>
          <h1>{mode === 'login' ? 'Log in to Betaware.' : 'Create your Betaware account.'}</h1>
          <p className="detail-description">
            Members can submit products, track review status, and manage their
            founder profile. Admins also get moderation and role controls.
          </p>
          <div className="auth-notes">
            <div className="auth-note">
              <span className="check-mark">01</span>
              <span>Submit and monitor launches from one founder dashboard.</span>
            </div>
            <div className="auth-note">
              <span className="check-mark">02</span>
              <span>Protected admin tools stay visible only to Betaware admins.</span>
            </div>
          </div>
        </article>

        <form autoComplete="off" className="submit-form" onSubmit={handleSubmit}>
          <div className="chip-row auth-toggle">
            <button
              className={`tag ${mode === 'login' ? 'tag-active' : ''}`}
              onClick={() => switchMode('login')}
              type="button"
            >
              Login
            </button>
            <button
              className={`tag ${mode === 'register' ? 'tag-active' : ''}`}
              onClick={() => switchMode('register')}
              type="button"
            >
              Register
            </button>
          </div>
          {mode === 'register' && (
            <div className="auth-grid">
              <label>
                Name
                <input
                  autoComplete="name"
                  name="name"
                  onChange={updateField}
                  placeholder="Swaroop N"
                  type="text"
                  value={form.name}
                />
              </label>
              <label>
                Username
                <input
                  autoComplete="username"
                  name="username"
                  onChange={updateField}
                  placeholder="snitik"
                  type="text"
                  value={form.username}
                />
              </label>
            </div>
          )}
          <label>
            Email
            <input
              autoComplete={mode === 'login' ? 'email' : 'new-email'}
              name="email"
              onChange={updateField}
              placeholder="you@betaware.com"
              type="email"
              value={form.email}
            />
          </label>
          <label>
            Password
            <input
              autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
              name="password"
              onChange={updateField}
              placeholder={mode === 'login' ? 'Enter your password' : 'Create a secure password'}
              type="password"
              value={form.password}
            />
          </label>
          {mode === 'register' && (
            <label>
              Confirm Password
              <input
                autoComplete="new-password"
                name="confirmPassword"
                onChange={updateField}
                placeholder="Retype your password"
                type="password"
                value={form.confirmPassword}
              />
            </label>
          )}
          <button className="button button-primary" disabled={busy} type="submit">
            {busy ? 'WORKING...' : mode === 'login' ? 'LOGIN' : 'CREATE ACCOUNT'}
          </button>
          {mode === 'login' && (
            <button className="text-action" onClick={() => navigate('/forgot-password')} type="button">
              Forgot your password?
            </button>
          )}
          {error && <p className="form-message error-message">{error}</p>}
        </form>
      </section>
    </main>
  );
}
