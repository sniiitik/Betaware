export class SessionRepository {
  constructor(store) {
    this.store = store;
  }

  async findAll() {
    return this.store.read();
  }

  async findByTokenHash(tokenHash) {
    const sessions = await this.findAll();
    return sessions.find((session) => session.tokenHash === tokenHash) || null;
  }

  async create(session) {
    const sessions = await this.findAll();
    await this.store.write([session, ...sessions]);
    return session;
  }

  async deleteByTokenHash(tokenHash) {
    const sessions = await this.findAll();
    await this.store.write(
      sessions.filter((session) => session.tokenHash !== tokenHash),
    );
  }

  async deleteByUserId(userId) {
    const sessions = await this.findAll();
    await this.store.write(sessions.filter((session) => session.userId !== userId));
  }
}
