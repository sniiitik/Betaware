export async function sendVerificationEmail(request, response, { authService }) {
  const session = await authService.getSessionUser(request.cookies, request.headers);

  if (!session) {
    response.json(401, {
      error: 'Login required',
    });
    return;
  }

  try {
    const result = await authService.sendVerificationEmail(session.user.id);
    response.json(200, result);
  } catch (error) {
    response.json(400, {
      error: error.message,
    });
  }
}

export async function verifyEmail(request, response, { authService }) {
  try {
    const result = await authService.verifyEmailToken(request.query.token);
    response.json(200, result);
  } catch (error) {
    response.json(400, {
      error: error.message,
    });
  }
}
