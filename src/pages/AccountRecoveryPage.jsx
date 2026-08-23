import { useEffect, useState } from 'react';
import { navigate } from '../app/navigation';
import {
  confirmAccountEmailChange,
  requestPasswordReset,
  resetPassword,
} from '../features/catalog/api';

export function AccountRecoveryPage({ mode, onAccountUpdated }) {
  const token = new URLSearchParams(window.location.search).get('token') || '';
  const [email, setEmail] = useState('');
  const [passwords, setPasswords] = useState({ password: '', confirm: '' });
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(mode === 'confirm-email-change');

  useEffect(() => {
    if (mode !== 'confirm-email-change') return;
    if (!token) {
      setError('This email change link is missing its secure token.');
      setBusy(false);
      return;
    }
    confirmAccountEmailChange(token)
      .then(async (payload) => {
        setResult(payload);
        await onAccountUpdated?.();
      })
      .catch((requestError) => setError(requestError.message))
      .finally(() => setBusy(false));
  }, [mode, token]);

  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    setError(null);
    setResult(null);
    try {
      if (mode === 'forgot-password') {
        setResult(await requestPasswordReset(email));
      } else {
        if (!token) throw new Error('This password reset link is missing its secure token.');
        if (passwords.password !== passwords.confirm) throw new Error('Passwords do not match.');
        setResult(await resetPassword(token, passwords.password));
      }
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusy(false);
    }
  }

  const emailConfirmation = mode === 'confirm-email-change';
  const forgot = mode === 'forgot-password';
  return (
    <main className="stack-page recovery-page">
      <section className="panel recovery-intro">
        <p className="eyebrow">ACCOUNT SECURITY</p>
        <h2>{emailConfirmation ? 'Confirm your new email.' : forgot ? 'Recover your account.' : 'Choose a new password.'}</h2>
        <p>{emailConfirmation ? 'We are validating this single-use confirmation link.' : forgot ? 'Enter your account email. We will send a secure reset link if it matches an account.' : 'This password will replace your current Betaware sign-in password.'}</p>
      </section>

      {!emailConfirmation && !result?.message?.startsWith('Password reset successfully') && (
        <form className="submit-form recovery-form" onSubmit={submit}>
          {forgot ? (
            <label>Email address<input autoComplete="email" onChange={(event) => setEmail(event.target.value)} required type="email" value={email} /></label>
          ) : (
            <>
              <label>New password<input autoComplete="new-password" minLength="8" onChange={(event) => setPasswords({ ...passwords, password: event.target.value })} required type="password" value={passwords.password} /></label>
              <label>Confirm new password<input autoComplete="new-password" minLength="8" onChange={(event) => setPasswords({ ...passwords, confirm: event.target.value })} required type="password" value={passwords.confirm} /></label>
            </>
          )}
          <button className="button button-primary" disabled={busy}>{busy ? 'WORKING...' : forgot ? 'SEND RESET LINK' : 'RESET PASSWORD'}</button>
        </form>
      )}

      {busy && emailConfirmation && <section className="panel status-panel"><h2>Confirming your email...</h2></section>}
      {error && <p className="form-message error-message">{error}</p>}
      {result && (
        <section className="panel recovery-result">
          <p className="eyebrow">SECURE LINK STATUS</p>
          <h3>{result.message}</h3>
          {(result.resetPreviewUrl || result.confirmationPreviewUrl) && <a className="button button-secondary" href={result.resetPreviewUrl || result.confirmationPreviewUrl}>OPEN LOCAL PREVIEW LINK</a>}
          {(emailConfirmation || result.message?.startsWith('Password reset successfully')) && <button className="button button-primary" onClick={() => navigate(emailConfirmation ? '/settings' : '/login')} type="button">{emailConfirmation ? 'BACK TO SETTINGS' : 'LOG IN'}</button>}
        </section>
      )}
    </main>
  );
}
