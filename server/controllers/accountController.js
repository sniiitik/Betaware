export async function updateProfile(request, response, { authService }) {
  const session = await authService.getSessionUser(request.cookies, request.headers);
  if (!session) return response.json(401, { error: 'Login required' });
  try {
    const user = await authService.updateProfile(session.user.id, request.body);
    response.json(200, { user });
  } catch (error) {
    response.json(400, { error: error.message });
  }
}

export async function changePassword(request, response, { authService }) {
  const session = await authService.getSessionUser(request.cookies, request.headers);
  if (!session) return response.json(401, { error: 'Login required' });
  try {
    response.json(200, await authService.changePassword(session.user.id, request.body));
  } catch (error) {
    response.json(400, { error: error.message });
  }
}

export async function requestPasswordReset(request, response, { authService }) {
  try {
    response.json(200, await authService.requestPasswordReset(request.body.email));
  } catch {
    response.json(200, { message: 'If an account exists for that email, a password reset link has been sent.' });
  }
}

export async function resetPassword(request, response, { authService }) {
  try {
    response.json(200, await authService.resetPassword(request.body.token, request.body.newPassword));
  } catch (error) {
    response.json(400, { error: error.message });
  }
}

export async function requestEmailChange(request, response, { authService }) {
  const session = await authService.getSessionUser(request.cookies, request.headers);
  if (!session) return response.json(401, { error: 'Login required' });
  try {
    response.json(200, await authService.requestEmailChange(session.user.id, request.body));
  } catch (error) {
    response.json(400, { error: error.message });
  }
}

export async function confirmEmailChange(request, response, { authService }) {
  try {
    response.json(200, await authService.confirmEmailChange(request.body.token));
  } catch (error) {
    response.json(400, { error: error.message });
  }
}

export async function deleteAccount(request, response, { authService }) {
  const session = await authService.getSessionUser(request.cookies, request.headers);
  if (!session) return response.json(401, { error: 'Login required' });
  try {
    const result = await authService.deleteAccount(session.user.id, request.body);
    response.clearCookie(authService.cookieName);
    response.json(200, result);
  } catch (error) {
    response.json(400, { error: error.message });
  }
}
