import { mapSubmissionStatusFromDb } from '../lib/productMappings.js';

const submissionInclude = {
  category: true,
  reviewer: { select: { id: true, name: true, role: true } },
  events: {
    include: { actor: { select: { id: true, name: true, role: true } } },
    orderBy: { createdAt: 'asc' },
  },
};

export class PrismaSubmissionRepository {
  constructor(prisma) {
    this.prisma = prisma;
  }

  async create(submission) {
    const created = await this.prisma.submission.create({
      data: {
        productName: submission.productName,
        tagline: submission.tagline,
        website: submission.website,
        description: submission.description,
        makers: submission.makers,
        logoUrl: submission.logoUrl,
        screenshots: submission.screenshots,
        topics: submission.topics,
        status: submission.status.toUpperCase(),
        createdAt: new Date(submission.createdAt),
        category: {
          connect: {
            slug: submission.categorySlug,
          },
        },
        founder: submission.founderId
          ? {
              connect: {
                id: submission.founderId,
              },
            }
          : undefined,
        events: {
          create: {
            actorId: submission.founderId || null,
            toStatus: submission.status.toUpperCase(),
            note: 'Submission received',
          },
        },
      },
      include: submissionInclude,
    });

    return this.toDomain(created);
  }

  async findAll() {
    const submissions = await this.prisma.submission.findMany({
      include: submissionInclude,
      orderBy: {
        createdAt: 'desc',
      },
    });

    return submissions.map((submission) => this.toDomain(submission));
  }

  async findById(id) {
    const submission = await this.prisma.submission.findUnique({
      where: { id },
      include: submissionInclude,
    });

    return submission ? this.toDomain(submission) : null;
  }

  async update(updatedSubmission, event = {}) {
    const saved = await this.prisma.submission.update({
      where: { id: updatedSubmission.id },
      data: {
        status: updatedSubmission.status.toUpperCase(),
        reviewedAt: updatedSubmission.reviewedAt
          ? new Date(updatedSubmission.reviewedAt)
          : null,
        publishedId: updatedSubmission.publishedId || null,
        reviewerId: updatedSubmission.reviewerId || null,
        reviewNote: updatedSubmission.reviewNote || null,
        scheduledFor: updatedSubmission.scheduledFor
          ? new Date(updatedSubmission.scheduledFor)
          : null,
        events: event.toStatus
          ? {
              create: {
                actorId: event.actorId || null,
                fromStatus: event.fromStatus?.toUpperCase() || null,
                toStatus: event.toStatus.toUpperCase(),
                note: event.note || null,
              },
            }
          : undefined,
      },
      include: submissionInclude,
    });

    return this.toDomain(saved);
  }

  toDomain(submission) {
    return {
      id: submission.id,
      productName: submission.productName,
      tagline: submission.tagline,
      website: submission.website,
      categorySlug: submission.category.slug,
      description: submission.description,
      makers: Array.isArray(submission.makers) ? submission.makers : [],
      logoUrl: submission.logoUrl || '',
      screenshots: submission.screenshots || [],
      topics: submission.topics || [],
      createdAt: submission.createdAt.toISOString(),
      reviewedAt: submission.reviewedAt?.toISOString() || null,
      updatedAt: submission.updatedAt.toISOString(),
      scheduledFor: submission.scheduledFor?.toISOString() || null,
      reviewNote: submission.reviewNote || '',
      founderId: submission.founderId || null,
      reviewerId: submission.reviewerId || null,
      reviewer: submission.reviewer
        ? { ...submission.reviewer, role: submission.reviewer.role.toLowerCase() }
        : null,
      publishedId: submission.publishedId || null,
      status: mapSubmissionStatusFromDb(submission.status),
      events: submission.events.map((event) => ({
        id: event.id,
        fromStatus: event.fromStatus ? mapSubmissionStatusFromDb(event.fromStatus) : null,
        toStatus: mapSubmissionStatusFromDb(event.toStatus),
        note: event.note || '',
        createdAt: event.createdAt.toISOString(),
        actor: event.actor
          ? { ...event.actor, role: event.actor.role.toLowerCase() }
          : null,
      })),
    };
  }
}
