export async function listUsers(request, response, { authService, userService }) {
  const session = await authService.requireAdmin(request.cookies, request.headers);
  if (!session) {
    response.json(403, {
      error: 'Admin access required',
    });
    return;
  }

  const users = await userService.getUsers();
  response.json(200, {
    users,
  });
}

export async function updateUserRole(request, response, { authService, userService }) {
  const session = await authService.requireAdmin(request.cookies, request.headers);
  if (!session) {
    response.json(403, {
      error: 'Admin access required',
    });
    return;
  }

  try {
    const user = await userService.updateRole(
      request.params.id,
      request.body.role,
      session.user,
    );
    response.json(200, {
      user,
    });
  } catch (error) {
    response.json(400, {
      error: error.message,
    });
  }
}
