const API_BASE = '/api';
const SESSION_TOKEN_KEY = 'betaware_session_token';
const SESSION_USER_KEY = 'betaware_session_user';

function getStoredSessionToken() {
  return window.localStorage.getItem(SESSION_TOKEN_KEY);
}

export function hasStoredSessionToken() {
  return Boolean(getStoredSessionToken());
}

export function getStoredSessionUser() {
  const raw = window.localStorage.getItem(SESSION_USER_KEY);
  if (!raw) {
    return null;
  }

  try {
    return JSON.parse(raw);
  } catch {
    window.localStorage.removeItem(SESSION_USER_KEY);
    return null;
  }
}

function storeSessionToken(token) {
  if (!token) {
    window.localStorage.removeItem(SESSION_TOKEN_KEY);
    return;
  }

  window.localStorage.setItem(SESSION_TOKEN_KEY, token);
}

export function storeSessionUser(user) {
  if (!user) {
    window.localStorage.removeItem(SESSION_USER_KEY);
    return;
  }

  window.localStorage.setItem(SESSION_USER_KEY, JSON.stringify(user));
}

async function readJson(path, options = {}) {
  const sessionToken = getStoredSessionToken();
  const { headers: optionHeaders = {}, ...requestOptions } = options;
  const response = await fetch(`${API_BASE}${path}`, {
    ...requestOptions,
    headers: {
      'Content-Type': 'application/json',
      ...(sessionToken ? { Authorization: `Bearer ${sessionToken}` } : {}),
      ...(sessionToken ? { 'X-Betaware-Session': sessionToken } : {}),
      ...optionHeaders,
    },
    credentials: 'include',
  });

  if (response.status === 404 && options.allowNotFound) {
    return null;
  }

  let payload = null;

  try {
    payload = await response.json();
  } catch {
    payload = null;
  }

  if (!response.ok) {
    throw new Error(payload?.error || payload?.message || `Request failed: ${response.status}`);
  }

  return payload;
}

export async function fetchProducts() {
  const payload = await readJson('/products');
  return payload.products;
}

export async function fetchBrowseProducts(params = {}) {
  const query = new URLSearchParams();

  Object.entries(params).forEach(([key, value]) => {
    if (value) {
      query.set(key, value);
    }
  });

  return readJson(`/browse?${query.toString()}`);
}

export async function fetchProduct(slug) {
  const payload = await readJson(`/products/${slug}`, {
    allowNotFound: true,
  });
  return payload?.product ?? null;
}

export async function fetchCategories() {
  const payload = await readJson('/categories');
  return payload.categories;
}

export async function fetchCategoryTaxonomy() {
  return readJson('/categories/taxonomy');
}

export async function fetchTrending(range = 'week') {
  return readJson(`/trending?range=${range}`);
}

export async function fetchCategoryCatalog(slug) {
  return readJson(`/categories/${slug}/products`, {
    allowNotFound: true,
  });
}

export async function fetchArchive({ year, month, day }) {
  return readJson(`/archive/${year}/${month}/${day}`, {
    allowNotFound: true,
  });
}

export async function fetchSubmissions() {
  const payload = await readJson('/submissions');
  return payload.submissions;
}

export async function fetchMySubmissions() {
  const payload = await readJson('/me/submissions');
  return payload.submissions;
}

export async function fetchSession() {
  const payload = await readJson('/auth/session');
  if (payload?.sessionToken && payload?.user) {
    storeSessionToken(payload.sessionToken);
    storeSessionUser(payload.user);
  } else {
    storeSessionToken(null);
    storeSessionUser(null);
  }
  return payload?.user || null;
}

export async function registerUser(input) {
  const payload = await readJson('/auth/register', {
    method: 'POST',
    body: JSON.stringify(input),
  });
  storeSessionToken(payload.sessionToken);
  storeSessionUser(payload.user);
  return payload;
}

