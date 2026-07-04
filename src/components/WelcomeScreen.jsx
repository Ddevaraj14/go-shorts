import Logo from './Logo';
import StatusBar from './StatusBar';

import imgCar    from '../assets/welcome/car.png';
import imgSport1 from '../assets/welcome/sport1.png';
import imgSport2 from '../assets/welcome/sport2.png';
import imgFood   from '../assets/welcome/food.png';
import imgDance  from '../assets/welcome/dance.png';
import imgHero   from '../assets/welcome/hero.png';
import imgStreet from '../assets/welcome/street.png';
import imgArch   from '../assets/welcome/arch.png';
import imgCity   from '../assets/welcome/city.png';
import imgFace   from '../assets/welcome/face.png';
import imgGlow   from '../assets/welcome/glow.png';
import imgPerson from '../assets/welcome/person.png';

const FIGMA_IMGS = {
  car:    imgCar,
  sport1: imgSport1,
  sport2: imgSport2,
  food:   imgFood,
  dance:  imgDance,
  hero:   imgHero,
  street: imgStreet,
  arch:   imgArch,
  city:   imgCity,
  face:   imgFace,
  glow:   imgGlow,
  person: imgPerson,
};

// ─── Depth layers ────────────────────────────────────────────────────────────
// Near = large, bright, fast (14s)
// Mid  = medium size, normal (22s)
// Far  = small, dim, slow (34s)

const NEAR_BASE = [
  { kind: 'img',     img: FIGMA_IMGS.hero,   x: 156, y: 85,  w: 118, h: 210, r: 12, op: 1.00 },
  { kind: 'img',     img: FIGMA_IMGS.city,   x: 322, y: 220, w: 98,  h: 172, r: 12, op: 0.92 },
  // Near shapes: bold, bright
  { kind: 'diamond', x: 202, y: 80,  s: 4,  color: 'rgba(255,167,38,0.55)' },
  { kind: 'bar',     x: 180, y: 32,  w: 24, h: 36,  color: 'rgba(36,219,183,0.4)', angle: 90 },
];

const MID_BASE = [
  { kind: 'img',     img: FIGMA_IMGS.car,    x: 228, y: 212, w: 72,  h: 132, r: 8,  op: 0.85 },
  { kind: 'img',     img: FIGMA_IMGS.sport1, x: 276, y: 86,  w: 60,  h: 108, r: 6,  op: 0.78 },
  { kind: 'img',     img: FIGMA_IMGS.sport2, x: 108, y: 58,  w: 60,  h: 108, r: 6,  op: 0.80 },
  { kind: 'img',     img: FIGMA_IMGS.street, x: 24,  y: 30,  w: 60,  h: 108, r: 6,  op: 0.78 },
  { kind: 'img',     img: FIGMA_IMGS.food,   x: 60,  y: 232, w: 59,  h: 108, r: 6,  op: 0.78 },
  { kind: 'img',     img: FIGMA_IMGS.person, x: 325, y: 48,  w: 48,  h: 88,  r: 6,  op: 0.62 },
  // Mid shapes: medium opacity
  { kind: 'line',    x: 264, y: 68,  w: 84, h: 1,   color: 'rgba(216,170,243,0.7)', angle: 0, animDuration: '4.6s', animDelay: '0.2s' },
  { kind: 'diamond', x: 312, y: 212, s: 6,  color: 'rgba(158,208,255,0.5)',          animDuration: '3.2s', animDelay: '0.6s' },
  { kind: 'line',    x: 100, y: 320, w: 98, h: 1,   color: 'rgba(36,219,183,0.5)', angle: 0, animDuration: '5.1s', animDelay: '1.0s' },
];

const FAR_BASE = [
  { kind: 'img',     img: FIGMA_IMGS.dance,  x: -10, y: 64,  w: 40,  h: 70,  r: 6,  op: 0.50 },
  { kind: 'img',     img: FIGMA_IMGS.arch,   x: -5,  y: 298, w: 46,  h: 80,  r: 8,  op: 0.52 },
  { kind: 'img',     img: FIGMA_IMGS.face,   x: 228, y: 18,  w: 34,  h: 58,  r: 6,  op: 0.48 },
  // Far shapes: subtle, dim
  { kind: 'diamond', x: 216, y: 380, s: 4,  color: 'rgba(36,219,183,0.4)' },
  { kind: 'diamond', x: 60,  y: 437, s: 3,  color: 'rgba(36,219,183,0.3)' },
];

