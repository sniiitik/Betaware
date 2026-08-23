import { AppLink } from '../components/AppLink';

const privacySections = [
  ['Information we collect', 'We collect account details such as your name, username, email address, password hash, verification status, and role. Product submissions may include descriptions, websites, makers, categories, logos, screenshots, and editorial history. We also process sessions, security tokens, reports, and basic server logs needed to operate and protect Betaware.'],
  ['How we use information', 'We use this information to authenticate accounts, publish and review launches, send account and verification emails, respond to reports, prevent abuse, maintain security, and improve product discovery. We do not sell personal information.'],
  ['Public information', 'Published product pages, founder names supplied as makers, usernames, product assets, and launch details may be publicly visible. Do not submit confidential information or media you do not have permission to publish.'],
  ['Service providers', 'Betaware may use hosting, PostgreSQL database, object storage, transactional email, analytics, and error-monitoring providers. These providers process only the information needed to deliver their services under their own security and privacy obligations.'],
  ['Retention and deletion', 'Account records are retained while your account is active. Security and verification tokens expire automatically. If you delete your account, authentication data is removed and public launches are retained with ownership anonymized so the catalog and editorial record remain accurate. Reports and moderation records may be retained for safety, legal, and abuse-prevention purposes.'],
  ['Your choices', 'You can update your profile, change your password or verified email, and permanently delete your account from Settings. You may contact us to request access, correction, or deletion of personal information that cannot be managed directly in the product.'],
  ['Security and age', 'We use hashed passwords, expiring tokens, role-based access, and restricted moderation tools. No online service is completely secure. Betaware is not intended for children under 13.'],
  ['Contact', 'For privacy questions or data requests, email hello@betaware.com. We may update this policy as the service changes and will revise the effective date when material changes are made.'],
];

const termsSections = [
  ['Using Betaware', 'You must provide accurate account information, keep your credentials secure, and use the service lawfully. You are responsible for activity performed through your account.'],
  ['Product submissions', 'You retain ownership of content you submit. You grant Betaware a non-exclusive, worldwide license to host, reproduce, resize, display, and promote that content for operating and marketing the catalog. You confirm that you have the necessary rights and permissions.'],
  ['Editorial decisions', 'Submitting a product does not guarantee publication, placement, timing, traffic, or endorsement. Betaware may request changes, schedule, reject, remove, or correct listings to maintain quality, safety, and accuracy.'],
  ['Prohibited conduct', 'Do not submit unlawful, deceptive, infringing, harmful, malicious, or spam content; manipulate rankings; impersonate others; scrape or overload the service; bypass access controls; or interfere with other users.'],
  ['Reports and removal', 'Users may report listings for broken links, misleading claims, spam, copyright concerns, or harmful content. We may investigate, dismiss, correct, restrict, or remove content based on available evidence. Copyright notices should identify the protected work, disputed material, contact details, and a good-faith statement.'],
  ['Accounts and termination', 'You may delete your account in Settings. Betaware may suspend or terminate accounts that violate these terms or create security or legal risk. Published catalog and moderation records may remain in anonymized form after account deletion.'],
  ['Disclaimers', 'Products listed on Betaware are created by independent third parties. Betaware does not guarantee their quality, security, availability, accuracy, or fitness for a particular purpose. Use third-party products at your own risk.'],
  ['Liability and changes', 'To the extent permitted by law, Betaware is not liable for indirect, incidental, special, consequential, or lost-profit damages arising from the service. We may change these terms as Betaware evolves and will update the effective date for material revisions.'],
  ['Contact', 'Questions about these terms can be sent to hello@betaware.com.'],
];

export function LegalPage({ type }) {
  const privacy = type === 'privacy';
  const sections = privacy ? privacySections : termsSections;
  return (
    <main className="legal-page">
      <header className="legal-hero">
        <p className="eyebrow">BET AWARE / LEGAL</p>
        <h1>{privacy ? 'Privacy policy' : 'Terms of service'}</h1>
        <div><span>Effective August 23, 2026</span><span>Plain-language edition</span></div>
      </header>
      <aside className="legal-summary">
        <strong>{privacy ? 'YOUR DATA, EXPLAINED.' : 'THE RULES, WITHOUT FOG.'}</strong>
        <p>{privacy ? 'This policy explains what Betaware collects, why it is used, and the controls available to you.' : 'These terms explain the agreement between Betaware and everyone who browses, registers, or submits a product.'}</p>
      </aside>
      <article className="legal-content">
        {sections.map(([heading, body], index) => (
          <section key={heading}><span>{String(index + 1).padStart(2, '0')}</span><div><h2>{heading}</h2><p>{body}</p></div></section>
        ))}
      </article>
      <div className="legal-switch"><span>LOOKING FOR THE OTHER DOCUMENT?</span><AppLink href={privacy ? '/terms' : '/privacy'}>{privacy ? 'READ THE TERMS →' : 'READ THE PRIVACY POLICY →'}</AppLink></div>
    </main>
  );
}
