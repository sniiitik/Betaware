export class ProductRepository {
  constructor(store) {
    this.store = store;
  }

  async findAll() {
    return this.store.read();
  }

  async findBySlug(slug) {
    const products = await this.findAll();
    return products.find((product) => product.slug === slug) || null;
  }

  async create(product) {
    const products = await this.findAll();
    const nextProducts = [product, ...products];
    await this.store.write(nextProducts);
    return product;
  }

  async update(id, product) {
    const products = await this.findAll();
    const updated = { ...product, id };
    await this.store.write(products.map((item) => (item.id === id ? updated : item)));
    return updated;
  }
}
