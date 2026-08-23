import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const config = {
  dataDir: path.join(__dirname, 'data'),
  uploadDir: path.join(__dirname, '..', 'uploads'),
  host: '127.0.0.1',
  port: Number(process.env.PORT || 4000),
  databaseProvider: process.env.DATABASE_PROVIDER || 'json',
  authCookieName: process.env.AUTH_COOKIE_NAME || 'betaware_session',
  authSessionTtlDays: Number(process.env.AUTH_SESSION_TTL_DAYS || 14),
  authAdminEmails: (process.env.AUTH_ADMIN_EMAILS || '')
    .split(',')
    .map((email) => email.trim().toLowerCase())
    .filter(Boolean),
  authOwnerEmails: (process.env.AUTH_OWNER_EMAILS || '')
    .split(',')
    .map((email) => email.trim().toLowerCase())
    .filter(Boolean),
  appBaseUrl: process.env.APP_BASE_URL || 'http://localhost:5173',
  emailFrom: process.env.EMAIL_FROM || '',
  resendApiKey: process.env.RESEND_API_KEY || '',
};
