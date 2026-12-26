import { BrowserRouter, Routes, Route, Link } from 'react-router-dom';
import { lazy, Suspense } from 'react';
import { ErrorBoundary } from './components/ErrorBoundary';
import { PageShell } from './components/PageShell';
import { ScrollManager } from './components/ScrollManager';

// Lazy load pages for better performance
const Home = lazy(() => import('./pages/Home'));
const HimalayanMapPage = lazy(() => import('./pages/HimalayanMapPage'));
const LocationDetailsPage = lazy(() => import('./pages/LocationDetailsPage'));
const StatsDashboard = lazy(() => import('./pages/StatsDashboard'));
const AboutPage = lazy(() => import('./pages/AboutPage'));
const DataPage = lazy(() => import('./pages/DataPage'));
const BrowsePage = lazy(() => import('./pages/BrowsePage'));
const EmbedPage = lazy(() => import('./pages/EmbedPage'));

const PageLoader = () => <p className="min-h-screen flex items-center justify-center text-mute" role="status">Loading</p>;

const NotFound = () => (
  <PageShell title="Page not found" intro="The address may have changed. Every site in the atlas is on the browse page.">
    <Link to="/browse" className="btn">Browse the sites</Link>
  </PageShell>
);

function App() {
  return (
    <ErrorBoundary>
      <BrowserRouter>
        <Suspense fallback={<PageLoader />}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/map" element={<HimalayanMapPage />} />
            <Route path="/locations/:id" element={<LocationDetailsPage />} />
            <Route path="/atlas" element={<StatsDashboard />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/data" element={<DataPage />} />
            <Route path="/browse" element={<BrowsePage />} />
            <Route path="/embed" element={<EmbedPage />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
          <ScrollManager />
        </Suspense>
      </BrowserRouter>
    </ErrorBoundary>
  );
}

export default App;
