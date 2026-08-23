export class AccountTokenRepository {
  constructor(store) { this.store = store; }
  async create(token) { const rows = await this.store.read(); await this.store.write([...rows, token]); return token; }
  async find(tokenHash, kind) { return (await this.store.read()).find((row) => row.tokenHash === tokenHash && row.kind === kind) || null; }
  async deleteForUser(userId, kind) { const rows = await this.store.read(); await this.store.write(rows.filter((row) => row.userId !== userId || row.kind !== kind)); }
  async deleteByUserId(userId) { const rows = await this.store.read(); await this.store.write(rows.filter((row) => row.userId !== userId)); }
  async delete(tokenHash) { const rows = await this.store.read(); await this.store.write(rows.filter((row) => row.tokenHash !== tokenHash)); }
}
