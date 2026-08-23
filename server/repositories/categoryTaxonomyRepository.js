export class CategoryTaxonomyRepository {
  constructor(store) {
    this.store = store;
  }

  async findAll() {
    const taxonomy = await this.store.read();
    return taxonomy.flatMap((group) =>
      group.topics.map((topic, index) => ({
        slug: topic.slug,
        name: topic.name,
        icon: topic.icon,
        description: topic.description,
        featured: Boolean(topic.featured),
        order: topic.order ?? index,
        group: {
          slug: group.slug,
          name: group.name,
          icon: group.icon,
          description: group.description,
          order: group.order ?? 0,
        },
      })),
    );
  }

  async findBySlug(slug) {
    const categories = await this.findAll();
    return categories.find((category) => category.slug === slug) || null;
  }

  async findTaxonomy() {
    const taxonomy = await this.store.read();
    return taxonomy.map((group) => ({
      ...group,
      topics: group.topics.map((topic, index) => ({
        ...topic,
        featured: Boolean(topic.featured),
        order: topic.order ?? index,
      })),
    }));
  }
}
