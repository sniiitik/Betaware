export class PrismaSessionRepository {
  constructor(prisma) {
    this.prisma = prisma;
  }

  async findByTokenHash(tokenHash) {
    const session = await this.prisma.session.findUnique({
      where: { tokenHash },
      include: { user: true },
    });
    return session ? this.toDomain(session) : null;
  }

  async create(session) {
    const created = await this.prisma.session.create({
      data: {
        tokenHash: session.tokenHash,
        userId: session.userId,
        expiresAt: new Date(session.expiresAt),
      },
      include: { user: true },
    });
    return this.toDomain(created);
  }

  async deleteByTokenHash(tokenHash) {
    await this.prisma.session.deleteMany({
      where: { tokenHash },
    });
  }

  async deleteByUserId(userId) {
    await this.prisma.session.deleteMany({ where: { userId } });
  }

  toDomain(session) {
    return {
      id: session.id,
      tokenHash: session.tokenHash,
      userId: session.userId,
      expiresAt: session.expiresAt.toISOString(),
      createdAt: session.createdAt.toISOString(),
      user: session.user
        ? {
            id: session.user.id,
            email: session.user.email,
            name: session.user.name,
            username: session.user.username,
            passwordHash: session.user.passwordHash,
            role: session.user.role.toLowerCase(),
            emailVerifiedAt: session.user.emailVerifiedAt?.toISOString() || null,
            createdAt: session.user.createdAt.toISOString(),
            updatedAt: session.user.updatedAt.toISOString(),
          }
        : null,
    };
  }
}
