export class SubmissionRepository {
  constructor(store) {
    this.store = store;
  }

  async create(submission) {
    const submissions = await this.store.read();
    const created = {
      ...submission,
      updatedAt: submission.createdAt,
      events: [{
        id: `evt_${Date.now()}`,
        actorId: submission.founderId || null,
        fromStatus: null,
        toStatus: submission.status,
        note: 'Submission received',
        createdAt: submission.createdAt,
      }],
    };
    const nextSubmission = [...submissions, created];
    await this.store.write(nextSubmission);
    return created;
  }

  async findAll() {
    return this.store.read();
  }

  async findById(id) {
    const submissions = await this.findAll();
    return submissions.find((submission) => submission.id === id) || null;
  }

  async update(updatedSubmission, event = {}) {
    const submissions = await this.findAll();
    const saved = {
      ...updatedSubmission,
      updatedAt: new Date().toISOString(),
      events: event.toStatus
        ? [...(updatedSubmission.events || []), {
            id: `evt_${Date.now()}`,
            ...event,
            createdAt: new Date().toISOString(),
          }]
        : updatedSubmission.events || [],
    };
    const nextSubmissions = submissions.map((submission) =>
      submission.id === saved.id ? saved : submission,
    );
    await this.store.write(nextSubmissions);
    return saved;
  }
}
