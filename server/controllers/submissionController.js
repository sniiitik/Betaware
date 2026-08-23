export async function createSubmission(request, response, { authService, productService, submissionService }) {
  const session = await authService.getSessionUser(request.cookies, request.headers);

  if (!session) {
    response.json(401, {
      error: 'Login required',
    });
    return;
  }

  try {
    const submission = await submissionService.createSubmission(
      {
        ...request.body,
        founderId: session.user.id,
      },
      productService,
    );

    response.json(201, {
      submission,
      message: 'Submission created',
    });
  } catch (error) {
    response.json(400, {
      error: error.message,
    });
  }
}

export async function listSubmissions(request, response, { authService, submissionService }) {
  const session = await authService.requireEditorial(request.cookies, request.headers);

  if (!session) {
    response.json(403, {
      error: 'Editorial access required',
    });
    return;
  }

  const submissions = await submissionService.getSubmissions();

  response.json(200, {
    submissions,
  });
}

export async function approveSubmission(request, response, services) {
  const session = await services.authService.requireAdmin(request.cookies, request.headers);

  if (!session) {
    response.json(403, {
      error: 'Admin access required',
    });
    return;
  }

  try {
    const result = await services.submissionService.approveSubmission(
      request.params.id,
      session.user,
      services.productService,
    );

    response.json(200, result);
  } catch (error) {
    const isMissing = error.message === 'Submission not found';
    const isDuplicate = error.message.includes('already exists in Betaware');
    console.error('Submission approval failed:', error.message);
    response.json(isMissing ? 404 : 409, {
      error: isMissing
        ? error.message
        : isDuplicate
          ? error.message
        : 'We could not publish this product. The submission is still safe to retry.',
    });
  }
}

export async function rejectSubmission(request, response, { authService, submissionService }) {
  const session = await authService.requireAdmin(request.cookies, request.headers);

  if (!session) {
    response.json(403, {
      error: 'Admin access required',
    });
    return;
  }

  try {
    const result = await submissionService.rejectSubmission(
      request.params.id,
      session.user,
      request.body.note,
    );

    response.json(200, result);
  } catch (error) {
    response.json(404, {
      error: error.message,
    });
  }
}

export async function transitionSubmission(request, response, services) {
  const session = await services.authService.requireEditorial(request.cookies, request.headers);

  if (!session) {
    response.json(403, { error: 'Editorial access required' });
    return;
  }

  try {
    const result = await services.submissionService.transitionSubmission(
      request.params.id,
      request.body,
      session.user,
      services.productService,
    );
    response.json(200, result);
  } catch (error) {
    response.json(error.message === 'Submission not found' ? 404 : 409, {
      error: error.message,
    });
  }
}

export async function resubmitSubmission(request, response, { authService, submissionService }) {
  const session = await authService.getSessionUser(request.cookies, request.headers);

  if (!session) {
    response.json(401, { error: 'Login required' });
    return;
  }

  try {
    const result = await submissionService.resubmitSubmission(
      request.params.id,
      session.user.id,
      request.body.note,
    );
    response.json(200, result);
  } catch (error) {
    response.json(error.message === 'Submission not found' ? 404 : 409, {
      error: error.message,
    });
  }
}

export async function listMySubmissions(request, response, { authService, submissionService }) {
  const session = await authService.getSessionUser(request.cookies, request.headers);

  if (!session) {
    response.json(401, {
      error: 'Login required',
    });
    return;
  }

  const submissions = await submissionService.getSubmissionsByFounder(session.user.id);

  response.json(200, {
    submissions,
  });
}
