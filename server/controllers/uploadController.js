export async function uploadImage(request, response, { authService, uploadService }) {
  const session = await authService.getSessionUser(request.cookies, request.headers);

  if (!session) {
    response.json(401, { error: 'Login required' });
    return;
  }

  try {
    const asset = await uploadService.saveImage(request.body);
    response.json(201, { asset });
  } catch (error) {
    response.json(400, { error: error.message });
  }
}
