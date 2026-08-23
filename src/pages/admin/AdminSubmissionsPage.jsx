import { useState } from 'react';
import { useAdminSubmissions } from '../../features/submissions/useAdminSubmissions';

const statusLabels = {
  pending: 'Pending review',
  in_review: 'In review',
  changes_requested: 'Changes requested',
  scheduled: 'Scheduled',
  approved: 'Approved (legacy)',
  published: 'Published',
  rejected: 'Rejected',
};

function availableActions(status, canDecide) {
  const actions = [];
  if (status === 'pending') actions.push(['in_review', 'START REVIEW']);
  if (status === 'in_review') actions.push(['changes_requested', 'REQUEST CHANGES']);
  if (status === 'changes_requested') actions.push(['in_review', 'REOPEN REVIEW']);
  if (status === 'scheduled') actions.push(['in_review', 'RETURN TO REVIEW']);
  if (canDecide && ['in_review'].includes(status)) actions.push(['scheduled', 'SCHEDULE']);
  if (canDecide && ['in_review', 'scheduled', 'approved'].includes(status)) actions.push(['published', 'PUBLISH']);
  if (canDecide && !['published', 'rejected'].includes(status)) actions.push(['rejected', 'REJECT']);
  if (canDecide && status === 'rejected') actions.push(['in_review', 'REOPEN REVIEW']);
  return actions;
}

export function AdminSubmissionsPage({ user }) {
  const canDecide = ['admin', 'owner'].includes(user.role);
  const { submissions, transition, error } = useAdminSubmissions(true);
  const [controls, setControls] = useState({});
  const [busyId, setBusyId] = useState(null);
  const [actionError, setActionError] = useState(null);

  function controlFor(id) {
    return controls[id] || { note: '', scheduledFor: '' };
  }

  function updateControl(id, field, value) {
    setControls((current) => ({
      ...current,
      [id]: { ...controlFor(id), [field]: value },
    }));
  }

  async function handleTransition(submission, status) {
    setBusyId(submission.id);
    setActionError(null);
    try {
      await transition(submission.id, {
        status,
        note: controlFor(submission.id).note,
        scheduledFor: controlFor(submission.id).scheduledFor,
      });
      setControls((current) => ({ ...current, [submission.id]: { note: '', scheduledFor: '' } }));
    } catch (requestError) {
      setActionError(requestError.message || 'The moderation action could not be completed.');
    } finally {
      setBusyId(null);
    }
  }

  const activeCount = submissions.filter((item) => !['published', 'rejected'].includes(item.status)).length;

  return (
    <section className="panel admin-section-panel">
      <div className="admin-section-heading">
        <div>
          <p className="eyebrow">EDITORIAL QUEUE</p>
          <h2>Product submissions</h2>
          <p className="admin-section-intro">Review visibly, leave useful context, and publish only when the listing is ready.</p>
        </div>
        <span className="status-pill status-pending">{activeCount} active</span>
      </div>

      {(actionError || error) && <p className="form-message error-message">{actionError || error?.message}</p>}

      {submissions.length === 0 && (
        <div className="admin-empty-state"><p className="eyebrow">QUEUE CLEAR</p><h3>No product submissions need attention.</h3></div>
      )}

      <div className="admin-list admin-submission-list">
        {submissions.map((submission) => {
          const control = controlFor(submission.id);
          const actions = availableActions(submission.status, canDecide);
          return (
            <article className="admin-card" key={submission.id}>
              <div className="admin-card-head">
                <div><h3>{submission.productName}</h3><p>{submission.tagline}</p></div>
                <span className={`status-pill status-${submission.status}`}>{statusLabels[submission.status] || submission.status}</span>
              </div>
              <p>{submission.description}</p>
              {(submission.logoUrl || submission.screenshots?.length > 0) && (
                <div className="admin-submission-media">
                  {submission.logoUrl && <img alt={`${submission.productName} logo`} className="admin-submission-logo" src={submission.logoUrl} />}
                  {submission.screenshots?.map((screenshot, index) => <img alt={`${submission.productName} screenshot ${index + 1}`} key={screenshot} src={screenshot} />)}
                </div>
              )}
              <div className="admin-meta">
                <span>{submission.categorySlug}</span><span>{submission.website}</span><span>{submission.makers.join(', ')}</span>
                {submission.topics?.map((topic) => <span key={topic}>{topic}</span>)}
              </div>

              {submission.reviewNote && <div className="review-note"><strong>LATEST REVIEW NOTE</strong><p>{submission.reviewNote}</p></div>}

              {actions.length > 0 && (
                <div className="moderation-control">
                  <label>Editorial note<textarea onChange={(event) => updateControl(submission.id, 'note', event.target.value)} placeholder="Required when requesting changes or rejecting." rows="3" value={control.note} /></label>
                  {canDecide && submission.status === 'in_review' && (
                    <label>Publication time<input min={new Date().toISOString().slice(0, 16)} onChange={(event) => updateControl(submission.id, 'scheduledFor', event.target.value)} type="datetime-local" value={control.scheduledFor} /></label>
                  )}
                  <div className="moderation-actions">
                    {actions.map(([status, label]) => (
                      <button className={status === 'published' ? 'button button-primary' : 'button button-secondary'} disabled={busyId === submission.id} key={status} onClick={() => handleTransition(submission, status)} type="button">
                        {busyId === submission.id ? 'WORKING...' : label}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {submission.events?.length > 0 && (
                <details className="submission-history">
                  <summary>VIEW REVIEW HISTORY ({submission.events.length})</summary>
                  <ol>{submission.events.map((event) => <li key={event.id}><strong>{statusLabels[event.toStatus] || event.toStatus}</strong><span>{event.actor?.name || 'System'} / {new Date(event.createdAt).toLocaleString()}</span>{event.note && <p>{event.note}</p>}</li>)}</ol>
                </details>
              )}
            </article>
          );
        })}
      </div>

      {!canDecide && <div className="admin-reviewer-note">Reviewer access can begin reviews and request changes. Admins make scheduling, publishing, and rejection decisions.</div>}
    </section>
  );
}
