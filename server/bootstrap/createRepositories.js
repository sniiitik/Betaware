import { createJsonStore } from '../lib/jsonStore.js';
import { CategoryTaxonomyRepository } from '../repositories/categoryTaxonomyRepository.js';
import { ProductRepository } from '../repositories/productRepository.js';
import { SessionRepository } from '../repositories/sessionRepository.js';
import { SubmissionRepository } from '../repositories/submissionRepository.js';
import { PrismaCategoryRepository } from '../repositories/prismaCategoryRepository.js';
import { PrismaProductRepository } from '../repositories/prismaProductRepository.js';
import { PrismaSessionRepository } from '../repositories/prismaSessionRepository.js';
import { PrismaSubmissionRepository } from '../repositories/prismaSubmissionRepository.js';
import { PrismaUserRepository } from '../repositories/prismaUserRepository.js';
import { PrismaVerificationTokenRepository } from '../repositories/prismaVerificationTokenRepository.js';
import { UserRepository } from '../repositories/userRepository.js';
import { VerificationTokenRepository } from '../repositories/verificationTokenRepository.js';
import { AccountTokenRepository } from '../repositories/accountTokenRepository.js';
import { PrismaAccountTokenRepository } from '../repositories/prismaAccountTokenRepository.js';
import { PrismaReportRepository } from '../repositories/prismaReportRepository.js';
import { ReportRepository } from '../repositories/reportRepository.js';

export async function createRepositories(config) {
  const provider = config.databaseProvider;

  if (provider === 'postgres') {
    const prisma = await createPrismaClient();
    return {
      provider,
      categoryRepository: new PrismaCategoryRepository(prisma),
      productRepository: new PrismaProductRepository(prisma),
      sessionRepository: new PrismaSessionRepository(prisma),
      submissionRepository: new PrismaSubmissionRepository(prisma),
      userRepository: new PrismaUserRepository(prisma),
      verificationTokenRepository: new PrismaVerificationTokenRepository(prisma),
      accountTokenRepository: new PrismaAccountTokenRepository(prisma),
      reportRepository: new PrismaReportRepository(prisma),
    };
  }

  return {
    provider: 'json',
    categoryRepository: new CategoryTaxonomyRepository(
      createJsonStore(`${config.dataDir}/category-taxonomy.json`),
    ),
    productRepository: new ProductRepository(
      createJsonStore(`${config.dataDir}/products.json`),
    ),
    sessionRepository: new SessionRepository(
      createJsonStore(`${config.dataDir}/sessions.json`),
    ),
    submissionRepository: new SubmissionRepository(
      createJsonStore(`${config.dataDir}/submissions.json`),
    ),
    userRepository: new UserRepository(
      createJsonStore(`${config.dataDir}/users.json`),
    ),
    verificationTokenRepository: new VerificationTokenRepository(
      createJsonStore(`${config.dataDir}/verification-tokens.json`),
    ),
    accountTokenRepository: new AccountTokenRepository(
      createJsonStore(`${config.dataDir}/account-tokens.json`),
    ),
    reportRepository: new ReportRepository(
      createJsonStore(`${config.dataDir}/reports.json`),
    ),
  };
}

async function createPrismaClient() {
  try {
    const { PrismaClient } = await import('@prisma/client');
    return new PrismaClient();
  } catch (error) {
    throw new Error(
      'Postgres mode requires Prisma dependencies. Run `npm install`, then `npm run db:generate`.',
    );
  }
}
