export class PrismaReportRepository {
  constructor(prisma) { this.prisma = prisma; }

  async create(report) {
    return this.toDomain(await this.prisma.productReport.create({
      data: {
        reason: report.reason.toUpperCase(),
        details: report.details,
        reporterEmail: report.reporterEmail,
        productId: report.productId,
        reporterId: report.reporterId,
      },
      include: { product: true, reporter: true, resolvedBy: true },
    }));
  }

  async findAll() {
    const reports = await this.prisma.productReport.findMany({
      orderBy: [{ status: 'asc' }, { createdAt: 'desc' }],
      include: { product: true, reporter: true, resolvedBy: true },
    });
    return reports.map((report) => this.toDomain(report));
  }

  async findById(id) {
    const report = await this.prisma.productReport.findUnique({
      where: { id },
      include: { product: true, reporter: true, resolvedBy: true },
    });
    return report ? this.toDomain(report) : null;
  }

  async update(report) {
    return this.toDomain(await this.prisma.productReport.update({
      where: { id: report.id },
      data: {
        status: report.status.toUpperCase(),
        resolution: report.resolution,
        resolvedById: report.resolvedById,
        resolvedAt: report.resolvedAt ? new Date(report.resolvedAt) : null,
      },
      include: { product: true, reporter: true, resolvedBy: true },
    }));
  }

  toDomain(report) {
    return {
      id: report.id,
      reason: report.reason.toLowerCase(),
      details: report.details,
      reporterEmail: report.reporterEmail,
      reporterId: report.reporterId,
      reporter: report.reporter ? { id: report.reporter.id, name: report.reporter.name, email: report.reporter.email } : null,
      status: report.status.toLowerCase(),
      resolution: report.resolution,
      productId: report.productId,
      product: report.product ? { id: report.product.id, name: report.product.name, slug: report.product.slug, website: report.product.website } : null,
      resolvedBy: report.resolvedBy ? { id: report.resolvedBy.id, name: report.resolvedBy.name } : null,
      createdAt: report.createdAt.toISOString(),
      resolvedAt: report.resolvedAt?.toISOString() || null,
    };
  }
}
