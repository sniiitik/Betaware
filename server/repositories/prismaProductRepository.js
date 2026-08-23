import {
  mapPlatformFromDb,
  mapPlatformToDb,
  mapPricingFromDb,
  mapPricingToDb,
  mapStageFromDb,
  mapStageToDb,
} from '../lib/productMappings.js';
import { slugify } from '../lib/normalizers.js';

export class PrismaProductRepository {
  constructor(prisma) {
    this.prisma = prisma;
  }

  async findAll() {
    const products = await this.prisma.product.findMany({
      include: {
        category: {
          include: {
            group: true,
          },
        },
        tags: {
          include: {
            tag: true,
          },
        },
      },
    });

    return products.map((product) => this.toDomain(product));
  }

  async findBySlug(slug) {
    const product = await this.prisma.product.findUnique({
      where: { slug },
      include: {
        category: {
          include: {
            group: true,
          },
        },
        tags: {
          include: {
            tag: true,
          },
        },
      },
    });

    return product ? this.toDomain(product) : null;
  }

  async create(product) {
    const created = await this.prisma.product.create({
      data: {
        name: product.name,
        slug: product.slug,
        tagline: product.tagline,
        description: product.description,
        statusLabel: product.status,
        website: product.website,
        logoUrl: product.logoUrl || null,
        screenshots: product.screenshots || [],
        makers: product.makers || [],
        region: product.region,
        stage: mapStageToDb(product.stage),
        pricing: mapPricingToDb(product.pricing),
        platform: mapPlatformToDb(product.platform),
        votes: product.votes,
        bookmarks: product.bookmarks,
        commentsCount: product.commentsCount,
        featured: product.featured,
        trendingScore: product.trendingScore,
        launchedAt: new Date(product.launchedAt),
        category: {
          connect: {
            slug: product.categorySlug,
          },
        },
        tags: {
          create: (product.tags || []).map((name) => ({
            tag: {
              connectOrCreate: {
                where: { slug: slugify(name) },
                create: { slug: slugify(name), name },
              },
            },
          })),
        },
      },
      include: {
        category: {
          include: {
            group: true,
          },
        },
        tags: {
          include: {
            tag: true,
          },
        },
      },
    });

    return this.toDomain(created);
  }

  async update(id, product) {
    const updated = await this.prisma.product.update({
      where: { id },
      data: {
        name: product.name,
        tagline: product.tagline,
        description: product.description,
        statusLabel: product.status,
        website: product.website,
        logoUrl: product.logoUrl || null,
        screenshots: product.screenshots || [],
        makers: product.makers || [],
        category: { connect: { slug: product.categorySlug } },
        tags: {
          deleteMany: {},
          create: (product.tags || []).map((name) => ({
            tag: {
              connectOrCreate: {
                where: { slug: slugify(name) },
                create: { slug: slugify(name), name },
              },
            },
          })),
        },
      },
      include: {
        category: { include: { group: true } },
        tags: { include: { tag: true } },
      },
    });

    return this.toDomain(updated);
  }

  toDomain(product) {
    return {
      id: product.id,
      name: product.name,
      slug: product.slug,
      tagline: product.tagline,
      description: product.description,
      categorySlug: product.category?.slug,
      category: product.category || null,
      tags: product.tags.map((item) => item.tag.name),
      votes: product.votes,
      bookmarks: product.bookmarks,
      commentsCount: product.commentsCount,
      status: product.statusLabel,
      makers: product.makers || [],
      logoUrl: product.logoUrl || '',
      screenshots: product.screenshots || [],
      website: product.website,
      launchedAt: product.launchedAt.toISOString(),
      stage: mapStageFromDb(product.stage),
      pricing: mapPricingFromDb(product.pricing),
      platform: mapPlatformFromDb(product.platform),
      region: product.region,
      featured: product.featured,
      trendingScore: product.trendingScore,
    };
  }
}