export async function loginUser(input) {
  const payload = await readJson('/auth/login', {
    method: 'POST',
    body: JSON.stringify(input),
  });
  storeSessionToken(payload.sessionToken);
  storeSessionUser(payload.user);
  return payload.user;
}

export async function logoutUser() {
  try {
    return await readJson('/auth/logout', {
      method: 'POST',
    });
  } finally {
    storeSessionToken(null);
    storeSessionUser(null);
  }
}

export async function sendVerificationEmail() {
  return readJson('/auth/verify-email/send', {
    method: 'POST',
  });
}

export async function verifyEmailToken(token) {
  return readJson(`/auth/verify-email?token=${encodeURIComponent(token)}`);
}

export async function fetchAdminUsers() {
  const payload = await readJson('/admin/users');
  return payload.users;
}

export async function updateAdminUserRole(id, role) {
  const payload = await readJson(`/admin/users/${id}/role`, {
    method: 'POST',
    body: JSON.stringify({ role }),
  });
  return payload.user;
}

export async function createSubmission(submission) {
  return readJson('/submissions', {
    method: 'POST',
    body: JSON.stringify(submission),
  });
}

function readFileAsBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result).split(',')[1]);
    reader.onerror = () => reject(new Error(`Could not read ${file.name}.`));
    reader.readAsDataURL(file);
  });
}

export async function uploadImage(file) {
  const data = await readFileAsBase64(file);
  const payload = await readJson('/uploads/images', {
    method: 'POST',
    body: JSON.stringify({
      data,
      fileName: file.name,
      mimeType: file.type,
    }),
  });
  return payload.asset;
}

export async function approveSubmission(id) {
  return readJson(`/admin/submissions/${id}/approve`, {
    method: 'POST',
  });
}

export async function rejectSubmission(id) {
  return readJson(`/admin/submissions/${id}/reject`, {
    method: 'POST',
  });
}

export async function transitionSubmission(id, input) {
  return readJson(`/admin/submissions/${id}/status`, {
    method: 'POST',
    body: JSON.stringify(input),
  });
}

export async function resubmitSubmission(id, note) {
  return readJson(`/me/submissions/${id}/resubmit`, {
    method: 'POST',
    body: JSON.stringify({ note }),
  });
}

export async function updateAccountProfile(input) {
  const payload = await readJson('/account/profile', { method: 'POST', body: JSON.stringify(input) });
  storeSessionUser(payload.user);
  return payload.user;
}

export async function changeAccountPassword(input) {
  return readJson('/account/password', { method: 'POST', body: JSON.stringify(input) });
}

export async function requestPasswordReset(email) {
  return readJson('/auth/password-reset/request', {
    method: 'POST',
    body: JSON.stringify({ email }),
  });
}

export async function resetPassword(token, newPassword) {
  return readJson('/auth/password-reset/confirm', {
    method: 'POST',
    body: JSON.stringify({ token, newPassword }),
  });
}

export async function requestAccountEmailChange(input) {
  return readJson('/account/email-change/request', {
    method: 'POST',
    body: JSON.stringify(input),
  });
}

export async function confirmAccountEmailChange(token) {
  const payload = await readJson('/account/email-change/confirm', {
    method: 'POST',
    body: JSON.stringify({ token }),
  });
  storeSessionUser(payload.user);
  return payload;
}

export async function deleteAccount(input) {
  const payload = await readJson('/account/delete', {
    method: 'POST',
    body: JSON.stringify(input),
  });
  storeSessionToken(null);
  storeSessionUser(null);
  return payload;
}

export async function submitProductReport(slug, input) {
  return readJson(`/products/${encodeURIComponent(slug)}/reports`, {
    method: 'POST',
    body: JSON.stringify(input),
  });
}

export async function fetchAdminReports() {
  const payload = await readJson('/admin/reports');
  return payload.reports;
}

export async function resolveAdminReport(id, input) {
  const payload = await readJson(`/admin/reports/${id}/status`, {
    method: 'POST',
    body: JSON.stringify(input),
  });
  return payload.report;
}
