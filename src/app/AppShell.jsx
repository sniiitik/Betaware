import { useEffect } from 'react';
import { useSession } from '../features/auth/useSession';
import { useMySubmissions } from '../features/submissions/useMySubmissions';
import { useArchiveProducts } from '../features/catalog/useArchiveProducts';
import { useCategoryCatalog } from '../features/catalog/useCategoryCatalog';
import { useCategories } from '../features/catalog/useCategories';
import { useCategoryTaxonomy } from '../features/catalog/useCategoryTaxonomy';
import { useProduct } from '../features/catalog/useProduct';
import { useProducts } from '../features/catalog/useProducts';
import { navigate } from './navigation';
import { useRoute } from './useRoute';
import { AdminPage } from '../pages/AdminPage';
import { ArchivePage } from '../pages/ArchivePage';
import { BrowsePage } from '../pages/BrowsePage';
import { CategoryPage } from '../pages/CategoryPage';
import { Topbar } from '../components/Topbar';
import { VerificationBanner } from '../components/VerificationBanner';
import { HomePage } from '../pages/HomePage';
import { LoadingPage } from '../pages/LoadingPage';
import { LoginPage } from '../pages/LoginPage';
import { NotFoundPage } from '../pages/NotFoundPage';
import { ProductPage } from '../pages/ProductPage';
import { ProfilePage } from '../pages/ProfilePage';
import { SearchPage } from '../pages/SearchPage';
import { SubmitPage } from '../pages/SubmitPage';
import { TrendingPage } from '../pages/TrendingPage';
import { VerifyEmailPage } from '../pages/VerifyEmailPage';
import { SettingsPage } from '../pages/SettingsPage';
import { AccountRecoveryPage } from '../pages/AccountRecoveryPage';
import { LegalPage } from '../pages/LegalPage';
import { SiteFooter } from '../components/SiteFooter';

export function AppShell() {
  const route = useRoute();
  const session = useSession();
  const categoriesQuery = useCategories();
  const taxonomyQuery = useCategoryTaxonomy();
  const productsQuery = useProducts();
  const productQuery = useProduct(route.page === 'product' ? route.slug : null);
  const categoryCatalogQuery = useCategoryCatalog(
    route.page === 'category' ? route.slug : null,
  );
  const archiveQuery = useArchiveProducts(route.page === 'archive' ? route : null);
  const mySubmissionsQuery = useMySubmissions(Boolean(session.user));

  const isHome = route.page === 'home';
  const isLogin = route.page === 'login';
  const isProfile = route.page === 'profile';
  const isSettings = route.page === 'settings';
  const isPrivacy = route.page === 'privacy';
  const isTerms = route.page === 'terms';
  const isVerifyEmail = route.page === 'verify-email';
  const isAccountRecovery = ['forgot-password', 'reset-password', 'confirm-email-change'].includes(route.page);
  const isSearch = route.page === 'search';
  const isBrowse = route.page === 'browse';
  const isTrending = route.page === 'trending';
  const isCategory = route.page === 'category';
  const isArchive = route.page === 'archive';
  const isAdmin = route.page === 'admin';
  const isSubmit = route.page === 'submit';
  const isProduct = route.page === 'product';

  useEffect(() => {
    if (isSubmit && !session.isLoading && !session.user) {
      navigate('/login');
    }
  }, [isSubmit, session.isLoading, session.user]);

  const needsCatalog =
    session.isLoading ||
    (isHome &&
      (productsQuery.isLoading || categoriesQuery.isLoading || taxonomyQuery.isLoading)) ||
    (isBrowse && (categoriesQuery.isLoading || taxonomyQuery.isLoading)) ||
    (isSubmit && categoriesQuery.isLoading) ||
    (isProduct && productQuery.isLoading) ||
    (isCategory && categoryCatalogQuery.isLoading) ||
    (isArchive && archiveQuery.isLoading) ||
    (isProfile && mySubmissionsQuery.isLoading);

  if (needsCatalog) {
    return (
      <div className="page-shell">
        <Topbar onLogout={session.logout} user={session.user} />
        <LoadingPage />
      </div>
    );
  }

  return (
    <div className="page-shell">
      <Topbar onLogout={session.logout} user={session.user} />
      <VerificationBanner
        onResend={session.resendVerification}
        previewUrl={session.verificationPreviewUrl}
        user={session.user}
      />

      {isLogin && (
        <LoginPage
          onLogin={session.login}
          onRegister={session.register}
          user={session.user}
        />
      )}

      {isVerifyEmail && (
        <VerifyEmailPage
          onVerified={session.refresh}
          token={new URLSearchParams(window.location.search).get('token') || ''}
        />
      )}

      {isAccountRecovery && (
        <AccountRecoveryPage mode={route.page} onAccountUpdated={session.refresh} />
      )}

      {isProfile && session.user && (
        <ProfilePage
          onRefresh={mySubmissionsQuery.refresh}
          submissions={mySubmissionsQuery.submissions}
          submissionsError={mySubmissionsQuery.error}
          user={session.user}
        />
      )}

      {isProfile && !session.user && (
        <section className="panel status-panel">
          <p className="eyebrow">LOGIN REQUIRED</p>
          <h2>You need to sign in to view your Betaware profile.</h2>
        </section>
      )}

      {isSettings && session.user && <SettingsPage onDeleted={session.refresh} onUpdated={session.refresh} user={session.user} />}
      {isSettings && !session.user && <section className="panel status-panel"><p className="eyebrow">LOGIN REQUIRED</p><h2>Sign in to manage your account.</h2></section>}

      {isHome && (
        <HomePage
          products={productsQuery.products}
          taxonomy={taxonomyQuery.taxonomy}
          user={session.user}
        />
      )}

      {isPrivacy && <LegalPage type="privacy" />}
      {isTerms && <LegalPage type="terms" />}

      {isSearch && <SearchPage />}

      {isBrowse && (
        <BrowsePage
          categories={categoriesQuery.categories}
          taxonomy={taxonomyQuery.taxonomy}
        />
      )}

      {isTrending && <TrendingPage />}

      {isCategory && categoryCatalogQuery.categoryCatalog?.category && (
        <CategoryPage categoryCatalog={categoryCatalogQuery.categoryCatalog} />
      )}

      {isArchive && <ArchivePage archive={archiveQuery.archive} />}

      {isAdmin && <AdminPage section={route.section} user={session.user} />}

      {isSubmit && session.user && (
        <SubmitPage
          categories={categoriesQuery.categories}
          onSubmitted={mySubmissionsQuery.refresh}
          user={session.user}
        />
      )}

      {isProduct && productQuery.product && (
        <ProductPage
          product={productQuery.product}
          relatedProducts={productsQuery.products
            .filter((item) => item.slug !== productQuery.product.slug)
            .slice(0, 3)}
          user={session.user}
        />
      )}

      {((isProduct && !productQuery.product && !productQuery.isLoading) ||
        (isCategory &&
          !categoryCatalogQuery.categoryCatalog?.category &&
          !categoryCatalogQuery.isLoading)) && <NotFoundPage />}

      {(productsQuery.error ||
        session.error ||
        categoriesQuery.error ||
        taxonomyQuery.error ||
        productQuery.error ||
        categoryCatalogQuery.error ||
        archiveQuery.error ||
        (!isProfile && mySubmissionsQuery.error)) && (
        <section className="panel status-panel">
          <p className="eyebrow">API STATUS</p>
          <h2>We could not load part of the launch data.</h2>
          <p>
            Start the backend with <code>npm run dev:server</code> and refresh
            the page.
          </p>
        </section>
      )}
      <SiteFooter />
    </div>
  );
}
