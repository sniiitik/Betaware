export class PrismaUserRepository {
  constructor(prisma) {
    this.prisma = prisma;
  }

  async findAll() {
    const users = await this.prisma.user.findMany({
      orderBy: {
        createdAt: 'desc',
      },
    });
    return users.map((user) => this.toDomain(user));
  }

  async findById(id) {
    const user = await this.prisma.user.findUnique({
      where: { id },
    });
    return user ? this.toDomain(user) : null;
  }

  async findByEmail(email) {
    const user = await this.prisma.user.findUnique({
      where: { email },
    });
    return user ? this.toDomain(user) : null;
  }

  async findByUsername(username) {
    const user = await this.prisma.user.findUnique({ where: { username } });
    return user ? this.toDomain(user) : null;
  }

  async create(user) {
    const created = await this.prisma.user.create({
      data: {
        email: user.email,
        name: user.name,
        username: user.username,
        passwordHash: user.passwordHash,
        role: user.role.toUpperCase(),
      },
    });
    return this.toDomain(created);
  }

  async update(user) {
    const updated = await this.prisma.user.update({
      where: { id: user.id },
      data: {
        email: user.email,
        name: user.name,
        username: user.username,
        passwordHash: user.passwordHash,
        role: user.role.toUpperCase(),
        emailVerifiedAt: user.emailVerifiedAt ? new Date(user.emailVerifiedAt) : null,
      },
    });
    return this.toDomain(updated);
  }

  async delete(id) {
    await this.prisma.user.delete({ where: { id } });
  }

  toDomain(user) {
    return {
      id: user.id,
      email: user.email,
      name: user.name,
      username: user.username,
      passwordHash: user.passwordHash,
      role: user.role.toLowerCase(),
      emailVerifiedAt: user.emailVerifiedAt?.toISOString() || null,
      createdAt: user.createdAt.toISOString(),
      updatedAt: user.updatedAt.toISOString(),
    };
  }
}
