const reasons = new Set(['broken_link', 'misleading', 'spam', 'copyright', 'harmful', 'other']);
const decisions = new Set(['resolved', 'dismissed']);

export class ReportService {
  constructor(reportRepository, productRepository) {
    this.reportRepository = reportRepository;
    this.productRepository = productRepository;
  }

  async create(productSlug, input, user = null) {
    const product = await this.productRepository.findBySlug(productSlug);
    const reason = input.reason?.trim().toLowerCase();
    const details = input.details?.trim();
    const reporterEmail = user?.email || input.reporterEmail?.trim().toLowerCase() || null;
    if (!product) throw new Error('Product not found.');
    if (!reasons.has(reason)) throw new Error('Choose a valid report reason.');
    if (!details || details.length < 10 || details.length > 2000) {
      throw new Error('Describe the issue in 10-2000 characters.');
    }
    if (reporterEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(reporterEmail)) {
      throw new Error('Enter a valid contact email or leave it blank.');
    }

    const duplicate = (await this.reportRepository.findAll()).find((report) =>
      report.productId === product.id &&
      report.status === 'open' &&
      ((user && report.reporterId === user.id) || (!user && reporterEmail && report.reporterEmail === reporterEmail)),
    );
    if (duplicate) throw new Error('You already have an open report for this product.');

    return this.reportRepository.create({
      id: `report_${Date.now()}`,
      reason,
      details,
      reporterEmail,
      reporterId: user?.id || null,
      productId: product.id,
      product: { id: product.id, name: product.name, slug: product.slug, website: product.website },
      status: 'open',
      resolution: null,
      resolvedBy: null,
      createdAt: new Date().toISOString(),
      resolvedAt: null,
    });
  }

  async list() {
    return this.reportRepository.findAll();
  }

  async resolve(id, input, moderator) {
    const report = await this.reportRepository.findById(id);
    const status = input.status?.trim().toLowerCase();
    const resolution = input.resolution?.trim();
    if (!report) throw new Error('Report not found.');
    if (!decisions.has(status)) throw new Error('Choose resolved or dismissed.');
    if (!resolution || resolution.length < 5 || resolution.length > 1000) {
      throw new Error('Add a 5-1000 character moderation note.');
    }
    return this.reportRepository.update({
      ...report,
      status,
      resolution,
      resolvedById: moderator.id,
      resolvedBy: { id: moderator.id, name: moderator.name },
      resolvedAt: new Date().toISOString(),
    });
  }
}
