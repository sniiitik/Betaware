import { getSession, login, logout, register } from './controllers/authController.js';
import { createServer } from 'node:http';
import { createReadStream } from 'node:fs';
import { stat } from 'node:fs/promises';
import path from 'node:path';
import { createRepositories } from './bootstrap/createRepositories.js';
import { config } from './config.js';
import { listCategories, listCategoryTaxonomy } from './controllers/categoryController.js';
import { getHealth } from './controllers/healthController.js';
import {
  browseProducts,
  getArchive,
  getCategoryCatalog,
  getProduct,
  getTrendingProducts,
  listProducts,
} from './controllers/productController.js';
import {
  approveSubmission,
  createSubmission,
  listMySubmissions,
  listSubmissions,
  rejectSubmission,
  resubmitSubmission,
  transitionSubmission,
} from './controllers/submissionController.js';
import { createRouter } from './router.js';
import { listUsers, updateUserRole } from './controllers/userController.js';
import { sendVerificationEmail, verifyEmail } from './controllers/verificationController.js';
import { CategoryService } from './services/categoryService.js';
import { AuthService } from './services/authService.js';
import { ProductService } from './services/productService.js';
import { SubmissionService } from './services/submissionService.js';
import { UserService } from './services/userService.js';
import { EmailService } from './services/emailService.js';
import { UploadService } from './services/uploadService.js';
import { uploadImage } from './controllers/uploadController.js';
import {
  changePassword,
  confirmEmailChange,
  requestEmailChange,
  requestPasswordReset,
  resetPassword,
  deleteAccount,
  updateProfile,
} from './controllers/accountController.js';
import { createReport, listReports, resolveReport } from './controllers/reportController.js';
import { ReportService } from './services/reportService.js';

const uploadContentTypes = {
  '.gif': 'image/gif',
  '.jpg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
};

async function serveUpload(request, response) {
  const pathname = new URL(request.url, 'http://127.0.0.1').pathname;
  const filename = path.basename(pathname);
  const filePath = path.join(config.uploadDir, filename);

  try {
    await stat(filePath);
    response.statusCode = 200;
    response.setHeader('Content-Type', uploadContentTypes[path.extname(filename)] || 'application/octet-stream');
    response.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
    createReadStream(filePath).pipe(response);
  } catch {
    response.statusCode = 404;
    response.end('Image not found');
  }
}

async function bootstrap() {
  const repositories = await createRepositories(config);
  const services = {
    authService: new AuthService(
      repositories.userRepository,
      repositories.sessionRepository,
      repositories.verificationTokenRepository,
      repositories.accountTokenRepository,
      config,
      new EmailService(config),
    ),
    categoryService: new CategoryService(repositories.categoryRepository),
    productService: null,
    reportService: new ReportService(repositories.reportRepository, repositories.productRepository),
    submissionService: new SubmissionService(repositories.submissionRepository),
    uploadService: new UploadService(config.uploadDir),
    userService: new UserService(repositories.userRepository),
  };

  await services.authService.syncConfiguredRoles();

  services.productService = new ProductService(
    repositories.productRepository,
    services.categoryService,
  );

  const publishDue = () => services.submissionService.publishDueSubmissions(
    services.productService,
  );
  await publishDue();
  setInterval(publishDue, 60_000).unref();

  const router = createRouter(services);

  router.get('/api/health', getHealth);
  router.get('/api/auth/session', getSession);
  router.post('/api/auth/register', register);
  router.post('/api/auth/login', login);
  router.post('/api/auth/logout', logout);
  router.post('/api/account/profile', updateProfile);
  router.post('/api/account/password', changePassword);
  router.post('/api/auth/password-reset/request', requestPasswordReset);
  router.post('/api/auth/password-reset/confirm', resetPassword);
  router.post('/api/account/email-change/request', requestEmailChange);
  router.post('/api/account/email-change/confirm', confirmEmailChange);
  router.post('/api/account/delete', deleteAccount);
  router.post('/api/auth/verify-email/send', sendVerificationEmail);
  router.get('/api/auth/verify-email', verifyEmail);
  router.get('/api/categories', listCategories);
  router.get('/api/categories/taxonomy', listCategoryTaxonomy);
  router.get('/api/products', listProducts);
  router.get('/api/browse', browseProducts);
  router.get('/api/trending', getTrendingProducts);
  router.get('/api/archive/:year/:month/:day', getArchive);
  router.get('/api/categories/:slug/products', getCategoryCatalog);
  router.get('/api/products/:slug', getProduct);
  router.post('/api/products/:slug/reports', createReport);
  router.get('/api/me/submissions', listMySubmissions);
  router.get('/api/submissions', listSubmissions);
  router.get('/api/admin/users', listUsers);
  router.get('/api/admin/reports', listReports);
  router.post('/api/submissions', createSubmission);
  router.post('/api/uploads/images', uploadImage);
  router.post('/api/admin/submissions/:id/approve', approveSubmission);
  router.post('/api/admin/submissions/:id/reject', rejectSubmission);
  router.post('/api/admin/submissions/:id/status', transitionSubmission);
  router.post('/api/me/submissions/:id/resubmit', resubmitSubmission);
  router.post('/api/admin/users/:id/role', updateUserRole);
  router.post('/api/admin/reports/:id/status', resolveReport);

  const server = createServer((request, response) => {
    if (request.method === 'GET' && request.url.startsWith('/uploads/')) {
      serveUpload(request, response);
      return;
    }
    router.handle(request, response);
  });

  server.listen(config.port, config.host, () => {
    console.log(
      `Betaware API listening on http://${config.host}:${config.port} using ${repositories.provider} storage`,
    );
  });
}

bootstrap().catch((error) => {
  console.error(error.message);
  process.exit(1);
});
