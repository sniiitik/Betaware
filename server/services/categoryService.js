export class CategoryService {
  constructor(categoryRepository) {
    this.categoryRepository = categoryRepository;
  }

  async getCategories() {
    return this.categoryRepository.findAll();
  }

  async getCategoryBySlug(slug) {
    return this.categoryRepository.findBySlug(slug);
  }

  async getTaxonomy() {
    const taxonomy = await this.categoryRepository.findTaxonomy();

    const groups = taxonomy.map((group) => ({
      ...group,
      topicCount: group.topics.length,
    }));

    const trendingTopics = groups
      .flatMap((group) =>
        group.topics
          .filter((topic) => topic.featured)
          .map((topic) => ({
            ...topic,
            group: {
              slug: group.slug,
              name: group.name,
              icon: group.icon,
            },
          })),
      )
      .slice(0, 18);

    return {
      groups,
      trendingTopics,
      totalGroups: groups.length,
      totalTopics: groups.reduce((total, group) => total + group.topicCount, 0),
    };
  }
}
