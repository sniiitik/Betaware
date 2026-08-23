export async function listCategories(_request, response, { categoryService }) {
  const categories = await categoryService.getCategories();

  response.json(200, {
    categories,
  });
}

export async function listCategoryTaxonomy(_request, response, { categoryService }) {
  const taxonomy = await categoryService.getTaxonomy();

  response.json(200, taxonomy);
}
