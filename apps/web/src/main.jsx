import { loadCurrency } from './features/commerce/displayCurrency.js';
import { registerStaleChunkRecovery } from './core/performance/lazyWithRetry.js';
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.jsx';
import { marketplaceEnabled, marketplacePath } from './pages/Marketplace/paths';
import { warmMarketplace } from './pages/Marketplace/catalogRequest.js';
import './styles/global.css';

// Recover cleanly (at most once per 30s) if a stale hashed JS/CSS chunk 404s after a new release.
registerStaleChunkRecovery();

// Kick off currency policy fetch in parallel without blocking React initial mount or SmartLoadingShell paint.
loadCurrency();

// Eliminate sequential route chunk waterfalls by pre-warming ONLY the active initial route in parallel with React boot.
(function prewarmActiveRouteChunks() {
  if (typeof window === 'undefined') return;
  const path = (window.location.pathname || '/').replace(/\/+$/, '') || '/';
  try {
    if (path === '/') {
      import('./pages/Home/HomeRoute');
    } else if (marketplaceEnabled && path === marketplacePath) {
      import('./pages/Marketplace/Marketplace').catch(() => {});
      if (!window.location.search) warmMarketplace();
    } else if (marketplaceEnabled && path.startsWith(marketplacePath + '/products/')) {
      import('./pages/Marketplace/ProductDetail').catch(() => {});
    } else if (/^\/destinations\/(da-nang|danang|vietnam-danang)\/itinerary$/i.test(path)) {
      import('./features/destinations/DestinationPage');
      import('./features/destinations/components/DaNang/DaNangItineraryPage');
      import('./features/destinations/data/da-nang.config.js');
    } else if (/^\/destinations\/(da-nang|danang|vietnam-danang)$/i.test(path)) {
      import('./features/destinations/DestinationPage');
      import('./features/destinations/components/DaNang/DaNangDiscoveryPage');
      import('./features/destinations/data/da-nang.config.js');
    } else if (/^\/destinations\/(ha-noi|hanoi|vietnam-hanoi)$/i.test(path)) {
      import('./features/destinations/DestinationPage');
      import('./features/destinations/components/Hanoi/HanoiExperiencePage');
      import('./features/destinations/data/ha-noi.config.js');
    } else if (/^\/destinations\/(phu-quoc|phuquoc|vietnam-phuquoc)\/itinerary$/i.test(path)) {
      import('./features/destinations/DestinationPage');
      import('./features/destinations/components/PhuQuoc/PhuQuocItineraryPage');
      import('./features/destinations/data/phu-quoc.config.js');
    } else if (/^\/destinations\/(phu-quoc|phuquoc|vietnam-phuquoc)$/i.test(path)) {
      import('./features/destinations/DestinationPage');
      import('./features/destinations/components/PhuQuoc/PhuQuocDiscoveryPage');
      import('./features/destinations/data/phu-quoc.config.js');
    } else if (/^\/destinations\/[^/]+\/blog/.test(path) || path.startsWith('/blog')) {
      import('./features/blog/SignatureTravelJournal');
    }
  } catch {
    // Best-effort prewarm; lazyWithRetry handles actual rendering & retries
  }
})();

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
