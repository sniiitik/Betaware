import {
  createSessionToken,
  createVerificationToken,
  hashPassword,
  hashSessionToken,
  hashVerificationToken,
  verifyPassword,
} from '../lib/auth.js';

export class AuthService {
  constructor(
    userRepository,
    sessionRepository,
    verificationTokenRepository,
    accountTokenRepository,
    config,
    emailService,
  ) {
    this.userRepository = userRepository;
    this.sessionRepository = sessionRepository;
    this.verificationTokenRepository = verificationTokenRepository;
    this.accountTokenRepository = accountTokenRepository;
    this.cookieName = config.authCookieName;
    this.sessionTtlDays = config.authSessionTtlDays;
    this.adminEmails = config.authAdminEmails;
    this.ownerEmails = config.authOwnerEmails;
    this.appBaseUrl = config.appBaseUrl;
    this.emailService = emailService;
  }

  async register(input) {
    const email = input.email?.trim().toLowerCase();
    const name = input.name?.trim();
    const username = input.username?.trim().toLowerCase();
    const password = input.password?.trim();

    if (!email || !name || !username || !password) {
      throw new Error('Name, username, email, and password are required');
    }

    const existingUser = await this.userRepository.findByEmail(email);
    if (existingUser) {
      throw new Error('An account with that email already exists');
    }

    const user = await this.userRepository.create({
      id: `user_${Date.now()}`,
      email,
      name,
      username,
      passwordHash: hashPassword(password),
      role: this.ownerEmails.includes(email)
        ? 'owner'
        : this.adminEmails.includes(email)
          ? 'admin'
          : 'member',
      emailVerifiedAt: null,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });

    const session = await this.createSession(user);
    const verification = await this.sendVerificationEmail(user.id);

    return {
      ...session,
      verificationPreviewUrl: verification.verificationPreviewUrl,
    };
  }

  async login(input) {
    const email = input.email?.trim().toLowerCase();
    const password = input.password?.trim();

    if (!email || !password) {
      throw new Error('Email and password are required');
    }

    const user = await this.userRepository.findByEmail(email);
    if (!user || !verifyPassword(password, user.passwordHash)) {
      throw new Error('Invalid email or password');
    }

    return this.createSession(user);
  }

  async updateProfile(userId, input) {
    const user = await this.userRepository.findById(userId);
    const name = input.name?.trim();
    const username = input.username?.trim().toLowerCase();
    if (!user || !name || !username || !/^[a-z0-9_-]{3,30}$/.test(username)) {
      throw new Error('Use a name and a 3-30 character username with letters, numbers, underscores, or dashes.');
    }
    const existing = await this.userRepository.findByUsername(username);
    if (existing && existing.id !== userId) throw new Error('That username is already taken.');
    const updated = await this.userRepository.update({ ...user, name, username, updatedAt: new Date().toISOString() });
    return this.toSafeUser(updated);
  }

  async changePassword(userId, input) {
    const user = await this.userRepository.findById(userId);
    if (!user || !verifyPassword(input.currentPassword || '', user.passwordHash)) {
      throw new Error('Your current password is incorrect.');
    }
    if (!input.newPassword || input.newPassword.length < 8) {
      throw new Error('The new password must be at least 8 characters.');
    }
    if (input.newPassword === input.currentPassword) {
      throw new Error('Choose a password different from your current password.');
    }
    await this.userRepository.update({ ...user, passwordHash: hashPassword(input.newPassword), updatedAt: new Date().toISOString() });
    return { message: 'Password updated successfully' };
  }

  async deleteAccount(userId, input) {
    const user = await this.userRepository.findById(userId);
    if (!user || !verifyPassword(input.password || '', user.passwordHash)) {
      throw new Error('Your current password is incorrect.');
    }
    if (input.confirmation !== 'DELETE') {
      throw new Error('Type DELETE exactly to confirm account deletion.');
    }
    if (user.role === 'owner') {
      throw new Error('Transfer platform ownership before deleting the owner account.');
    }
    await Promise.all([
      this.sessionRepository.deleteByUserId(user.id),
      this.verificationTokenRepository.deleteByUserId(user.id),
      this.accountTokenRepository.deleteByUserId(user.id),
    ]);
    await this.userRepository.delete(user.id);
    return { message: 'Your Betaware account has been permanently deleted.' };
  }

