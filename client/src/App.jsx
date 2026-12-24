import React, { Suspense, lazy } from 'react';
import { useGameStore } from './store/useGameStore';
import WelcomeScreen from './pages/WelcomeScreen';
import LoadingScreen from './components/LoadingScreen';

const WonderlandPage = lazy(() => import('./pages/WonderlandPage'));
const ChristmasSurprisePage = lazy(() => import('./pages/ChristmasSurprisePage'));

export default function App() {
  const screen = useGameStore((s) => s.screen);
  const isTransitioning = useGameStore((s) => s.isTransitioning);
  const secretDoorUnlocked = useGameStore((s) => s.secretDoorUnlocked);
  const secretDoorState = useGameStore((s) => s.secretDoorState);

  const canShowSurprise =
    screen === 'secret' && secretDoorUnlocked && secretDoorState === 'surprisePage';

  return (
    <>
      {screen === 'welcome' ? (
        <WelcomeScreen />
      ) : canShowSurprise ? (
        <Suspense fallback={<LoadingScreen visible />}>
          <ChristmasSurprisePage />
        </Suspense>
      ) : (
        <Suspense fallback={<LoadingScreen visible />}>
          <WonderlandPage />
        </Suspense>
      )}
      <div className={`scene-transition-veil ${isTransitioning ? 'active' : ''}`} />
    </>
  );
}
