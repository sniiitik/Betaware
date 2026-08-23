export async function listProducts(_request, response, { productService }) {
  const products = await productService.getProducts();

  response.json(200, {
    products,
  });
}

export async function getProduct(request, response, { productService }) {
  const product = await productService.getProductBySlug(request.params.slug);

  if (!product) {
    response.json(404, {
      error: 'Product not found',
    });
    return;
  }

  response.json(200, {
    product,
  });
}

export async function browseProducts(request, response, { productService }) {
  const catalog = await productService.browseProducts(request.query);

  response.json(200, catalog);
}

export async function getTrendingProducts(request, response, { productService }) {
  const payload = await productService.getTrendingProducts(request.query.range);

  response.json(200, payload);
}

export async function getArchive(request, response, { productService }) {
  const archive = await productService.getArchiveByDay(
    request.params.year,
    request.params.month,
    request.params.day,
  );

  response.json(200, archive);
}

export async function getCategoryCatalog(request, response, { productService }) {
  const payload = await productService.getProductsByCategory(request.params.slug);

  response.json(200, payload);
}
