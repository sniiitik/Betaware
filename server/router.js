import { parseBody, enhanceResponse, parseCookies } from './lib/request.js';

function tokenize(pathname) {
  return pathname.split('/').filter(Boolean);
}

function matchPath(pattern, pathname) {
  const patternParts = tokenize(pattern);
  const pathParts = tokenize(pathname);

  if (patternParts.length !== pathParts.length) {
    return null;
  }

  const params = {};

  for (let index = 0; index < patternParts.length; index += 1) {
    const part = patternParts[index];
    const value = pathParts[index];

    if (part.startsWith(':')) {
      params[part.slice(1)] = value;
      continue;
    }

    if (part !== value) {
      return null;
    }
  }

  return params;
}

export function createRouter(services) {
  const routes = [];

  return {
    get(path, handler) {
      routes.push({ method: 'GET', path, handler });
    },
    post(path, handler) {
      routes.push({ method: 'POST', path, handler });
    },
    async handle(request, rawResponse) {
      const response = enhanceResponse(rawResponse);

      if (request.method === 'OPTIONS') {
        response.json(204, {});
        return;
      }

      const url = new URL(request.url, 'http://127.0.0.1');
      const route = routes.find((candidate) => {
        if (candidate.method !== request.method) {
          return false;
        }

        return Boolean(matchPath(candidate.path, url.pathname));
      });

      if (!route) {
        response.json(404, {
          error: 'Route not found',
        });
        return;
      }

      try {
        const params = matchPath(route.path, url.pathname);
        const body = request.method === 'POST' ? await parseBody(request) : {};

        await route.handler(
          {
            body,
            cookies: parseCookies(request),
            headers: request.headers,
            params,
            query: Object.fromEntries(url.searchParams.entries()),
          },
          response,
          services,
        );
      } catch (error) {
        response.json(500, {
          error: 'Internal server error',
        });
      }
    },
  };
}