  async requestPasswordReset(emailInput) {
    const email = emailInput?.trim().toLowerCase();
    const genericMessage = 'If an account exists for that email, a password reset link has been sent.';
    if (!email) return { message: genericMessage, resetPreviewUrl: null };

    const user = await this.userRepository.findByEmail(email);
    if (!user) return { message: genericMessage, resetPreviewUrl: null };

    await this.accountTokenRepository.deleteForUser(user.id, 'password_reset');
    const rawToken = createVerificationToken();
    const expiresAt = new Date(Date.now() + 60 * 60 * 1000);
    await this.accountTokenRepository.create({
      tokenHash: hashVerificationToken(rawToken),
      kind: 'password_reset',
      userId: user.id,
      expiresAt: expiresAt.toISOString(),
      createdAt: new Date().toISOString(),
    });

    const resetUrl = `${this.appBaseUrl}/reset-password?token=${rawToken}`;
    const delivery = await this.emailService.sendPasswordReset({
      name: user.name,
      to: user.email,
      resetUrl,
    });
    return {
      message: genericMessage,
      resetPreviewUrl: delivery.delivery === 'preview' ? resetUrl : null,
    };
  }

  async resetPassword(rawToken, newPassword) {
    if (!newPassword || newPassword.length < 8) {
      throw new Error('The new password must be at least 8 characters.');
    }
    const token = rawToken
      ? await this.accountTokenRepository.find(hashVerificationToken(rawToken), 'password_reset')
      : null;
    if (!token || new Date(token.expiresAt) < new Date()) {
      throw new Error('This password reset link is invalid or expired.');
    }

    const user = await this.userRepository.findById(token.userId);
    if (!user) throw new Error('This password reset link is invalid or expired.');
    await this.userRepository.update({
      ...user,
      passwordHash: hashPassword(newPassword),
      updatedAt: new Date().toISOString(),
    });
    await Promise.all([
      this.accountTokenRepository.delete(token.tokenHash),
      this.sessionRepository.deleteByUserId(user.id),
    ]);
    return { message: 'Password reset successfully. Log in with your new password.' };
  }

  async requestEmailChange(userId, input) {
    const user = await this.userRepository.findById(userId);
    const newEmail = input.newEmail?.trim().toLowerCase();
    if (!user || !verifyPassword(input.password || '', user.passwordHash)) {
      throw new Error('Your current password is incorrect.');
    }
    if (!newEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(newEmail)) {
      throw new Error('Enter a valid new email address.');
    }
    if (newEmail === user.email) throw new Error('That is already your account email.');
    if (await this.userRepository.findByEmail(newEmail)) {
      throw new Error('An account with that email already exists.');
    }

    await this.accountTokenRepository.deleteForUser(user.id, 'email_change');
    const rawToken = createVerificationToken();
    const expiresAt = new Date(Date.now() + 2 * 60 * 60 * 1000);
    await this.accountTokenRepository.create({
      tokenHash: hashVerificationToken(rawToken),
      kind: 'email_change',
      payload: { newEmail },
      userId: user.id,
      expiresAt: expiresAt.toISOString(),
      createdAt: new Date().toISOString(),
    });
    const confirmationUrl = `${this.appBaseUrl}/confirm-email-change?token=${rawToken}`;
    const delivery = await this.emailService.sendEmailChange({
      name: user.name,
      to: newEmail,
      confirmationUrl,
    });
    return {
      message: `We sent a confirmation link to ${newEmail}.`,
      confirmationPreviewUrl: delivery.delivery === 'preview' ? confirmationUrl : null,
    };
  }

  async confirmEmailChange(rawToken) {
    const token = rawToken
      ? await this.accountTokenRepository.find(hashVerificationToken(rawToken), 'email_change')
      : null;
    if (!token || new Date(token.expiresAt) < new Date() || !token.payload?.newEmail) {
      throw new Error('This email change link is invalid or expired.');
    }
    const user = await this.userRepository.findById(token.userId);
    const existing = await this.userRepository.findByEmail(token.payload.newEmail);
    if (!user || (existing && existing.id !== user.id)) {
      throw new Error('That email address is no longer available.');
    }
    const updated = await this.userRepository.update({
      ...user,
      email: token.payload.newEmail,
      emailVerifiedAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });
    await this.accountTokenRepository.delete(token.tokenHash);
    return { user: this.toSafeUser(updated), message: 'Your email address has been updated.' };
  }

  async logout(cookies = {}, headers = {}) {
    const tokens = this.getRequestTokens(cookies, headers);

    await Promise.all(
      tokens.map((token) =>
        this.sessionRepository.deleteByTokenHash(hashSessionToken(token)),
      ),
    );
  }

  async getSessionUser(cookies = {}, headers = {}) {
    const tokens = this.getRequestTokens(cookies, headers);

    for (const token of tokens) {
      const session = await this.sessionRepository.findByTokenHash(
        hashSessionToken(token),
      );

      if (session?.user && new Date(session.expiresAt) >= new Date()) {
        return {
          sessionToken: token,
          user: this.toSafeUser(session.user),
        };
      }
    }

    return null;
  }

