import { useState } from 'react';
import SplashScreen from './components/SplashScreen';
import WelcomeScreen from './components/WelcomeScreen';
import ShortsPlayer from './components/ShortsPlayer';

// Screen states
const SCREENS = { SPLASH: 'splash', WELCOME: 'welcome', PLAYER: 'player' };

export default function App() {
  const [screen, setScreen] = useState(SCREENS.SPLASH);

  return (
    <div className="app-shell">
      {screen === SCREENS.SPLASH && (
        <SplashScreen onDone={() => setScreen(SCREENS.WELCOME)} />
      )}
      {screen === SCREENS.WELCOME && (
        <WelcomeScreen onStart={() => setScreen(SCREENS.PLAYER)} />
      )}
      {screen === SCREENS.PLAYER && (
        <ShortsPlayer />
      )}
    </div>
  );
}
