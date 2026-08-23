export class PrismaAccountTokenRepository {
  constructor(prisma) { this.prisma = prisma; }

  async create(token) {
    return this.prisma.accountToken.create({ data: {
      tokenHash: token.tokenHash,
      kind: token.kind.toUpperCase(),
      payload: token.payload || undefined,
      userId: token.userId,
      expiresAt: new Date(token.expiresAt),
    } });
  }

  async find(tokenHash, kind) {
    const token = await this.prisma.accountToken.findUnique({ where: { tokenHash } });
    return token && token.kind === kind.toUpperCase() ? token : null;
  }

  async deleteForUser(userId, kind) {
    return this.prisma.accountToken.deleteMany({ where: { userId, kind: kind.toUpperCase() } });
  }

  async deleteByUserId(userId) {
    return this.prisma.accountToken.deleteMany({ where: { userId } });
  }

  async delete(tokenHash) {
    return this.prisma.accountToken.deleteMany({ where: { tokenHash } });
  }
}
