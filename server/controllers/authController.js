export async function register(request, response, { authService }) {
  try {
    const result = await authService.register(request.body);
    response.cookie(result.cookie.name, result.cookie.value, result.cookie.options);
    response.json(201, {
      sessionToken: result.sessionToken,
      user: result.user,
      verificationPreviewUrl: result.verificationPreviewUrl,
    });
  } catch (error) {
    response.json(400, {
      error: error.message,
    });
  }
}

export async function login(request, response, { authService }) {
  try {
    const result = await authService.login(request.body);
    response.cookie(result.cookie.name, result.cookie.value, result.cookie.options);
    response.json(200, {
      sessionToken: result.sessionToken,
      user: result.user,
    });
  } catch (error) {
    response.json(401, {
      error: error.message,
    });
  }
}

export async function logout(request, response, { authService }) {
  await authService.logout(request.cookies, request.headers);
  response.clearCookie(authService.cookieName);
  response.json(200, {
    ok: true,
  });
}

export async function getSession(request, response, { authService }) {
  const session = await authService.getSessionUser(request.cookies, request.headers);
  response.json(200, {
    sessionToken: session?.sessionToken || null,
    user: session?.user || null,
  });
}
