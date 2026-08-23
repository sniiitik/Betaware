export class VerificationTokenRepository {
  constructor(store) {
    this.store = store;
  }

  async findAll() {
    return this.store.read();
  }

  async findByTokenHash(tokenHash) {
    const tokens = await this.findAll();
    return tokens.find((token) => token.tokenHash === tokenHash) || null;
  }

  async create(token) {
    const tokens = await this.findAll();
    await this.store.write([token, ...tokens]);
    return token;
  }

  async deleteByUserId(userId) {
    const tokens = await this.findAll();
    await this.store.write(tokens.filter((token) => token.userId !== userId));
  }

  async deleteByTokenHash(tokenHash) {
    const tokens = await this.findAll();
    await this.store.write(tokens.filter((token) => token.tokenHash !== tokenHash));
  }
}
