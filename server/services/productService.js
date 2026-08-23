import { formatLaunchDate, normalizeWebsiteKey, slugify } from '../lib/normalizers.js';

export class ProductService {
  constructor(productRepository, categoryService) {
    this.productRepository = productRepository;
    this.categoryService = categoryService;
  }

  async getProducts() {
    const products = await this.productRepository.findAll();
    return Promise.all(products.map((product) => this.decorateProduct(product)));
  }

  async getProductBySlug(slug) {
    const product = await this.productRepository.findBySlug(slug);
    return product ? this.decorateProduct(product) : null;
  }

  async browseProducts(query = {}) {
    const products = await this.getProducts();
    const search = (query.search || '').trim().toLowerCase();
    const category = query.category || '';
    const sort = query.sort || 'newest';

    let filtered = products;

    if (category) {
      filtered = filtered.filter((product) => product.category.slug === category);
    }

    if (search) {
      filtered = filtered.filter((product) => {
        const haystack = [
          product.name,
          product.tagline,
          product.description,
          ...product.tags,
        ]
          .join(' ')
          .toLowerCase();

        return haystack.includes(search);
      });
    }

    filtered = this.sortProducts(filtered, sort);

    return {
      products: filtered,
      total: filtered.length,
      filters: {
        category,
        search,
        sort,
      },
    };
  }

  async getTrendingProducts(range = 'week') {
    const products = await this.getProducts();
    const now = new Date('2026-08-23T23:59:59.000Z');
    const windowStart = new Date(now);

    if (range === 'today') {
      windowStart.setUTCDate(now.getUTCDate());
      windowStart.setUTCHours(0, 0, 0, 0);
    } else if (range === 'month') {
      windowStart.setUTCDate(now.getUTCDate() - 30);
    } else {
      windowStart.setUTCDate(now.getUTCDate() - 7);
    }

    const trending = products
      .filter((product) => new Date(product.launchedAt) >= windowStart)
      .sort((left, right) => right.trendingScore - left.trendingScore);

    return {
      range,
      products: trending,
    };
  }

  async getArchiveByDay(year, month, day) {
    const dateKey = `${year}-${month}-${day}`;
    const products = await this.getProducts();
    const filtered = products.filter((product) =>
      product.launchedAt.startsWith(dateKey),
    );

    return {
      dateKey,
      products: filtered.sort(
        (left, right) => new Date(right.launchedAt) - new Date(left.launchedAt),
      ),
    };
  }

  async getProductsByCategory(categorySlug) {
    const category = await this.categoryService.getCategoryBySlug(categorySlug);
    const products = await this.getProducts();

    return {
      category,
      products: products.filter((product) => product.category.slug === categorySlug),
    };
  }

  async createProductFromSubmission(submission) {
    await this.assertProductAvailable(submission.productName, submission.website);
    const product = {
      id: `prod_${submission.id.replace('sub_', '')}`,
      name: submission.productName,
      slug: slugify(submission.productName),
      tagline: submission.tagline,
      description: submission.description,
      categorySlug: submission.categorySlug,
      votes: 0,
      bookmarks: 0,
      commentsCount: 0,
      status: 'Fresh',
      makers: submission.makers,
      logoUrl: submission.logoUrl,
      screenshots: submission.screenshots,
      tags: submission.topics,
      website: submission.website,
      launchedAt: new Date().toISOString(),
      stage: 'pre-launch',
      pricing: 'unknown',
      platform: 'web',
      region: 'global',
      featured: false,
      trendingScore: 10,
    };

    const published = await this.productRepository.create(product);
    return this.decorateProduct(published);
  }

  async assertProductAvailable(productName, website) {
    const products = await this.productRepository.findAll();
    const requestedSlug = slugify(productName);
    const requestedWebsite = normalizeWebsiteKey(website);
    const duplicate = products.find((product) => (
      product.slug === requestedSlug
      || normalizeWebsiteKey(product.website) === requestedWebsite
    ));

    if (duplicate) {
      throw new Error(`A product named ${duplicate.name} already exists in Betaware.`);
    }
  }

  async decorateProduct(product) {
    const category = await this.categoryService.getCategoryBySlug(product.categorySlug);

    return {
      ...product,
      category,
      launchedLabel: formatLaunchDate(product.launchedAt),
    };
  }

  sortProducts(products, sort) {
    const items = [...products];

    switch (sort) {
      case 'trending':
        return items.sort((left, right) => right.trendingScore - left.trendingScore);
      case 'votes':
        return items.sort((left, right) => right.votes - left.votes);
      case 'bookmarks':
        return items.sort((left, right) => right.bookmarks - left.bookmarks);
      case 'oldest':
        return items.sort((left, right) => new Date(left.launchedAt) - new Date(right.launchedAt));
      case 'newest':
      default:
        return items.sort((left, right) => new Date(right.launchedAt) - new Date(left.launchedAt));
    }
  }
}