// Duplicate each set offset +420px for seamless loop
const makeLayer = (base) => [...base, ...base.map(t => ({ ...t, x: t.x + 420 }))];

const NEAR = makeLayer(NEAR_BASE);
const MID  = makeLayer(MID_BASE);
const FAR  = makeLayer(FAR_BASE);

function Item({ t }) {
  if (t.kind === 'img') {
    return (
      <div style={{
        position: 'absolute',
        left: t.x, top: t.y,
        width: t.w, height: t.h,
        opacity: t.op,
        borderRadius: t.r,
        overflow: 'hidden',
        background: 'linear-gradient(135deg,#003366,#7f1cbb)',
        flexShrink: 0,
      }}>
        <img
          src={t.img} alt=""
          style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
          onError={e => { e.target.style.display = 'none'; }}
        />
      </div>
    );
  }
  if (t.kind === 'diamond') {
    return (
      <div
        className="shape-diamond"
        style={{
          position: 'absolute', left: t.x, top: t.y,
          width: t.s, height: t.s,
          background: t.color,
          animationDuration: t.animDuration || '3.6s',
          animationDelay: t.animDelay || '0s',
          pointerEvents: 'none',
        }}
      />
    );
  }
  if (t.kind === 'line' || t.kind === 'bar') {
    const isLine = t.kind === 'line';
    return (
      <div
        className={isLine ? 'shape-line' : undefined}
        style={{
          position: 'absolute', left: t.x, top: t.y,
          width: t.w, height: t.h,
          background: t.color,
          ...(isLine
            ? {
                '--shape-angle': `${t.angle || 0}deg`,
                animationDuration: t.animDuration || '4.4s',
                animationDelay: t.animDelay || '0s',
              }
            : {
                transform: `rotate(${t.angle || 0}deg)`,
              }),
          transformOrigin: 'center',
          pointerEvents: 'none',
        }}
      />
    );
  }
  return null;
}

function ParallaxLayer({ items, duration }) {
  return (
    <div className="parallax-track" style={{ animationDuration: duration }}>
      {items.map((t, i) => <Item key={i} t={t} />)}
    </div>
  );
}

export default function WelcomeScreen({ onStart }) {
  return (
    <div className="welcome brand-bg screen-enter">
      <StatusBar />

      {/* Parallax thumbnail strip — 3 depth layers, shapes move with each layer */}
      <div className="welcome-thumbs">
        {/* Far layer — slow (images + subtle shapes) */}
        <ParallaxLayer items={FAR}  duration="30s" />
        {/* Mid layer — medium (images + medium shapes) */}
        <ParallaxLayer items={MID}  duration="18s" />
        {/* Near layer — fast (images + bold shapes) */}
        <ParallaxLayer items={NEAR} duration="10s" />

        {/* Bottom fade */}
        <div style={{
          position: 'absolute', bottom: 0, left: 0, right: 0,
          height: '55%',
          background: 'linear-gradient(to bottom, transparent, rgba(0,26,51,0.92) 70%, rgba(0,26,51,1) 100%)',
          pointerEvents: 'none',
        }} />
      </div>

      {/* Bottom CTA — each element slides up + fades in sequentially */}
      <div className="welcome-bottom">
        <div className="welcome-text">
          <div className="welcome-anim" style={{ animationDelay: '0.1s' }}>
            <Logo />
          </div>
          <p className="welcome-tagline welcome-anim" style={{ animationDelay: '0.15s' }}>Swipe &amp; Vibe</p>
          <p className="welcome-sub welcome-anim" style={{ animationDelay: '0.3s' }}>Swipe down to explore - the more you watch, the better it gets</p>
        </div>
        <button className="btn-primary welcome-anim" style={{ animationDelay: '0.35s' }} onClick={onStart}>
          Get Started
        </button>
      </div>

      <div className="home-indicator" />
    </div>
  );
}
