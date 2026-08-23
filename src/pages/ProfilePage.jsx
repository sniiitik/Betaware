import { useState } from 'react';
import { AppLink } from '../components/AppLink';
import { resubmitSubmission } from '../features/catalog/api';

const statusCopy = {
  pending: 'Your submission is waiting in the editorial queue.',
  in_review: 'An editor is currently reviewing this launch.',
  changes_requested: 'The editor needs changes before continuing.',
  scheduled: 'Your launch has been approved and scheduled.',
  approved: 'Your launch was approved under the previous workflow.',
  published: 'Your launch is live in the Betaware catalog.',
  rejected: 'This version was not selected. You may improve and resubmit it.',
};

export function ProfilePage({ onRefresh, submissions, submissionsError, user }) {
  const [notes, setNotes] = useState({});
  const [busyId, setBusyId] = useState(null);
  const [error, setError] = useState('');

  async function resubmit(submission) {
    setBusyId(submission.id);
    setError('');
    try {
      await resubmitSubmission(submission.id, notes[submission.id] || '');
      onRefresh?.();
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusyId(null);
    }
  }

  return (
    <main className="stack-page">
      <section className="panel founder-panel">
        <p className="eyebrow">FOUNDER DASHBOARD</p>
        <h2>{user.name}</h2>
        <p className="founder-meta">{user.email} / {user.role}</p>
        {error && <p className="form-message error-message">{error}</p>}

        {!submissionsError && submissions.length === 0 && (
          <div className="founder-empty"><p className="eyebrow">NOTHING SUBMITTED YET</p><h3>Your dashboard will stay simple until you submit your first product.</h3><p>Once you send a launch for review, this page will show every editorial step.</p><AppLink className="button button-primary" href="/submit">SUBMIT YOUR FIRST PRODUCT</AppLink></div>
        )}

        {!submissionsError && submissions.length > 0 && (
          <div className="founder-submissions">
            <div className="founder-summary"><p className="eyebrow">MY SUBMISSIONS</p><h3>{submissions.length} launch{submissions.length === 1 ? '' : 'es'}</h3></div>
            <section className="admin-list">
              {submissions.map((submission) => (
                <article className="admin-card founder-submission-card" key={submission.id}>
                  <div className="admin-card-head"><div><h3>{submission.productName}</h3><p>{submission.tagline}</p></div><span className={`status-pill status-${submission.status}`}>{submission.status.replaceAll('_', ' ')}</span></div>
                  <p>{statusCopy[submission.status]}</p>
                  {submission.reviewNote && <div className="review-note"><strong>EDITORIAL NOTE</strong><p>{submission.reviewNote}</p></div>}
                  {submission.scheduledFor && <p className="scheduled-date">Scheduled for {new Date(submission.scheduledFor).toLocaleString()}</p>}
                  {['changes_requested', 'rejected'].includes(submission.status) && (
                    <div className="founder-resubmit"><label>What did you improve?<textarea onChange={(event) => setNotes((current) => ({ ...current, [submission.id]: event.target.value }))} placeholder="Briefly explain the changes for the reviewer." rows="3" value={notes[submission.id] || ''} /></label><button className="button button-primary" disabled={busyId === submission.id} onClick={() => resubmit(submission)} type="button">{busyId === submission.id ? 'SENDING...' : 'RESUBMIT FOR REVIEW'}</button></div>
                  )}
                  {submission.events?.length > 0 && <ol className="founder-timeline">{submission.events.map((event) => <li key={event.id}><span>{event.toStatus.replaceAll('_', ' ')}</span><time>{new Date(event.createdAt).toLocaleString()}</time></li>)}</ol>}
                </article>
              ))}
            </section>
          </div>
        )}

        {submissionsError && <div className="founder-empty"><p className="eyebrow">SUBMISSIONS UNAVAILABLE</p><h3>We could not load your founder submissions right now.</h3><p>{submissionsError.message}</p></div>}
      </section>
    </main>
  );
}
