import { Suspense, useEffect, useState, useRef } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useNavigate, useLocation, useMatch } from 'react-router-dom';
import ErrorBoundary from './components/common/ErrorBoundary/ErrorBoundary';
import { LanguageProvider } from './context/LanguageContext';
import CustomerLayout from './components/layout/CustomerLayout';
import { ConsultationProvider, useConsultation } from './context/ConsultationContext';
import ChatPage, { ChatProvider, useChatWindow } from './features/customer-account/ChatPage';
import { CustomerAccountProvider, useCustomerAccount } from './features/customer-account/CustomerAccount';
import { rememberSelection, clearSelection, pendingSelection } from './services/consultationResume';
import { marketplaceEnabled, marketplacePath } from './pages/Marketplace/paths';
import {
  lazyWithRetry,
  SmartLoadingShell,
  startFpsHealthMonitor,
  cleanupDetachedRouteAnimations,
} from './core/performance';

const Marketplace = marketplaceEnabled ? lazyWithRetry(() => import('./pages/Marketplace/Marketplace')) : null;
const ProductDetail = marketplaceEnabled ? lazyWithRetry(() => import('./pages/Marketplace/ProductDetail')) : null;
const DailyTourPreview = lazyWithRetry(() => import('./pages/Marketplace/DailyTourPreview'));
const GolfPreview = lazyWithRetry(() => import('./pages/Marketplace/GolfPreview'));
const AdminTourPreview = lazyWithRetry(() => import('./pages/Marketplace/AdminTourPreview'));
const AdminAccommodationPreview = lazyWithRetry(() => import('./pages/Marketplace/AdminAccommodationPreview'));
const AdminCatalogPreview = lazyWithRetry(() => import('./pages/Marketplace/AdminCatalogPreview'));
const HomeRoute = lazyWithRetry(() => import('./pages/Home/HomeRoute'));
const DestinationPage = lazyWithRetry(() => import('./features/destinations/DestinationPage'));
const ExperienceDrawer = lazyWithRetry(() => import('./components/common/ExperienceDrawer/ExperienceDrawer'));
const QuickConsultationForm = lazyWithRetry(() => import('./components/common/QuoteModal/QuickConsultationForm'));
const QuoteModal = lazyWithRetry(() => import('./components/common/QuoteModal/QuoteModal'));
const FloatingActions = lazyWithRetry(() => import('./components/layout/FloatingActions/FloatingActions'));
const AccountWorkspace = lazyWithRetry(() => import('./features/customer-account/AccountWorkspace'));
const BlogListingPage = lazyWithRetry(() =>
  import('./features/blog/SignatureTravelJournal').then((m) => ({ default: m.BlogListingPage }))
);
const BlogArticleDetailPage = lazyWithRetry(() =>
  import('./features/blog/SignatureTravelJournal').then((m) => ({ default: m.BlogArticleDetailPage }))
);

function RouteLoadingFallback() {
  const location = useLocation();
  return <SmartLoadingShell pathname={location.pathname} />;
}

function RouteLifecycleSweeper() {
  const location = useLocation();
  const account = useMatch('/account/*');
  const trip = useMatch('/my-trip/*');
  const consultation = useMatch('/consultation/*');
  const noIndex = Boolean(account || trip || consultation);
  useEffect(() => {
    if (!noIndex) return;
    const robots = document.createElement('meta');
    robots.name = 'robots';
    robots.content = 'noindex, nofollow';
    document.head.prepend(robots);
    return () => robots.remove();
  }, [noIndex]);
  const previousPath = useRef(location.pathname);
  useEffect(() => {
    if (previousPath.current === location.pathname) return;
    previousPath.current = location.pathname;
    const rafId = window.requestAnimationFrame(() => {
      cleanupDetachedRouteAnimations();
    });
    const timerId = window.setTimeout(() => {
      cleanupDetachedRouteAnimations();
    }, 260);
    return () => {
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(timerId);
    };
  }, [location.pathname]);
  return null;
}

// Mount before QuoteModal sets its siblings inert. The draft stays in the
// consultation provider while the existing account dialog owns focus.
function ConsultationAccess({ children, cancel }) {
  const account = useCustomerAccount();
  const { quickDraft, discardQuick, submission, editQuick, consultationOptions } = useConsultation();
  const initial = useRef(account?.sessionCheck || 0);
  const prompted = useRef(false);
  const checked = account?.sessionCheck > initial.current;
  const id = account?.profile?.id;
  const owner = quickDraft?.accountId || submission?.customerId;
  useEffect(() => {
    window.dispatchEvent(new Event('customer-session-changed'));
  }, []);
  useEffect(() => {
    if (!checked) return;
    if (id) {
      clearSelection();
      prompted.current = false;
      if (owner && owner !== id) {
        cancel();
        discardQuick();
      } else if (quickDraft && !owner) editQuick('accountId', id);
      return;
    }
    if (account.panel) return;
    if (prompted.current) {
      clearSelection();
      cancel();
    }
    else {
      prompted.current = true;
      if (!owner && quickDraft) rememberSelection(consultationOptions || {
        source: quickDraft.entry.source, destinationId: quickDraft.destinationId,
        page: location.pathname === '/consultation',
      });
      account.open(document.activeElement);
    }
  }, [account, checked, id, owner, cancel, discardQuick, quickDraft, editQuick, consultationOptions]);
  if (!checked || !id || (owner && owner !== id)) return null;
  return children;
}

