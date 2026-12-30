import React, { useCallback, useEffect, useState } from 'react';
import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
  useLocation,
} from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { WeddingProvider, useWedding } from './store/WeddingContext';
import type { ChapterSlug } from './types/wedding';
import { LuxuryAtmosphere } from './scenes/LuxuryAtmosphere';
import { SiteNavbar } from './components/navigation/SiteNavbar';
import { SiteFooter } from './components/navigation/SiteFooter';
import { AudioController } from './components/audio/AudioController';
import { WelcomePage } from './pages/WelcomePage';
import { StorySection } from './pages/StorySection';
import { EventsSection } from './pages/EventsSection';
import { FamiliesSection } from './pages/FamiliesSection';
import { FamilyTreeSection } from './pages/FamilyTreeSection';
import { GallerySection } from './pages/GallerySection';
import { AdminPage } from './pages/AdminPage';

const ROUTE_TO_CHAPTER: Record<string, ChapterSlug> = {
  '/': 'welcome',
  '/story': 'story',
  '/events': 'events',
  '/families': 'families',
  '/family-tree': 'family-tree',
  '/gallery': 'gallery',
};

const ExperienceShell: React.FC = () => {
  const location = useLocation();
  const {
    hasOpenedGateway,
    openGateway,
    setActiveChapter,
    reducedMotion,
  } = useWedding();

  const [isOpeningGateway, setIsOpeningGateway] = useState(false);
  const [haldiBurst, setHaldiBurst] = useState(false);
  const [weddingBlessingActive, setWeddingBlessingActive] = useState(false);

  const isAdminRoute = location.pathname === '/admin';
  const sharedPhotoParam = new URLSearchParams(location.search).get('photo');

  // If visiting a shared photo URL like /?photo={id}#gallery, route to /gallery?photo={id}
  if (!isAdminRoute && location.pathname === '/' && sharedPhotoParam) {
    return (
      <Navigate
        to={`/gallery?photo=${encodeURIComponent(sharedPhotoParam)}`}
        replace
      />
    );
  }

  // Sync active chapter theme with current route
  useEffect(() => {
    if (isAdminRoute) return;
    const chapter = ROUTE_TO_CHAPTER[location.pathname];
    if (chapter) {
      setActiveChapter(chapter);
      if (chapter !== 'welcome' && !hasOpenedGateway) {
        openGateway();
      }
    }
  }, [isAdminRoute, location.pathname, hasOpenedGateway, openGateway, setActiveChapter]);

  // Smooth-scroll to nested event anchors like /events#haldi
  useEffect(() => {
    if (isAdminRoute || !location.hash) return;
    const targetId = location.hash.replace(/^#/, '');
    const id = window.setTimeout(() => {
      const el = document.getElementById(targetId);
      if (el) {
        el.scrollIntoView({
          behavior: reducedMotion ? 'auto' : 'smooth',
          block: 'start',
        });
      }
    }, 100);
    return () => window.clearTimeout(id);
  }, [isAdminRoute, location.pathname, location.hash, reducedMotion]);

  const handleTriggerOpenGateway = useCallback(() => {
    setIsOpeningGateway(true);
    const delay = reducedMotion ? 150 : 950;
    window.setTimeout(() => {
      openGateway();
      setIsOpeningGateway(false);
    }, delay);
  }, [openGateway, reducedMotion]);

  const handleHaldiBurst = useCallback(() => {
    setHaldiBurst(true);
    window.setTimeout(() => setHaldiBurst(false), 2600);
  }, []);

  const handleShowerBlessings = useCallback(() => {
    setWeddingBlessingActive(true);
    window.setTimeout(() => setWeddingBlessingActive(false), 3200);
  }, []);

  if (isAdminRoute) {
    return (
      <Routes>
        <Route path="/admin" element={<AdminPage />} />
      </Routes>
    );
  }

  const showChrome = hasOpenedGateway || location.pathname !== '/';

  return (
    <div className="relative min-h-[100dvh] w-full overflow-x-hidden">
      {/* Serene VIP Atmospheric Backdrop */}
      <LuxuryAtmosphere
        burstActive={isOpeningGateway || haldiBurst || weddingBlessingActive}
      />

      {/* Sticky Pattachitra-Trimmed Navigation Bar */}
      {showChrome && <SiteNavbar />}

      {/* Separate Pages with Smooth Transitions */}
      <AnimatePresence mode="wait">
        <motion.main
          key={location.pathname}
          initial={reducedMotion ? false : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={reducedMotion ? undefined : { opacity: 0, y: -8 }}
          transition={{ duration: 0.38, ease: 'easeOut' }}
        >
          <Routes location={location}>
            <Route
              path="/"
              element={
                <WelcomePage
                  isOpeningGateway={isOpeningGateway}
                  onTriggerOpenGateway={handleTriggerOpenGateway}
                />
              }
            />
            <Route path="/story" element={<StorySection />} />
            <Route
              path="/events"
              element={
                <EventsSection
                  haldiBurst={haldiBurst}
                  onTriggerHaldiBurst={handleHaldiBurst}
                  weddingBlessingActive={weddingBlessingActive}
                  onShowerBlessings={handleShowerBlessings}
                />
              }
            />
            <Route path="/families" element={<FamiliesSection />} />
            <Route path="/family-tree" element={<FamilyTreeSection />} />
            <Route path="/gallery" element={<GallerySection />} />

            {/* Legacy ceremony route redirects */}
            <Route
              path="/haldi"
              element={<Navigate to="/events#haldi" replace />}
            />
            <Route
              path="/traditions"
              element={<Navigate to="/events#traditions" replace />}
            />
            <Route
              path="/wedding"
              element={<Navigate to="/events#wedding" replace />}
            />
            <Route
              path="/reception"
              element={<Navigate to="/events#reception" replace />}
            />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </motion.main>
      </AnimatePresence>

      {/* Heritage Footer */}
      {showChrome && <SiteFooter />}

      {/* Single Persistent Music & SFX Controller */}
      <AudioController />
    </div>
  );
};

export function App() {
  return (
    <WeddingProvider>
      <BrowserRouter>
        <ExperienceShell />
      </BrowserRouter>
    </WeddingProvider>
  );
}

export default App;
