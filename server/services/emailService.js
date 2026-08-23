function escapeHtml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;');
}

export class EmailService {
  constructor(config) {
    this.apiKey = config.resendApiKey;
    this.from = config.emailFrom;
  }

  async sendVerification({ name, to, verificationUrl }) {
    if (!this.apiKey || !this.from) {
      return { delivery: 'preview' };
    }

    const safeName = escapeHtml(name || 'Founder');
    const safeUrl = escapeHtml(verificationUrl);
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${this.apiKey}`,
        'Content-Type': 'application/json',
        'User-Agent': 'Betaware/1.0',
      },
      body: JSON.stringify({
        from: this.from,
        to: [to],
        subject: 'Verify your Betaware email address',
        html: `
          <div style="background:#f4f0e6;padding:40px;font-family:Arial,sans-serif;color:#111">
            <div style="max-width:620px;margin:auto;border:3px solid #111;background:#fff;padding:36px;box-shadow:8px 8px 0 #111">
              <p style="font-size:14px;letter-spacing:2px;margin:0 0 20px">BET AWARE. BUILD EARLY.</p>
              <h1 style="font-size:34px;line-height:1.05;margin:0 0 20px">Verify your email.</h1>
              <p style="font-size:17px;line-height:1.6">Hi ${safeName}, confirm this email address to finish setting up your Betaware account.</p>
              <a href="${safeUrl}" style="display:inline-block;margin:18px 0;padding:16px 22px;background:#f23d24;color:#fff;border:3px solid #111;box-shadow:5px 5px 0 #111;text-decoration:none;font-weight:700">VERIFY EMAIL</a>
              <p style="font-size:14px;line-height:1.5">This secure link expires in 72 hours. If you did not create a Betaware account, you can ignore this email.</p>
            </div>
          </div>
        `,
        text: `Hi ${name || 'Founder'}, verify your Betaware email address: ${verificationUrl}\n\nThis link expires in 72 hours.`,
      }),
    });

    const payload = await response.json().catch(() => ({}));

    if (!response.ok) {
      throw new Error(payload.message || 'Verification email could not be delivered');
    }

    return {
      delivery: 'email',
      messageId: payload.id,
    };
  }

  async sendPasswordReset({ name, to, resetUrl }) {
    return this.sendAction({
      name,
      to,
      url: resetUrl,
      subject: 'Reset your Betaware password',
      heading: 'Reset your password.',
      description: 'Use this secure link to choose a new Betaware password.',
      button: 'RESET PASSWORD',
      expiry: 'This link expires in 1 hour. If you did not request it, you can safely ignore this email.',
    });
  }

  async sendEmailChange({ name, to, confirmationUrl }) {
    return this.sendAction({
      name,
      to,
      url: confirmationUrl,
      subject: 'Confirm your new Betaware email',
      heading: 'Confirm your new email.',
      description: 'Confirm this address to move your Betaware account to it.',
      button: 'CONFIRM NEW EMAIL',
      expiry: 'This link expires in 2 hours. Your current email stays active until you confirm.',
    });
  }

  async sendAction({ name, to, url, subject, heading, description, button, expiry }) {
    if (!this.apiKey || !this.from) return { delivery: 'preview' };
    const safeName = escapeHtml(name || 'Founder');
    const safeUrl = escapeHtml(url);
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${this.apiKey}`,
        'Content-Type': 'application/json',
        'User-Agent': 'Betaware/1.0',
      },
      body: JSON.stringify({
        from: this.from,
        to: [to],
        subject,
        html: `
          <div style="background:#f4f0e6;padding:40px;font-family:Arial,sans-serif;color:#111">
            <div style="max-width:620px;margin:auto;border:3px solid #111;background:#fff;padding:36px;box-shadow:8px 8px 0 #111">
              <p style="font-size:14px;letter-spacing:2px;margin:0 0 20px">BET AWARE. BUILD EARLY.</p>
              <h1 style="font-size:34px;line-height:1.05;margin:0 0 20px">${escapeHtml(heading)}</h1>
              <p style="font-size:17px;line-height:1.6">Hi ${safeName}, ${escapeHtml(description)}</p>
              <a href="${safeUrl}" style="display:inline-block;margin:18px 0;padding:16px 22px;background:#f23d24;color:#fff;border:3px solid #111;box-shadow:5px 5px 0 #111;text-decoration:none;font-weight:700">${escapeHtml(button)}</a>
              <p style="font-size:14px;line-height:1.5">${escapeHtml(expiry)}</p>
            </div>
          </div>
        `,
        text: `Hi ${name || 'Founder'}, ${description} ${url}\n\n${expiry}`,
      }),
    });
    const payload = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(payload.message || 'Email could not be delivered');
    return { delivery: 'email', messageId: payload.id };
  }
}
