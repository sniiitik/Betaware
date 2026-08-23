import { useState } from 'react';

export function VerificationBanner({ onResend, previewUrl, user }) {
  const [status, setStatus] = useState('idle');
  const [message, setMessage] = useState('');

  if (!user || user.emailVerifiedAt) {
    return null;
  }

  async function handleResend() {
    setStatus('loading');
    setMessage('');

    try {
      const result = await onResend();
      setStatus('success');
      setMessage(result?.verificationPreviewUrl
        ? 'Local verification link generated below.'
        : 'Verification email sent.');
    } catch (error) {
      setStatus('error');
      setMessage(error.message || 'We could not send a new verification email.');
    }
  }

  return (
    <section className="verify-banner">
      <div className="verify-copy">
        <strong>Verify your email address.</strong>
        <p>
          Send a secure verification link to {user.email}. In local development,
          the link will appear here instead of being delivered to an inbox.
        </p>
        {message && (
          <p className={`verify-message verify-message-${status}`}>
            {message}
          </p>
        )}
      </div>
      <div className="verify-actions">
        <button
          className="button button-secondary"
          disabled={status === 'loading'}
          onClick={handleResend}
          type="button"
        >
          {status === 'loading' ? 'SENDING...' : 'SEND NEW EMAIL'}
        </button>
        {previewUrl && (
          <a className="button button-primary" href={previewUrl}>
            OPEN VERIFY LINK
          </a>
        )}
      </div>
    </section>
  );
}
