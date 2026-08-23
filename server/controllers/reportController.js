export async function createReport(request, response, { authService, reportService }) {
  try {
    const session = await authService.getSessionUser(request.cookies, request.headers);
    const report = await reportService.create(request.params.slug, request.body, session?.user || null);
    response.json(201, { report, message: 'Report submitted for editorial review.' });
  } catch (error) {
    response.json(error.message === 'Product not found.' ? 404 : 400, { error: error.message });
  }
}

export async function listReports(request, response, { authService, reportService }) {
  const session = await authService.requireEditorial(request.cookies, request.headers);
  if (!session) return response.json(403, { error: 'Editorial access required' });
  response.json(200, { reports: await reportService.list() });
}

export async function resolveReport(request, response, { authService, reportService }) {
  const session = await authService.requireEditorial(request.cookies, request.headers);
  if (!session) return response.json(403, { error: 'Editorial access required' });
  try {
    response.json(200, { report: await reportService.resolve(request.params.id, request.body, session.user) });
  } catch (error) {
    response.json(400, { error: error.message });
  }
}
