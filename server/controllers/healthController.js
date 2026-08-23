export function getHealth(_request, response) {
  response.json(200, {
    ok: true,
    service: 'betaware-api',
  });
}
