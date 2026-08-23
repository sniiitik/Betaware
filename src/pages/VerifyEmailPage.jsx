import { useEffect, useState } from 'react';
import { verifyEmailToken } from '../features/catalog/api';

export function VerifyEmailPage({ token, onVerified }) {
  const [state, setState] = useState({
    error: null,
    isLoading: true,
    success: false,
  });

  useEffect(() => {
    let active = true;

    verifyEmailToken(token)
      .then(() => {
        if (!active) {
          return;
        }

        onVerified?.();
        setState({
          error: null,
          isLoading: false,
          success: true,
        });
      })
      .catch((error) => {
        if (!active) {
          return;
        }

        setState({
          error: error.message || 'Verification failed',
          isLoading: false,
          success: false,
        });
      });

    return () => {
      active = false;
    };
  }, [onVerified, token]);

  return (
    <main className="stack-page">
      <section className="panel status-panel">
        <p className="eyebrow">EMAIL VERIFICATION</p>
        <h2>
          {state.isLoading
            ? 'Verifying your email address...'
            : state.success
              ? 'Your email is now verified.'
              : 'We could not verify this email link.'}
        </h2>
        {state.error && <p>{state.error}</p>}
      </section>
    </main>
  );
}