  async requireAdmin(cookies = {}, headers = {}) {
    const session = await this.getSessionUser(cookies, headers);
    if (!session || !['admin', 'owner'].includes(session.user.role)) {
      return null;
    }
    return session;
  }

  async requireEditorial(cookies = {}, headers = {}) {
    const session = await this.getSessionUser(cookies, headers);
    if (!session || !['reviewer', 'admin', 'owner'].includes(session.user.role)) {
      return null;
    }
    return session;
  }

  async syncConfiguredRoles() {
    const configuredRoles = [
      ...this.adminEmails.map((email) => ({ email, role: 'admin' })),
      ...this.ownerEmails.map((email) => ({ email, role: 'owner' })),
    ];

    for (const configured of configuredRoles) {
      const user = await this.userRepository.findByEmail(configured.email);
      if (user && user.role !== configured.role) {
        await this.userRepository.update({
          ...user,
          role: configured.role,
          updatedAt: new Date().toISOString(),
        });
      }
    }
  }

  async sendVerificationEmail(userId) {
    const user = await this.userRepository.findById(userId);
    if (!user) {
      throw new Error('User not found');
    }

    if (user.emailVerifiedAt) {
      throw new Error('Email already verified');
    }

    await this.verificationTokenRepository.deleteByUserId(userId);

    const rawToken = createVerificationToken();
    const expiresAt = new Date();
    expiresAt.setHours(expiresAt.getHours() + 72);

    await this.verificationTokenRepository.create({
      id: `verify_${Date.now()}`,
      tokenHash: hashVerificationToken(rawToken),
      userId,
      expiresAt: expiresAt.toISOString(),
      createdAt: new Date().toISOString(),
    });

    const verificationPreviewUrl = `${this.appBaseUrl}/verify-email?token=${rawToken}`;

    const emailResult = await this.emailService.sendVerification({
      name: user.name,
      to: user.email,
      verificationUrl: verificationPreviewUrl,
    });

    if (emailResult.delivery === 'preview') {
      console.log(`Betaware verification preview for ${user.email}: ${verificationPreviewUrl}`);
    }

    return {
      delivery: emailResult.delivery,
      message:
        emailResult.delivery === 'email'
          ? 'Verification email sent'
          : 'Verification link generated for local development',
      verificationPreviewUrl:
        emailResult.delivery === 'preview' ? verificationPreviewUrl : null,
    };
  }

  async verifyEmailToken(rawToken) {
    if (!rawToken) {
      throw new Error('Verification token is required');
    }

    const token = await this.verificationTokenRepository.findByTokenHash(
      hashVerificationToken(rawToken),
    );

    if (!token || new Date(token.expiresAt) < new Date()) {
      throw new Error('Verification link is invalid or expired');
    }

    const user = await this.userRepository.findById(token.userId);
    if (!user) {
      throw new Error('User not found');
    }

    const updatedUser = await this.userRepository.update({
      ...user,
      emailVerifiedAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });

    await this.verificationTokenRepository.deleteByTokenHash(token.tokenHash);

    return {
      user: this.toSafeUser(updatedUser),
      message: 'Email verified successfully',
    };
  }

  async createSession(user) {
    const rawToken = createSessionToken();
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + this.sessionTtlDays);

    await this.sessionRepository.create({
      id: `session_${Date.now()}`,
      tokenHash: hashSessionToken(rawToken),
      userId: user.id,
      expiresAt: expiresAt.toISOString(),
      createdAt: new Date().toISOString(),
    });

    return {
      user: this.toSafeUser(user),
      sessionToken: rawToken,
      cookie: {
        name: this.cookieName,
        value: rawToken,
        options: {
          httpOnly: true,
          sameSite: 'Lax',
          path: '/',
          maxAge: this.sessionTtlDays * 24 * 60 * 60,
        },
      },
    };
  }

  toSafeUser(user) {
    return {
      id: user.id,
      email: user.email,
      name: user.name,
      username: user.username,
      role: user.role,
      emailVerifiedAt: user.emailVerifiedAt,
    };
  }

  getRequestTokens(cookies = {}, headers = {}) {
    const authorization = headers.authorization || '';
    const bearerToken = authorization.startsWith('Bearer ')
      ? authorization.slice(7).trim()
      : null;

    return [
      bearerToken,
      headers['x-betaware-session'],
      cookies[this.cookieName],
    ].filter((token, index, tokens) => token && tokens.indexOf(token) === index);
  }
}
