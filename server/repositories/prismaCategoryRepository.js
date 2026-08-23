export class PrismaCategoryRepository {
  constructor(prisma) {
    this.prisma = prisma;
  }

  async findAll() {
    const categories = await this.prisma.category.findMany({
      include: {
        group: true,
      },
      orderBy: [
        {
          group: {
            order: 'asc',
          },
        },
        {
          order: 'asc',
        },
        {
          name: 'asc',
        },
      ],
    });

    return categories.map((category) => this.toDomain(category));
  }

  async findBySlug(slug) {
    const category = await this.prisma.category.findUnique({
      where: { slug },
      include: {
        group: true,
      },
    });

    return category ? this.toDomain(category) : null;
  }

  async findTaxonomy() {
    const groups = await this.prisma.categoryGroup.findMany({
      include: {
        categories: {
          orderBy: [
            {
              order: 'asc',
            },
            {
              name: 'asc',
            },
          ],
        },
      },
      orderBy: {
        order: 'asc',
      },
    });

    return groups.map((group) => ({
      slug: group.slug,
      name: group.name,
      icon: group.icon,
      description: group.description,
      order: group.order,
      topics: group.categories.map((category) => ({
        slug: category.slug,
        name: category.name,
        icon: category.icon,
        description: category.description,
        featured: category.featured,
        order: category.order,
      })),
    }));
  }

  toDomain(category) {
    return {
      id: category.id,
      slug: category.slug,
      name: category.name,
      icon: category.icon,
      description: category.description,
      featured: category.featured,
      order: category.order,
      group: category.group
        ? {
            slug: category.group.slug,
            name: category.group.name,
            icon: category.group.icon,
            description: category.group.description,
            order: category.group.order,
          }
        : null,
    };
  }
}
