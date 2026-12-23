import React, { Suspense, lazy } from 'react';
import { useGameStore } from './store/useGameStore';
import WelcomeScreen from './pages/WelcomeScreen';
import LoadingScreen from './components/LoadingScreen';

const WonderlandPage = lazy(() => import('./pages/WonderlandPage'));

export default function App() {
  const screen = useGameStore((s) => s.screen);
  const isTransitioning = useGameStore((s) => s.isTransitioning);

  return (
    <>
      {screen === 'welcome' ? (
        <WelcomeScreen />
      ) : (
        <Suspense fallback={<LoadingScreen visible />}>
          <WonderlandPage />
        </Suspense>
      )}
      <div className={`scene-transition-veil ${isTransitioning ? 'active' : ''}`} />
    </>
  );
}
