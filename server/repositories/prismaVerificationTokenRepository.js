export class PrismaVerificationTokenRepository {
  constructor(prisma) {
    this.prisma = prisma;
  }

  async findByTokenHash(tokenHash) {
    const token = await this.prisma.verificationToken.findUnique({
      where: { tokenHash },
    });
    return token ? this.toDomain(token) : null;
  }

  async create(token) {
    const created = await this.prisma.verificationToken.create({
      data: {
        tokenHash: token.tokenHash,
        userId: token.userId,
        expiresAt: new Date(token.expiresAt),
      },
    });
    return this.toDomain(created);
  }

  async deleteByUserId(userId) {
    await this.prisma.verificationToken.deleteMany({
      where: { userId },
    });
  }

  async deleteByTokenHash(tokenHash) {
    await this.prisma.verificationToken.deleteMany({
      where: { tokenHash },
    });
  }

  toDomain(token) {
    return {
      id: token.id,
      tokenHash: token.tokenHash,
      userId: token.userId,
      expiresAt: token.expiresAt.toISOString(),
      createdAt: token.createdAt.toISOString(),
    };
  }
}