function CustomerOverlays() {
  const { modalOpen, drawerOpen, closeConsultation, openNewConsultation } = useConsultation();
  const account = useCustomerAccount();
  const navigate = useNavigate();
  const {pathname} = useLocation();
  const resume = useRef(undefined);
  useEffect(() => {
    if (!account?.sessionCheck || modalOpen || resume.current === null) return;
    const saved = resume.current ?? pendingSelection();
    resume.current = null;
    if (!saved) return;
    if (saved.path !== pathname) {
      if (account.profile && (pathname === '/account/profile' || pathname === '/')) {
        resume.current = saved;
        navigate(saved.path,{replace:true});
      } else clearSelection();
      return;
    }
    if (!saved.selection.page) openNewConsultation(saved.selection);
  }, [account, modalOpen, navigate, openNewConsultation, pathname]);
  const [floatingReady, setFloatingReady] = useState(false);
  const chat = useChatWindow();
  const consultationPage = useMatch('/consultation/*');
  const dailyPreview = useMatch('/marketplace/admin-preview/daily-tours/:productId');
  const golfPreview = useMatch('/marketplace/admin-preview/golf/:productId');
  const previewTour = useMatch('/marketplace/admin-preview/:productId');
  const previewAcc = useMatch('/marketplace/admin-preview/accommodation/:productId');
  const previewCatalog = useMatch('/marketplace/admin-preview/catalog/:productId');

  // Defer FloatingActions until after critical route paint/idle so it never competes with Hero LCP on Slow 4G
  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    let done = false;
    const enable = () => {
      if (done) return;
      done = true;
      setFloatingReady(true);
    };
    const idleId =
      typeof window.requestIdleCallback === 'function'
        ? window.requestIdleCallback(enable, { timeout: 1800 })
        : null;
    const timerId = idleId === null ? window.setTimeout(enable, 1400) : null;
    window.addEventListener('pointerdown', enable, { passive: true, once: true });
    window.addEventListener('scroll', enable, { passive: true, once: true });
    return () => {
      done = true;
      if (idleId !== null && typeof window.cancelIdleCallback === 'function') {
        window.cancelIdleCallback(idleId);
      }
      if (timerId !== null) window.clearTimeout(timerId);
      window.removeEventListener('pointerdown', enable);
      window.removeEventListener('scroll', enable);
    };
  }, []);

  if (dailyPreview || golfPreview || previewTour || previewAcc || previewCatalog) return null;
  return <>
    {drawerOpen&&<ErrorBoundary isolated><Suspense fallback={null}><ExperienceDrawer /></Suspense></ErrorBoundary>}
    {modalOpen&&<ConsultationAccess cancel={closeConsultation}><ErrorBoundary isolated><Suspense fallback={null}><QuoteModal /></Suspense></ErrorBoundary></ConsultationAccess>}
    {floatingReady&&!consultationPage&&!chat?.visible&&<ErrorBoundary isolated><Suspense fallback={null}><FloatingActions /></Suspense></ErrorBoundary>}
  </>;
}

function ConsultationPage() {
  const sessionReady = !!useCustomerAccount()?.sessionCheck;
  const { openNewConsultation, quickDraft, pageActive, submission, modalOpen } = useConsultation();
  const navigate = useNavigate();
  const started = useRef(false);
  const ready = pageActive && (!!quickDraft || submission?.state === 'success');
  useEffect(() => {
    if (modalOpen || !sessionReady) return;
    if (!started.current || !ready) {
      started.current = true;
      openNewConsultation({ source: 'consultation', page: true });
    }
  }, [modalOpen, sessionReady, openNewConsultation, ready]);
  return <>
    {ready && !modalOpen && <ConsultationAccess cancel={() => navigate('/', {replace:true})}><QuickConsultationForm page onClose={() => navigate('/')} /></ConsultationAccess>}
  </>;
}

const TripCenter = lazyWithRetry(() => import('./features/trip-center/TripCenter'));
function AppContent() {
  useEffect(() => {
    const stopMonitor = startFpsHealthMonitor();
    return () => stopMonitor?.();
  }, []);

  return (
    <Router>
      <CustomerAccountProvider>
        <ChatProvider>
        <div className="travel-platform-app">
          <CustomerLayout>
            <Suspense fallback={<RouteLoadingFallback />}>
              <Routes>
                <Route path="/" element={<HomeRoute />} />
                <Route path="/consultation/chat" element={<ChatPage />} />
                <Route path="/consultation" element={<ConsultationPage />} />
                <Route path="/blog" element={<ErrorBoundary isolated><BlogListingPage destinationMode={false} /></ErrorBoundary>} />
                <Route path="/blog/:slug" element={<ErrorBoundary isolated><BlogArticleDetailPage destinationMode={false} /></ErrorBoundary>} />
                <Route path="/quotations" element={<Navigate replace to="/bookings?tab=quotes" />} />
                <Route path="/quotations/:id" element={<TripCenter key="quotes" />} />
                <Route path="/bookings/:id?" element={<TripCenter key="bookings" booking />} />
                <Route path="/bookings/:id/payment" element={<TripCenter key="payment" booking />} />
                <Route path="/my-trip/*" element={<Navigate replace to="/bookings" />} />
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
          </CustomerLayout>

          <RouteLifecycleSweeper />
          <CustomerOverlays />
        </div>
        </ChatProvider>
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
