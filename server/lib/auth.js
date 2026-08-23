import crypto from 'node:crypto';

const KEY_LENGTH = 64;

export function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const derivedKey = crypto.scryptSync(password, salt, KEY_LENGTH).toString('hex');
  return `${salt}:${derivedKey}`;
}

export function verifyPassword(password, storedHash) {
  const [salt, expectedKey] = storedHash.split(':');
  const derivedKey = crypto.scryptSync(password, salt, KEY_LENGTH).toString('hex');

  return crypto.timingSafeEqual(
    Buffer.from(derivedKey, 'hex'),
    Buffer.from(expectedKey, 'hex'),
  );
}

export function createSessionToken() {
  return crypto.randomBytes(32).toString('hex');
}

export function hashSessionToken(token) {
  return crypto.createHash('sha256').update(token).digest('hex');
}

export function createVerificationToken() {
  return crypto.randomBytes(32).toString('hex');
}

export function hashVerificationToken(token) {
  return crypto.createHash('sha256').update(token).digest('hex');
}
