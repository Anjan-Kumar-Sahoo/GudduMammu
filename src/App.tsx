import React, { useCallback, useState } from 'react';
import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
  useLocation,
} from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { WeddingProvider, useWedding } from './store/WeddingContext';
import { LuxuryAtmosphere } from './scenes/LuxuryAtmosphere';
import { FloatingMonogramMenu } from './components/navigation/FloatingMonogramMenu';
import { AudioController } from './components/audio/AudioController';
import { WelcomePage } from './pages/WelcomePage';
import { HaldiPage } from './pages/HaldiPage';
import { TraditionsPage } from './pages/TraditionsPage';
import { WeddingPage } from './pages/WeddingPage';
import { ReceptionPage } from './pages/ReceptionPage';

const ExperienceShell: React.FC = () => {
  const location = useLocation();
  const { hasOpenedGateway, openGateway, reducedMotion } = useWedding();

  const [isOpeningGateway, setIsOpeningGateway] = useState(false);
  const [haldiBurst, setHaldiBurst] = useState(false);
  const [traditionStage, setTraditionStage] = useState<0 | 1 | 2>(0);
  const [weddingBlessingActive, setWeddingBlessingActive] = useState(false);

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

  return (
    <div className="relative min-h-[100dvh] w-full overflow-x-hidden">
      {/* Serene VIP Atmospheric Backdrop */}
      <LuxuryAtmosphere
        burstActive={isOpeningGateway || haldiBurst || weddingBlessingActive}
      />

      {/* Discreet Luxury Navigation */}
      {(hasOpenedGateway || location.pathname !== '/') && (
        <FloatingMonogramMenu />
      )}

      {/* Route Views with Silky Editorial Transitions */}
      <AnimatePresence mode="wait">
        <motion.div
          key={location.pathname}
          initial={reducedMotion ? false : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={reducedMotion ? undefined : { opacity: 0, y: -8 }}
          transition={{ duration: 0.45, ease: 'easeOut' }}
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
            <Route
              path="/haldi"
              element={
                <HaldiPage
                  haldiBurst={haldiBurst}
                  onTriggerHaldiBurst={handleHaldiBurst}
                />
              }
            />
            <Route
              path="/traditions"
              element={
                <TraditionsPage
                  traditionStage={traditionStage}
                  onSelectStage={setTraditionStage}
                />
              }
            />
            <Route
              path="/wedding"
              element={
                <WeddingPage
                  blessingActive={weddingBlessingActive}
                  onShowerBlessings={handleShowerBlessings}
                />
              }
            />
            <Route path="/reception" element={<ReceptionPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </motion.div>
      </AnimatePresence>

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
