import { normalizeWebsiteKey, slugify } from '../lib/normalizers.js';

function normalizeMakers(makers) {
  return makers
    .split(',')
    .map((maker) => maker.trim())
    .filter(Boolean);
}

function normalizeTopics(topics) {
  return [...new Set(topics
    .split(',')
    .map((topic) => topic.trim())
    .filter(Boolean))]
    .slice(0, 8);
}

function validateSubmission(input) {
  const requiredFields = [
    'productName',
    'tagline',
    'website',
    'category',
    'description',
    'makers',
    'logoUrl',
  ];

  const missingField = requiredFields.find((field) => !input[field]?.trim());

  if (missingField) {
    throw new Error(`Missing required field: ${missingField}`);
  }

  if (!Array.isArray(input.screenshots) || input.screenshots.length === 0) {
    throw new Error('Add at least one product screenshot.');
  }

  if (input.screenshots.length > 4) {
    throw new Error('You can add up to four product screenshots.');
  }

  const assets = [input.logoUrl, ...input.screenshots];
  if (assets.some((url) => !/^\/uploads\/[a-f0-9-]+\.(jpg|png|webp|gif)$/i.test(url))) {
    throw new Error('One or more uploaded images are invalid. Please upload them again.');
  }
}

const editorialTransitions = {
  pending: ['in_review', 'rejected'],
  in_review: ['changes_requested', 'scheduled', 'published', 'rejected'],
  changes_requested: ['in_review', 'rejected'],
  scheduled: ['in_review', 'published', 'rejected'],
  approved: ['published'],
  published: [],
  rejected: ['in_review'],
};

const reviewerTransitions = new Set(['in_review', 'changes_requested']);

function requireNote(status, note) {
  if (['changes_requested', 'rejected'].includes(status) && !note?.trim()) {
    throw new Error('Add a clear reason before changing this submission status.');
  }
}

export class SubmissionService {
  constructor(submissionRepository) {
    this.submissionRepository = submissionRepository;
  }

  async createSubmission(input, productService) {
    validateSubmission(input);
    await productService.assertProductAvailable(input.productName, input.website);
    const existingSubmissions = await this.submissionRepository.findAll();
    const duplicateSubmission = existingSubmissions.find((submission) => (
      submission.status !== 'rejected'
      && (
        slugify(submission.productName) === slugify(input.productName)
        || normalizeWebsiteKey(submission.website) === normalizeWebsiteKey(input.website)
      )
    ));

    if (duplicateSubmission) {
      throw new Error(`A submission for ${duplicateSubmission.productName} already exists in Betaware.`);
    }

    const submission = {
      id: `sub_${Date.now()}`,
      productName: input.productName.trim(),
      tagline: input.tagline.trim(),
      website: input.website.trim(),
      categorySlug: input.category.trim(),
      description: input.description.trim(),
      makers: normalizeMakers(input.makers),
      logoUrl: input.logoUrl.trim(),
      screenshots: input.screenshots.slice(0, 4),
      topics: normalizeTopics(input.topics || ''),
      createdAt: new Date().toISOString(),
      founderId: input.founderId || null,
      status: 'pending',
    };

    return this.submissionRepository.create(submission);
  }

  async getSubmissions() {
    return this.submissionRepository.findAll();
  }

  async getSubmissionsByFounder(founderId) {
    const submissions = await this.submissionRepository.findAll();
    return submissions.filter((submission) => submission.founderId === founderId);
  }

  async transitionSubmission(id, input, actor, productService) {
    const submission = await this.submissionRepository.findById(id);

    if (!submission) {
      throw new Error('Submission not found');
    }

    if (submission.publishedId || submission.status === 'published') {
      throw new Error('This submission has already been published.');
    }

    const nextStatus = String(input.status || '').toLowerCase();
    const allowed = editorialTransitions[submission.status] || [];

    if (!allowed.includes(nextStatus)) {
      throw new Error(`Cannot move a ${submission.status} submission to ${nextStatus || 'an empty status'}.`);
    }

    if (actor.role === 'reviewer' && !reviewerTransitions.has(nextStatus)) {
      throw new Error('Reviewers can start reviews and request changes; an admin makes final decisions.');
    }

    requireNote(nextStatus, input.note);

    let scheduledFor = null;
    if (nextStatus === 'scheduled') {
      scheduledFor = new Date(input.scheduledFor || '');
      if (Number.isNaN(scheduledFor.getTime()) || scheduledFor <= new Date()) {
        throw new Error('Choose a future publication date and time.');
      }
    }

    const product = nextStatus === 'published'
      ? await productService.createProductFromSubmission(submission)
      : null;
    const updated = await this.submissionRepository.update({
      ...submission,
      status: nextStatus,
      reviewerId: actor.id,
      reviewNote: input.note?.trim() || '',
      scheduledFor: scheduledFor?.toISOString() || null,
      reviewedAt: ['published', 'rejected'].includes(nextStatus)
        ? new Date().toISOString()
        : submission.reviewedAt,
      publishedId: product?.id || submission.publishedId,
    }, {
      actorId: actor.id,
      fromStatus: submission.status,
      toStatus: nextStatus,
      note: input.note?.trim() || '',
    });

    return {
      submission: updated,
      product,
    };
  }

  async approveSubmission(id, actor, productService) {
    const submission = await this.submissionRepository.findById(id);
    const status = submission?.status === 'pending' ? 'in_review' : 'published';
    if (status === 'in_review') {
      await this.transitionSubmission(id, { status }, actor, productService);
    }
    return this.transitionSubmission(id, { status: 'published' }, actor, productService);
  }

  async rejectSubmission(id, actor, note = 'Not selected for the Betaware catalog.') {
    return this.transitionSubmission(id, { status: 'rejected', note }, actor, null);
  }

  async resubmitSubmission(id, founderId, note = '') {
    const submission = await this.submissionRepository.findById(id);

    if (!submission) {
      throw new Error('Submission not found');
    }

    if (submission.founderId !== founderId) {
      throw new Error('You can only resubmit your own product.');
    }

    if (!['changes_requested', 'rejected'].includes(submission.status)) {
      throw new Error('This submission is not waiting for founder changes.');
    }

    const resubmitted = await this.submissionRepository.update({
      ...submission,
      status: 'pending',
      reviewNote: '',
      reviewerId: null,
      reviewedAt: null,
      scheduledFor: null,
    }, {
      actorId: founderId,
      fromStatus: submission.status,
      toStatus: 'pending',
      note: note.trim() || 'Founder resubmitted for review',
    });

    return {
      submission: resubmitted,
    };
  }

  async publishDueSubmissions(productService) {
    const submissions = await this.submissionRepository.findAll();
    const due = submissions.filter((submission) => (
      submission.status === 'scheduled'
      && submission.scheduledFor
      && new Date(submission.scheduledFor) <= new Date()
    ));

    const results = [];
    for (const submission of due) {
      try {
        results.push(await this.transitionSubmission(
          submission.id,
          { status: 'published', note: 'Published automatically at the scheduled time' },
          { id: null, role: 'owner' },
          productService,
        ));
      } catch (error) {
        console.error(`Scheduled publication failed for ${submission.id}:`, error.message);
      }
    }

    return results;
  }
}
