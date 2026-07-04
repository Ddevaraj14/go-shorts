import { useState, useRef, useEffect, useCallback } from 'react';
import Logo from './Logo';
import StatusBar from './StatusBar';
import { REELS } from '../data/reels';
import swipeUpGif from '../assets/swipe up.gif';
import closeIcon from '../assets/close-icon.svg';
import aiIcon from '../assets/AI-icon.gif';

/* ── Icons ── */
function HeartIcon({ filled }) {
  return filled
    ? <svg viewBox="0 0 24 24" fill="#ff4081" width="22" height="22"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>
    : <svg viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" width="22" height="22"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 1 0-7.78 7.78L12 21.23l8.84-8.84a5.5 5.5 0 0 0 0-7.78z"/></svg>;
}
function PlayIcon()  { return <svg viewBox="0 0 24 24" fill="white" width="32" height="32"><polygon points="5 3 19 12 5 21"/></svg>; }
function PauseIcon() { return <svg viewBox="0 0 24 24" fill="white" width="32" height="32"><rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/></svg>; }
function ShortsIcon() { return <svg viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" width="22" height="22"><rect x="2" y="4" width="20" height="16" rx="2"/><polygon points="10 8 17 12 10 16" fill="white" stroke="none"/></svg>; }
function GridIcon()   { return <svg viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" width="24" height="24"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/></svg>; }
function EyeIcon()    { return <svg viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" width="12" height="12"><path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7S1 12 1 12z"/><circle cx="12" cy="12" r="3"/></svg>; }
function TvIcon()     { return <svg viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" width="22" height="17"><rect x="2" y="5" width="20" height="14" rx="2"/><line x1="8" y1="21" x2="16" y2="21"/></svg>; }

/* ── Circular progress ring ── */
function CircularProgress({ pct, size = 21, color = '#24dbb7' }) {
  const stroke = 2.5;
  const r = (size - stroke) / 2;
  const circ = 2 * Math.PI * r;
  const offset = circ * (1 - Math.min(pct, 100) / 100);
  return (
    <svg width={size} height={size} style={{ transform: 'rotate(-90deg)', flexShrink: 0 }}>
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="rgba(255,255,255,0.15)" strokeWidth={stroke} />
      <circle
        cx={size / 2} cy={size / 2} r={r} fill="none"
        stroke={color} strokeWidth={stroke}
        strokeDasharray={circ} strokeDashoffset={offset}
        strokeLinecap="round"
        style={{ transition: 'stroke-dashoffset 0.8s ease' }}
      />
    </svg>
  );
}

const V_THRESHOLD = 55;
const H_THRESHOLD = 40;
const DIR_LOCK_PX = 8;
const PERSONALISATION_REELS = 10; // reels 1-10 (indices 0-9)

/* ── Explainer label ── */
function getExplainerLabel(reelIndex, personalisationLevel, interests) {
  if (personalisationLevel === 2 && interests.length > 0) return `Because you liked ${interests[0]}`;
  if (personalisationLevel >= 1) return 'Based on your watching';
  if (reelIndex === 0) return 'Trending';
  return reelIndex % 2 === 0 ? 'Trending' : 'Popular now';
}

const REEL_TOASTS = [
  'Trending content — popular right now',
  'Popular now — watched by 890k viewers this week',
  'Popular now — trending this week',
  'Your feedback helps personalise your feed',
  "We're learning your preferences",
  "We're building your profile",
  'We are narrowing your preferences — almost there',
  "Almost there — your feed is taking shape",
  'Just a little more — fine-tuning your feed',
];

/* ── Per-reel panel config (combined binary card + toast) ── */
function getReelPanel(reelIndex, reel) {
  if (reelIndex >= PERSONALISATION_REELS) return null;
  // Reel 10: green confirmation only, no buttons
  if (reelIndex === 9) return { toast: <>Your feed is now personalized. <br/>It will keep getting better as you watch.</>, toastGreen: true, binary: false };
  // All other reels 1-9: always show buttons, only the toast text changes
  const q = reelIndex === 3 ? `Enjoying ${reel.category} content?`
          : reelIndex === 6 ? `Want more ${reel.channel}?`
          : 'Enjoying this content?';
  return { toast: REEL_TOASTS[reelIndex] || 'Your feedback helps personalise your feed', toastGreen: false, binary: true, binaryQ: q, yes: '👍 Interested', no: '👎 Not interested' };
}

export default function ShortsPlayer() {
  const [currentIndex, setCurrentIndex]       = useState(0);
  const [paused, setPaused]                   = useState(false);
  const [showPause, setShowPause]             = useState(false);
  const [likedReels, setLikedReels]           = useState({});
  const [progress, setProgress]               = useState(0);
  const [showGesture, setShowGesture]         = useState(true);
  const [clipIndexes, setClipIndexes]         = useState({});
  const [dragPct, setDragPct]                 = useState(0);
  const [clipDragX, setClipDragX]             = useState(0);
  const [transitioning, setTransitioning]     = useState(false);
  const [personalisationLevel, setPersonalisationLevel] = useState(0);
  const [personalisedUnlocked, setPersonalisedUnlocked] = useState(false);
  const [interests, setInterests]             = useState([]);
  const [cardExpanded, setCardExpanded]       = useState(false);
  const [showExplainer, setShowExplainer]     = useState(true);
  const [activeCat, setActiveCat]             = useState('foryou'); // 'foryou' | 'sports'

  const containerRef  = useRef(null);
  const videoRefs     = useRef({});
  const progressTimer = useRef(null);
  const expandTimer   = useRef(null);
  const watchStart    = useRef(0);
  const touchStart    = useRef(null);
  const swipeDir      = useRef(null);

  const reel     = REELS[currentIndex % REELS.length];
  const prevReel = REELS[((currentIndex - 1) % REELS.length + REELS.length) % REELS.length];
  const nextReel = REELS[(currentIndex + 1) % REELS.length];

  const panel              = getReelPanel(currentIndex, reel);
  const personalisedConfirmed = personalisedUnlocked;
  const showBinaryCard     = !personalisedUnlocked && currentIndex < PERSONALISATION_REELS; // indices 0-9
  const ringProgress       = Math.min((currentIndex / (PERSONALISATION_REELS - 1)) * 100, 100);
  const explainerLabel     = getExplainerLabel(currentIndex, personalisationLevel, interests);
  const clips              = reel.clips || null;

  const videoOf = (r) => videoRefs.current[r.id];

  const playReel = useCallback((r) => {
    const v = videoOf(r);
    if (!v) return;
    v.currentTime = 0;
    v.muted = true;
    v.play().catch(() => {});
  }, []);

  const stopReel = useCallback((r) => {
    const v = videoOf(r);
    if (v) { v.pause(); v.currentTime = 0; }
  }, []);

  const syncReelUiState = useCallback((nextIndex) => {
    clearTimeout(expandTimer.current);
    setCardExpanded(false);

    if (nextIndex >= PERSONALISATION_REELS) {
      setPersonalisedUnlocked(true);
      return;
    }

    if (nextIndex === 9) {
      setPersonalisationLevel(2);
      setCardExpanded(true);
    } else if (nextIndex === 3 || nextIndex === 6) {
      setCardExpanded(true);
    }
  }, []);

  /* ── Play/stop on index change ── */
  useEffect(() => {
    playReel(reel);
    stopReel(prevReel);
    stopReel(nextReel);
    watchStart.current = Date.now();
    clearInterval(progressTimer.current);
    setTimeout(() => setProgress(0), 0);
    progressTimer.current = setInterval(() => {
      setProgress(p => p >= 100 ? (clearInterval(progressTimer.current), 100) : p + 0.45);
    }, 150);
  }, [currentIndex, nextReel, playReel, prevReel, reel, stopReel]);

  /* ── Sync pause ── */
  useEffect(() => {
    const v = videoOf(reel);
    if (!v) return;
    if (paused) { v.pause(); clearInterval(progressTimer.current); }
    else { v.play().catch(() => {}); }
  }, [paused, reel]);

  useEffect(() => () => clearTimeout(expandTimer.current), []);

  /* ── Reel 1 explainer: show expanded toast-only for 5 s then collapse ── */
  useEffect(() => {
    setCardExpanded(true);
    const t = setTimeout(() => {
      setCardExpanded(false);
      setShowExplainer(false);
    }, 7000);
    return () => clearTimeout(t);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleBinaryFeedback = useCallback((interested) => {
    if (interested) {
      setInterests(prev => {
        if (prev.includes(reel.channel)) return prev;
        return [reel.channel, ...prev].slice(0, 3);
      });
    }
    if (currentIndex === 6) setPersonalisationLevel(1);
    setCardExpanded(false);
  }, [currentIndex, reel.channel]);

  /* ── Vertical navigation ── */
  const commitVertical = useCallback((dir) => {
    if (transitioning) return;
    const watchMs = Date.now() - watchStart.current;
    setInterests(prev => {
      if (watchMs >= 5000 && !prev.includes(reel.channel)) return [reel.channel, ...prev].slice(0, 3);
      return prev;
    });
    setShowGesture(false);
    setTransitioning(true);
    setDragPct(dir === 'next' ? -100 : 100);
    setTimeout(() => {
      const nextIndex = dir === 'next' ? (currentIndex + 1) % REELS.length : Math.max(0, currentIndex - 1);
      setCurrentIndex(nextIndex);
      syncReelUiState(nextIndex);
      setDragPct(0);
      setTransitioning(false);
      setPaused(false);
    }, 330);
  }, [currentIndex, reel.channel, syncReelUiState, transitioning]);

  /* ── Horizontal clip navigation ── */
  const commitHorizontal = useCallback((dir) => {
    if (!clips) return;
    setClipIndexes(prev => {
      const cur = prev[reel.id] || 0;
      const next = dir === 'next' ? Math.min(cur + 1, clips.length - 1) : Math.max(cur - 1, 0);
      return { ...prev, [reel.id]: next };
    });
    setClipDragX(0);
  }, [clips, reel.id]);

  /* ── Touch handlers ── */
  const onTouchStart = useCallback((e) => {
    if (transitioning) return;
    touchStart.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
    swipeDir.current = null;
  }, [transitioning]);

  const onTouchMove = useCallback((e) => {
    if (!touchStart.current || transitioning) return;
    const dx = e.touches[0].clientX - touchStart.current.x;
    const dy = e.touches[0].clientY - touchStart.current.y;
    const h  = containerRef.current?.offsetHeight || 800;
    if (!swipeDir.current && (Math.abs(dx) > DIR_LOCK_PX || Math.abs(dy) > DIR_LOCK_PX)) {
      swipeDir.current = Math.abs(dx) > Math.abs(dy) ? 'h' : 'v';
    }
    if (!swipeDir.current) return;
    if (swipeDir.current === 'v') setDragPct((dy / h) * 100 * 0.5);
    else if (swipeDir.current === 'h' && clips) setClipDragX(dx * 0.7);
  }, [transitioning, clips]);

  const onTouchEnd = useCallback((e) => {
    if (!touchStart.current) return;
    const dx = e.changedTouches[0].clientX - touchStart.current.x;
    const dy = e.changedTouches[0].clientY - touchStart.current.y;
    const dir = swipeDir.current;
    if (dir === 'v') {
      if (Math.abs(dy) > V_THRESHOLD) commitVertical(dy < 0 ? 'next' : 'prev');
      else setDragPct(0);
    } else if (dir === 'h' && clips) {
      if (Math.abs(dx) > H_THRESHOLD) commitHorizontal(dx < 0 ? 'next' : 'prev');
      else setClipDragX(0);
    }
    touchStart.current = null;
    swipeDir.current   = null;
  }, [commitVertical, commitHorizontal, clips]);

  const handleVideoTap = useCallback(() => {
    setPaused(p => !p);
    setShowPause(true);
    setTimeout(() => setShowPause(false), 900);
  }, []);

  const handleLike = () => {
    setLikedReels(p => ({ ...p, [reel.id]: !p[reel.id] }));
    setInterests(prev => {
      if (prev.includes(reel.channel)) return prev;
      return [reel.channel, ...prev].slice(0, 3);
    });
  };

  /* ── Keyboard nav ── */
  useEffect(() => {
    const h = e => {
      if (e.key === 'ArrowDown' || e.key === 's') commitVertical('next');
      if (e.key === 'ArrowUp'   || e.key === 'w') commitVertical('prev');
      if (e.key === 'ArrowRight' && clips) commitHorizontal('next');
      if (e.key === 'ArrowLeft'  && clips) commitHorizontal('prev');
      if (e.key === ' ') { e.preventDefault(); handleVideoTap(); }
    };
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  }, [commitVertical, commitHorizontal, clips, handleVideoTap]);

  /* ── Render binary card ── */
  const renderBinaryCard = () => {
    if (!showBinaryCard) return null;
    const isGreen = panel?.toastGreen;
    const spinColor = isGreen ? '#6ee7b7' : '#24dbb7';
    const toastOnly = !panel?.binary; // reel 10: green confirmation, no buttons

    // Reel 1: show explainer toast-only for the first 5 s
    if (currentIndex === 0 && showExplainer) {
      return (
        <div
          className={`binary-wrap${cardExpanded ? ' expanded toast-only' : ' collapsed'}`}
          onClick={!cardExpanded ? () => setCardExpanded(true) : undefined}
        >
          <div className="binary-collapsed-view">
            <div className="progress-ring-wrap">
              <CircularProgress pct={ringProgress} size={34} color="#24dbb7" />
              <img src={aiIcon} alt="" className="progress-ring-gif" />
            </div>
          </div>
          <div className="binary-expanded-view">
            <button
              className="binary-close"
              onClick={e => { e.stopPropagation(); setCardExpanded(false); setShowExplainer(false); }}
            >
              <img src={closeIcon} alt="close" style={{ width: 22, height: 22 }} />
            </button>
            <div className="binary-info-row">
              <div className="progress-ring-wrap">
                <CircularProgress pct={ringProgress} size={34} color="#24dbb7" />
                <img src={aiIcon} alt="" className="progress-ring-gif" />
              </div>
              <span className='binary-bold'>We're learning what you enjoy.<br/>Every swipe helps improve your feed.</span>
            </div>
          </div>
        </div>
      );
    }

    return (
      <div
        className={`binary-wrap${cardExpanded ? ' expanded' : ' collapsed'}${toastOnly ? ' toast-only' : ''}`}
        onClick={!cardExpanded ? () => setCardExpanded(true) : undefined}
      >
        {/* Collapsed view: progress ring with AI gif inside */}
        <div className="binary-collapsed-view">
          <div className="progress-ring-wrap">
            <CircularProgress pct={ringProgress} size={34} color={spinColor} />
            <img src={aiIcon} alt="" className="progress-ring-gif" />
          </div>
        </div>

        {/* Expanded view: full card */}
        <div className="binary-expanded-view">
          {/* Close button (all expanded views including toast-only) */}
          <button
            className="binary-close"
            onClick={e => { e.stopPropagation(); setCardExpanded(false); }}
          >
            <img src={closeIcon} alt="close" style={{ width: 22, height: 22 }} />
          </button>

          {/* Question + buttons (all reels 1-9 except reel 10) */}
          {panel?.binary && (
            <>
              <p className="binary-q">{panel.binaryQ}</p>
              <div className="binary-btns">
                <button className="fb-interested" onClick={() => handleBinaryFeedback(true)}>
                  {panel.yes}
                </button>
                <button className="fb-not-interested" onClick={() => handleBinaryFeedback(false)}>
                  {panel.no}
                </button>
              </div>
            </>
          )}

          {/* Info row: ring + toast — same size ring as collapsed */}
          <div className={`binary-info-row${isGreen ? ' green' : ''}`}>
            <div className="progress-ring-wrap">
              <CircularProgress pct={ringProgress} size={34} color={spinColor} />
              <img src={aiIcon} alt="" className="progress-ring-gif" />
            </div>
            <span>{panel?.toast || 'Learning your preferences…'}</span>
          </div>
        </div>
      </div>
    );
  };

  /* ── Render reel slot ── */
  const renderSlot = (reelData, slotOffset) => {
    const isActive   = slotOffset === 0;
    const slotClips  = reelData.clips || null;
    const slotClipIdx = clipIndexes[reelData.id] || 0;

    const translatePct = slotOffset * 100 + dragPct;
    const slotStyle = {
      position: 'absolute', inset: 0,
      transform: `translateY(${translatePct}%)`,
      transition: transitioning ? 'transform 0.33s cubic-bezier(0.4,0,0.2,1)' : 'none',
      willChange: 'transform',
    };

    const clipTrackStyle = {
      transform: isActive && slotClips
        ? `translateX(calc(${-slotClipIdx * 100}% + ${clipDragX}px))`
        : `translateX(${-slotClipIdx * 100}%)`,
      transition: clipDragX === 0 ? 'transform 0.28s ease' : 'none',
    };

    return (
      <div key={reelData.id + '-' + slotOffset} className="reel-slot" style={slotStyle}>
        <div className="reel-slot-bg brand-bg" />

        <div className="clip-carousel-wrap">
          <div className="clip-carousel-track" style={clipTrackStyle}>
            {slotClips ? slotClips.map((label, ci) => (
              <div key={ci} className="clip-slide">
                <video
                  ref={el => { if (el && ci === 0) videoRefs.current[reelData.id] = el; }}
                  src={reelData.videoUrl}
                  loop playsInline muted preload="auto" poster={reelData.thumbnail}
                  style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                />
                {ci !== slotClipIdx && (
                  <div style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.25)', display: 'flex', alignItems: 'flex-start', padding: '60px 16px 0' }}>
                    <span style={{ background: 'rgba(0,0,0,0.5)', borderRadius: 100, padding: '4px 12px', fontSize: 12, color: '#fff', fontWeight: 600 }}>{label}</span>
                  </div>
                )}
              </div>
            )) : (
              <div className="clip-slide">
                <video
                  ref={el => { if (el) videoRefs.current[reelData.id] = el; }}
                  src={reelData.videoUrl}
                  loop playsInline muted preload="auto" poster={reelData.thumbnail}
                  style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                />
              </div>
            )}
          </div>
        </div>

        {isActive && <div className="video-tap-area" onClick={handleVideoTap} />}
        <div className="reel-gradient" />

        {isActive && showPause && (
          <div className="pause-pop-overlay">
            <div className="pause-circle">{paused ? <PlayIcon /> : <PauseIcon />}</div>
          </div>
        )}

        {isActive && slotClips && slotClips.length > 1 && (
          <div className="clip-dots-row">
            {slotClips.map((_, i) => (
              <div key={i} className={`clip-dot${i === slotClipIdx ? ' active' : ''}`} />
            ))}
          </div>
        )}

        {/* Binary card: absolutely positioned above content area, grows upward */}
        {isActive && showBinaryCard && (
          <div className="binary-card-anchor">
            {renderBinaryCard()}
          </div>
        )}

        {/* Content info: fixed at bottom, independent of binary card */}
        {isActive && (
          <div className="reel-bottom-col">
            <div className="content-row">
              <div className="content-left">
                <div className="content-views"><EyeIcon /><span>{reelData.views}</span></div>
                <p className="content-title">{reelData.title}</p>
                <div className="channel-row">
                  <div className="channel-avatar" />
                  <div className="channel-meta">
                    <span className="channel-name">{reelData.channel}</span>
                    {reelData.isSeries && (
                      <span className="channel-ep">{reelData.episode}</span>
                    )}
                  </div>
                </div>
                {personalisedConfirmed && reelData.isSeries && (
                  <button className="full-ep-btn">Full Episode</button>
                )}
              </div>
              {personalisedConfirmed && (
                <div className="content-right">
                  <button className="ctrl-btn" onClick={handleLike}>
                    <div className="ctrl-icon"><HeartIcon filled={!!likedReels[reelData.id]} /></div>
                    <span className="ctrl-label">{reelData.likes + (likedReels[reelData.id] ? 1 : 0)}</span>
                  </button>
                  <button className="ctrl-btn">
                    <div className="ctrl-icon"><TvIcon /></div>
                    <span className="ctrl-label">Play on TV</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    );
  };

  return (
    <div
      ref={containerRef}
      className="shorts-container"
      onTouchStart={onTouchStart}
      onTouchMove={onTouchMove}
      onTouchEnd={onTouchEnd}
    >
      {renderSlot(prevReel, -1)}
      {renderSlot(reel, 0)}
      {renderSlot(nextReel, +1)}

      {/* ── Fixed overlays ── */}
      <StatusBar />
      <div className="player-logo-fixed"><Logo /></div>

      {/* Top bar */}
      <div className="player-top-bar">
        {personalisedConfirmed ? (
          /* Screen 11+: Category tabs */
          <div className="category-tabs">
            <button
              className={`cat-tab${activeCat === 'foryou' ? ' active' : ''}`}
              onClick={() => setActiveCat('foryou')}
            >For You</button>
            <button
              className={`cat-tab${activeCat === 'sports' ? ' active' : ''}`}
              onClick={() => setActiveCat('sports')}
            >Sports</button>
          </div>
        ) : (
          /* Screen 1-10: reel count + explainer pill */
          <div className="player-top-left">
            <span className="reel-count-badge">{currentIndex + 1}</span>
            <span className="explainer-pill">{explainerLabel}</span>
          </div>
        )}
        {/* Mute button removed per spec */}
        <div />
      </div>

      {/* Gesture coach — reel 1 only */}
      {showGesture && currentIndex === 0 && (
        <div className="gesture-hint" style={{ pointerEvents: 'none' }}>
          <img src={swipeUpGif} alt="" className="gesture-hand" />
          <div className="swipe-toast">Swipe up for the next short</div>
        </div>
      )}

      {/* Progress bar */}
      <div className="progress-bar">
        <div className="progress-fill" style={{ width: `${progress}%` }} />
        <div className="progress-track" />
      </div>

      {/* Bottom nav */}
      <div className="bottom-nav">
        <button className="nav-btn active"><ShortsIcon /></button>
        <button className="nav-btn" style={{ opacity: personalisedConfirmed ? 1 : 0.4 }}><GridIcon /></button>
        <button className="nav-btn">
          <div style={{ width: 28, height: 28, borderRadius: '50%', background: '#feb925', overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <svg viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" width="18" height="18">
              <circle cx="12" cy="8" r="4" /><path d="M4 20c0-4 3.6-7 8-7s8 3 8 7" />
            </svg>
          </div>
        </button>
      </div>

      <div className="home-indicator" />
    </div>
  );
}
