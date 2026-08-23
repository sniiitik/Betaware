export async function parseBody(request) {
  const chunks = [];

  for await (const chunk of request) {
    chunks.push(chunk);
  }

  if (chunks.length === 0) {
    return {};
  }

  return JSON.parse(Buffer.concat(chunks).toString('utf8'));
}

export function enhanceResponse(response) {
  response.cookie = (name, value, options = {}) => {
    const parts = [`${name}=${encodeURIComponent(value)}`];

    if (options.httpOnly) {
      parts.push('HttpOnly');
    }

    if (options.sameSite) {
      parts.push(`SameSite=${options.sameSite}`);
    }

    if (options.path) {
      parts.push(`Path=${options.path}`);
    }

    if (options.maxAge) {
      parts.push(`Max-Age=${options.maxAge}`);
    }

    response.setHeader('Set-Cookie', parts.join('; '));
  };

  response.clearCookie = (name) => {
    response.setHeader(
      'Set-Cookie',
      `${name}=; Path=/; Max-Age=0; HttpOnly; SameSite=Lax`,
    );
  };

  response.json = (statusCode, payload) => {
    response.statusCode = statusCode;
    response.setHeader('Access-Control-Allow-Origin', 'http://localhost:5173');
    response.setHeader('Access-Control-Allow-Credentials', 'true');
    response.setHeader(
      'Access-Control-Allow-Headers',
      'Authorization, Content-Type, X-Betaware-Session',
    );
    response.setHeader('Access-Control-Allow-Methods', 'GET,POST,OPTIONS');
    response.setHeader('Content-Type', 'application/json');
    response.end(JSON.stringify(payload));
  };

  return response;
}

export function parseCookies(request) {
  if (!request.headers.cookie) {
    return {};
  }

  return request.headers.cookie.split(';').reduce((cookies, pair) => {
    const [rawKey, ...rest] = pair.trim().split('=');
    cookies[rawKey] = decodeURIComponent(rest.join('='));
    return cookies;
  }, {});
}
