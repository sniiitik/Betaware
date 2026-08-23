import { useState } from 'react';
import {
  changeAccountPassword,
  deleteAccount,
  requestAccountEmailChange,
  updateAccountProfile,
} from '../features/catalog/api';
import { navigate } from '../app/navigation';

export function SettingsPage({ onDeleted, onUpdated, user }) {
  const [profile, setProfile] = useState({ name: user.name, username: user.username || '' });
  const [password, setPassword] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [emailChange, setEmailChange] = useState({ newEmail: '', password: '' });
  const [deletion, setDeletion] = useState({ password: '', confirmation: '' });
  const [previewUrl, setPreviewUrl] = useState(null);
  const [message, setMessage] = useState(null);
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);

  async function run(action) {
    setBusy(true); setError(null); setMessage(null); setPreviewUrl(null);
    try { setMessage(await action()); } catch (requestError) { setError(requestError.message); } finally { setBusy(false); }
  }

  function saveProfile(event) {
    event.preventDefault();
    run(async () => { await updateAccountProfile(profile); await onUpdated?.(); return 'Profile updated successfully.'; });
  }

  function savePassword(event) {
    event.preventDefault();
    run(async () => {
      if (password.newPassword !== password.confirmPassword) throw new Error('New passwords do not match.');
      const result = await changeAccountPassword(password);
      setPassword({ currentPassword: '', newPassword: '', confirmPassword: '' });
      return result.message;
    });
  }

  function changeEmail(event) {
    event.preventDefault();
    run(async () => {
      const result = await requestAccountEmailChange(emailChange);
      setEmailChange({ newEmail: '', password: '' });
      setPreviewUrl(result.confirmationPreviewUrl || null);
      return result.message;
    });
  }

  async function deleteMyAccount(event) {
    event.preventDefault();
    if (!window.confirm('Permanently delete your Betaware account? This cannot be undone.')) return;
    setBusy(true); setError(null); setMessage(null);
    try {
      await deleteAccount(deletion);
      await onDeleted?.();
      navigate('/');
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="stack-page settings-page">
      <section className="panel settings-header"><p className="eyebrow">ACCOUNT CONTROL</p><h2>Settings</h2><p>Keep your public identity and sign-in credentials current.</p></section>
      {(error || message) && <div className={`form-message ${error ? 'error-message' : 'success-message'}`}><p>{error || message}</p>{previewUrl && <a className="text-action" href={previewUrl}>Open local confirmation link</a>}</div>}
      <section className="settings-grid">
        <form className="submit-form" onSubmit={saveProfile}><p className="eyebrow">PUBLIC PROFILE</p><h3>Founder identity</h3><label>Name<input autoComplete="name" onChange={(event) => setProfile({ ...profile, name: event.target.value })} value={profile.name} /></label><label>Username<input autoComplete="username" onChange={(event) => setProfile({ ...profile, username: event.target.value })} value={profile.username} /></label><label>Current email<input disabled value={user.email} /></label><button className="button button-primary" disabled={busy}>SAVE PROFILE</button></form>
        <form className="submit-form" onSubmit={savePassword}><p className="eyebrow">SECURITY</p><h3>Change password</h3><label>Current password<input autoComplete="current-password" onChange={(event) => setPassword({ ...password, currentPassword: event.target.value })} type="password" value={password.currentPassword} /></label><label>New password<input autoComplete="new-password" onChange={(event) => setPassword({ ...password, newPassword: event.target.value })} type="password" value={password.newPassword} /></label><label>Confirm new password<input autoComplete="new-password" onChange={(event) => setPassword({ ...password, confirmPassword: event.target.value })} type="password" value={password.confirmPassword} /></label><button className="button button-secondary" disabled={busy}>UPDATE PASSWORD</button></form>
        <form className="submit-form settings-email-form" onSubmit={changeEmail}><p className="eyebrow">SIGN-IN EMAIL</p><h3>Move your account</h3><p>We will send a single-use confirmation link to the new address. Your current email remains active until it is confirmed.</p><label>New email<input autoComplete="email" onChange={(event) => setEmailChange({ ...emailChange, newEmail: event.target.value })} required type="email" value={emailChange.newEmail} /></label><label>Current password<input autoComplete="current-password" onChange={(event) => setEmailChange({ ...emailChange, password: event.target.value })} required type="password" value={emailChange.password} /></label><button className="button button-secondary" disabled={busy}>VERIFY NEW EMAIL</button></form>
        <form className="submit-form settings-danger" onSubmit={deleteMyAccount}><p className="eyebrow">DANGER ZONE</p><h3>Delete account permanently</h3><p>Your login, sessions, bookmarks, and private account data will be removed. Published products and editorial history remain public with ownership anonymized. This cannot be undone.</p>{user.role === 'owner' ? <p className="form-message error-message">The owner account cannot be deleted until ownership is transferred.</p> : <><label>Current password<input autoComplete="current-password" onChange={(event) => setDeletion({ ...deletion, password: event.target.value })} required type="password" value={deletion.password} /></label><label>Type DELETE to confirm<input autoComplete="off" onChange={(event) => setDeletion({ ...deletion, confirmation: event.target.value })} pattern="DELETE" placeholder="DELETE" required value={deletion.confirmation} /></label><button className="button settings-delete-button" disabled={busy}>DELETE MY ACCOUNT</button></>}</form>
      </section>
    </main>
  );
}
