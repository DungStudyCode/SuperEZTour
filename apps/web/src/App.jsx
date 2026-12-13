import React, { Suspense, lazy } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useMatch } from 'react-router-dom';
import ErrorBoundary from './components/common/ErrorBoundary/ErrorBoundary';
import { LanguageProvider } from './context/LanguageContext';
import { ConsultationProvider, useConsultation } from './context/ConsultationContext';
import FloatingActions from './components/layout/FloatingActions/FloatingActions';
import { CustomerAccountProvider } from './features/customer-account/CustomerAccount';
import { marketplaceEnabled, marketplacePath } from './pages/Marketplace/paths';

const Marketplace = marketplaceEnabled ? lazy(() => import('./pages/Marketplace/Marketplace')) : null;
const ProductDetail = marketplaceEnabled ? lazy(() => import('./pages/Marketplace/ProductDetail')) : null;
const DailyTourPreview = lazy(() => import('./pages/Marketplace/DailyTourPreview'));
const GolfPreview = lazy(() => import('./pages/Marketplace/GolfPreview'));
const AdminTourPreview = lazy(() => import('./pages/Marketplace/AdminTourPreview'));
const AdminAccommodationPreview = lazy(() => import('./pages/Marketplace/AdminAccommodationPreview'));
const AdminCatalogPreview = lazy(() => import('./pages/Marketplace/AdminCatalogPreview'));
const HomeRoute = lazy(() => import('./pages/Home/HomeRoute'));
const DestinationPage = lazy(() => import('./features/destinations/DestinationPage'));
const ExperienceDrawer = lazy(() => import('./components/common/ExperienceDrawer/ExperienceDrawer'));
const QuoteModal = lazy(() => import('./components/common/QuoteModal/QuoteModal'));
const AccountWorkspace = lazy(() => import('./features/customer-account/AccountWorkspace'));
const MyTrip = lazy(() => import('./features/my-trip/MyTrip'));
const BlogListingPage = lazy(() =>
  import('./features/blog/SignatureTravelJournal').then((m) => ({ default: m.BlogListingPage }))
);
const BlogArticleDetailPage = lazy(() =>
  import('./features/blog/SignatureTravelJournal').then((m) => ({ default: m.BlogArticleDetailPage }))
);

function RouteLoadingFallback() {
  return <div style={{ minHeight: '100vh', background: '#061426' }} aria-busy="true" />;
}

function CustomerOverlays() {
  const { modalOpen, drawerOpen } = useConsultation();
  const dailyPreview = useMatch('/marketplace/admin-preview/daily-tours/:productId');
  const golfPreview = useMatch('/marketplace/admin-preview/golf/:productId');
  const previewTour = useMatch('/marketplace/admin-preview/:productId');
  const previewAcc = useMatch('/marketplace/admin-preview/accommodation/:productId');
  const previewCatalog = useMatch('/marketplace/admin-preview/catalog/:productId');
  if (dailyPreview || golfPreview || previewTour || previewAcc || previewCatalog) return null;
  return <>
    {drawerOpen&&<ErrorBoundary isolated><Suspense fallback={null}><ExperienceDrawer /></Suspense></ErrorBoundary>}
    {modalOpen&&<ErrorBoundary isolated><Suspense fallback={null}><QuoteModal /></Suspense></ErrorBoundary>}
    <ErrorBoundary isolated><FloatingActions /></ErrorBoundary>
  </>;
}

function AppContent() {
  return (
    <Router>
      <CustomerAccountProvider>
        <div className="travel-platform-app">
          <Suspense fallback={<RouteLoadingFallback />}>
            <Routes>
              <Route path="/" element={<HomeRoute />} />
              <Route path="/blog" element={<ErrorBoundary isolated><BlogListingPage destinationMode={false} /></ErrorBoundary>} />
              <Route path="/blog/:slug" element={<ErrorBoundary isolated><BlogArticleDetailPage destinationMode={false} /></ErrorBoundary>} />
              <Route path="/my-trip" element={<MyTrip />} />
            <Route path="/account/:section?/:requestId?" element={<AccountWorkspace />} />
              {Marketplace && <Route path={marketplacePath} element={<Marketplace />} />}
              {ProductDetail && <Route path={`${marketplacePath}/products/:slug`} element={<ProductDetail />} />}
              <Route path="/marketplace/admin-preview/accommodation/:productId" element={<AdminAccommodationPreview />} />
              <Route path="/marketplace/admin-preview/daily-tours/:productId" element={<DailyTourPreview />} />
              <Route path="/marketplace/admin-preview/golf/:productId" element={<GolfPreview />} />
              <Route path="/marketplace/admin-preview/catalog/:productId" element={<AdminCatalogPreview />} />
              <Route path="/marketplace/admin-preview/:productId" element={<AdminTourPreview />} />

              <Route
                path="/destinations/da-nang"
                element={
                  <ErrorBoundary isolated>
                    <DestinationPage slugProp="da-nang" mode="discovery" />
                  </ErrorBoundary>
                }
              />

              <Route
                path="/destinations/da-nang/itinerary"
                element={
                  <ErrorBoundary isolated>
                    <DestinationPage slugProp="da-nang" mode="itinerary" />
                  </ErrorBoundary>
                }
              />

              <Route
                path="/destinations/:slug/blog/:articleSlug"
                element={
                  <ErrorBoundary isolated>
                    <BlogArticleDetailPage destinationMode={true} />
                  </ErrorBoundary>
                }
              />

              <Route
                path="/destinations/:slug/blog"
                element={
                  <ErrorBoundary isolated>
                    <BlogListingPage destinationMode={true} />
                  </ErrorBoundary>
                }
              />

              <Route
                path="/destinations/:slug/itinerary"
                element={
                  <ErrorBoundary isolated>
                    <DestinationPage mode="itinerary" />
                  </ErrorBoundary>
                }
              />

              <Route
                path="/destinations/:slug"
                element={
                  <ErrorBoundary isolated>
                    <DestinationPage mode="discovery" />
                  </ErrorBoundary>
                }
              />

              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </Suspense>

          <CustomerOverlays />
        </div>
      </CustomerAccountProvider>
    </Router>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <LanguageProvider>
        <ConsultationProvider>
          <AppContent />
        </ConsultationProvider>
      </LanguageProvider>
    </ErrorBoundary>
  );
}

export default App;
