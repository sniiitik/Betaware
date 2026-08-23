import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');

async function readJson(relativePath) {
  const absolutePath = path.join(rootDir, relativePath);
  const raw = await fs.readFile(absolutePath, 'utf8');
  return JSON.parse(raw);
}

async function readOptionalJson(relativePath, fallback = []) {
  try {
    return await readJson(relativePath);
  } catch (error) {
    if (error.code === 'ENOENT') return fallback;
    throw error;
  }
}

async function main() {
  const [{ PrismaClient }, taxonomy, products, submissions] = await Promise.all([
    import('@prisma/client'),
    readJson('server/data/category-taxonomy.json'),
    readOptionalJson('server/data/products.json'),
    readOptionalJson('server/data/submissions.json'),
  ]);

  const prisma = new PrismaClient();

  await prisma.bookmark.deleteMany();
  await prisma.productTag.deleteMany();
  await prisma.submission.deleteMany();
  await prisma.product.deleteMany();
  await prisma.tag.deleteMany();
  await prisma.category.deleteMany();
  await prisma.categoryGroup.deleteMany();

  const createdCategories = new Map();
  for (const group of taxonomy) {
    const createdGroup = await prisma.categoryGroup.create({
      data: {
        slug: group.slug,
        name: group.name,
        icon: group.icon,
        description: group.description,
        order: group.order || 0,
      },
    });

    for (const [index, topic] of group.topics.entries()) {
      const createdCategory = await prisma.category.create({
        data: {
          slug: topic.slug,
          name: topic.name,
          icon: topic.icon,
          description: topic.description,
          order: index,
          featured: Boolean(topic.featured),
          groupId: createdGroup.id,
        },
      });
      createdCategories.set(topic.slug, createdCategory);
    }
  }

  const tagMap = new Map();
  for (const product of products) {
    const createdProduct = await prisma.product.create({
      data: {
        name: product.name,
        slug: product.slug,
        tagline: product.tagline,
        description: product.description,
        statusLabel: product.status,
        website: product.website,
        region: product.region,
        stage: mapStage(product.stage),
        pricing: mapPricing(product.pricing),
        platform: mapPlatform(product.platform),
        votes: product.votes,
        bookmarks: product.bookmarks,
        commentsCount: product.commentsCount,
        featured: product.featured,
        trendingScore: product.trendingScore,
        launchedAt: new Date(product.launchedAt),
        categoryId: createdCategories.get(product.categorySlug).id,
      },
    });

    for (const tagName of product.tags) {
      const slug = slugify(tagName);
      let tag = tagMap.get(slug);
      if (!tag) {
        tag = await prisma.tag.create({
          data: {
            slug,
            name: tagName,
          },
        });
        tagMap.set(slug, tag);
      }

      await prisma.productTag.create({
        data: {
          productId: createdProduct.id,
          tagId: tag.id,
        },
      });
    }
  }

  for (const submission of submissions) {
    await prisma.submission.create({
      data: {
        productName: submission.productName,
        tagline: submission.tagline,
        website: submission.website,
        description: submission.description,
        makers: submission.makers,
        status: submission.status.toUpperCase(),
        createdAt: new Date(submission.createdAt),
        reviewedAt: submission.reviewedAt ? new Date(submission.reviewedAt) : null,
        categoryId: createdCategories.get(submission.categorySlug).id,
        founderId: submission.founderId || null,
      },
    });
  }

  await prisma.$disconnect();
}

function slugify(value) {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
}

function mapStage(value) {
  if (value === 'beta') return 'BETA';
  if (value === 'launched') return 'LAUNCHED';
  return 'PRE_LAUNCH';
}

function mapPricing(value) {
  if (value === 'free') return 'FREE';
  if (value === 'freemium') return 'FREEMIUM';
  if (value === 'paid') return 'PAID';
  return 'UNKNOWN';
}

function mapPlatform(value) {
  if (value === 'ios') return 'IOS';
  if (value === 'android') return 'ANDROID';
  if (value === 'api') return 'API';
  if (value === 'extension') return 'EXTENSION';
  return 'WEB';
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
