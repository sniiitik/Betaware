export class ReportRepository {
  constructor(store) { this.store = store; }
  async findAll() { return this.store.read(); }
  async findById(id) { return (await this.findAll()).find((item) => item.id === id) || null; }
  async create(report) { const rows = await this.findAll(); await this.store.write([report, ...rows]); return report; }
  async update(report) { const rows = await this.findAll(); await this.store.write(rows.map((item) => item.id === report.id ? report : item)); return report; }
}
