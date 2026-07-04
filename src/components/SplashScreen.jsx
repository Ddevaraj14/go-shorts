import Logo from './Logo';
import StatusBar from './StatusBar';

export default function SplashScreen({ onDone }) {
  return (
    <div className="splash brand-bg screen-enter">
      <StatusBar />
      <Logo />
      <p className="splash-tagline">Swipe &amp; Vibe</p>
      <p className="splash-sub">Only the moments that matter</p>
      <div className="splash-loader">
        <div className="splash-loader-fill" onAnimationEnd={onDone} />
      </div>
      <div className="home-indicator" />
    </div>
  );
}
