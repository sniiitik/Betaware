import { useState } from 'react';
import { Icon } from './Icon';
import { submitProductReport } from '../features/catalog/api';

const initialForm = { reason: '', details: '', reporterEmail: '' };

export function ProductReportForm({ product, user }) {
  const [form, setForm] = useState(initialForm);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState(null);
  const [error, setError] = useState(null);

  async function submit(event) {
    event.preventDefault();
    setBusy(true); setError(null); setMessage(null);
    try {
      const result = await submitProductReport(product.slug, form);
      setMessage(result.message);
      setForm(initialForm);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <details className="product-report-panel">
      <summary><Icon name="report" size={18} /> REPORT THIS PRODUCT</summary>
      <form onSubmit={submit}>
        <p>Reports are private and reviewed by Betaware&apos;s editorial team.</p>
        <label>Reason<select onChange={(event) => setForm({ ...form, reason: event.target.value })} required value={form.reason}><option value="">Choose a reason</option><option value="broken_link">Broken or unsafe link</option><option value="misleading">Misleading information</option><option value="spam">Spam or duplicate</option><option value="copyright">Copyright concern</option><option value="harmful">Harmful or illegal content</option><option value="other">Something else</option></select></label>
        <label>Details<textarea maxLength="2000" minLength="10" onChange={(event) => setForm({ ...form, details: event.target.value })} placeholder="Tell the editorial team exactly what should be checked." required rows="5" value={form.details} /></label>
        {!user && <label>Contact email <small>Optional, only used if we need more information.</small><input autoComplete="email" onChange={(event) => setForm({ ...form, reporterEmail: event.target.value })} type="email" value={form.reporterEmail} /></label>}
        <button className="button button-secondary" disabled={busy}>{busy ? 'SENDING...' : 'SEND PRIVATE REPORT'}</button>
        {message && <p className="form-message success-message">{message}</p>}
        {error && <p className="form-message error-message">{error}</p>}
      </form>
    </details>
  );
}
