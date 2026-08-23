import { useState } from 'react';
import { AppLink } from '../../components/AppLink';
import { useAdminReports } from '../../features/admin/useAdminReports';

const reasonLabels = {
  broken_link: 'Broken or unsafe link',
  misleading: 'Misleading information',
  spam: 'Spam or duplicate',
  copyright: 'Copyright concern',
  harmful: 'Harmful or illegal content',
  other: 'Other concern',
};

export function AdminReportsPage() {
  const { reports, error, resolve } = useAdminReports(true);
  const [notes, setNotes] = useState({});
  const [busyId, setBusyId] = useState(null);
  const [actionError, setActionError] = useState(null);
  const openReports = reports.filter((report) => report.status === 'open');
  const closedReports = reports.filter((report) => report.status !== 'open');

  async function decide(report, status) {
    setBusyId(report.id); setActionError(null);
    try {
      await resolve(report.id, { status, resolution: notes[report.id] || '' });
      setNotes((current) => ({ ...current, [report.id]: '' }));
    } catch (requestError) {
      setActionError(requestError.message);
    } finally {
      setBusyId(null);
    }
  }

  function ReportCard({ report }) {
    return (
      <article className="admin-card admin-report-card">
        <div className="admin-card-head"><div><p className="eyebrow">{reasonLabels[report.reason] || report.reason}</p><h3>{report.product?.name || 'Removed product'}</h3></div><span className={`status-pill status-${report.status}`}>{report.status}</span></div>
        <p>{report.details}</p>
        <div className="admin-meta"><span>{new Date(report.createdAt).toLocaleString()}</span><span>{report.reporter?.email || report.reporterEmail || 'Anonymous reporter'}</span>{report.product && <AppLink href={`/products/${report.product.slug}`}>VIEW PRODUCT</AppLink>}</div>
        {report.status === 'open' ? (
          <div className="moderation-control"><label>Moderation note<textarea onChange={(event) => setNotes({ ...notes, [report.id]: event.target.value })} placeholder="Record what was checked and why this decision was made." rows="3" value={notes[report.id] || ''} /></label><div className="moderation-actions"><button className="button button-primary" disabled={busyId === report.id} onClick={() => decide(report, 'resolved')} type="button">RESOLVE</button><button className="button button-secondary" disabled={busyId === report.id} onClick={() => decide(report, 'dismissed')} type="button">DISMISS</button></div></div>
        ) : (
          <div className="review-note"><strong>{report.status.toUpperCase()} BY {report.resolvedBy?.name || 'EDITORIAL TEAM'}</strong><p>{report.resolution}</p><span>{report.resolvedAt ? new Date(report.resolvedAt).toLocaleString() : ''}</span></div>
        )}
      </article>
    );
  }

  return (
    <section className="panel admin-section-panel">
      <div className="admin-section-heading"><div><p className="eyebrow">TRUST AND SAFETY</p><h2>Product reports</h2><p className="admin-section-intro">Investigate concerns privately and leave an auditable decision note.</p></div><span className="status-pill status-pending">{openReports.length} open</span></div>
      {(error || actionError) && <p className="form-message error-message">{actionError || error?.message}</p>}
      {openReports.length === 0 && <div className="admin-empty-state"><p className="eyebrow">INBOX CLEAR</p><h3>No open product reports.</h3></div>}
      <div className="admin-list">{openReports.map((report) => <ReportCard key={report.id} report={report} />)}</div>
      {closedReports.length > 0 && <details className="admin-closed-reports"><summary>VIEW CLOSED REPORTS ({closedReports.length})</summary><div className="admin-list">{closedReports.map((report) => <ReportCard key={report.id} report={report} />)}</div></details>}
    </section>
  );
}
