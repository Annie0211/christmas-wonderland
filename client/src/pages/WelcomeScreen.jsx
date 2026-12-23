import React, { useEffect, useRef } from 'react';
import { Sparkles, Volume2, VolumeX, Compass, KeyRound } from 'lucide-react';
import { useGameStore } from '../store/useGameStore';
import '../styles/welcome.css';

export default function WelcomeScreen() {
  const canvasRef = useRef(null);
  const enterWorld = useGameStore((s) => s.enterWorld);
  const soundEnabled = useGameStore((s) => s.soundEnabled);
  const toggleSound = useGameStore((s) => s.toggleSound);
  const getExplorationPercent = useGameStore((s) => s.getExplorationPercent);
  const hasEnteredWorld = useGameStore((s) => s.hasEnteredWorld);

  const explorationPercent = getExplorationPercent();

  // Animated Snowfall + Glowing Golden Fairy Particles Canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let animId;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    const snowCount = 135;
    const magicCount = 46;
    const starCount = 75;

    const stars = Array.from({ length: starCount }, () => ({
      x: Math.random() * window.innerWidth,
      y: Math.random() * window.innerHeight * 0.62,
      r: Math.random() * 1.5 + 0.4,
      phase: Math.random() * Math.PI * 2,
      speed: Math.random() * 0.02 + 0.008,
    }));

    const snowflakes = Array.from({ length: snowCount }, () => ({
      x: Math.random() * window.innerWidth,
      y: Math.random() * window.innerHeight,
      r: Math.random() * 2.4 + 0.8,
      vy: Math.random() * 0.85 + 0.35,
      vx: Math.random() * 0.5 - 0.25,
      sway: Math.random() * Math.PI * 2,
      alpha: Math.random() * 0.55 + 0.35,
    }));

    const magicParticles = Array.from({ length: magicCount }, () => ({
      x: Math.random() * window.innerWidth,
      y: window.innerHeight * (0.45 + Math.random() * 0.55),
      r: Math.random() * 2.8 + 1.2,
      vy: -(Math.random() * 0.48 + 0.18),
      vx: (Math.random() - 0.5) * 0.35,
      phase: Math.random() * Math.PI * 2,
      alpha: Math.random() * 0.6 + 0.25,
    }));

    const render = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      ctx.clearRect(0, 0, w, h);

      // Twinkling stars
      for (const s of stars) {
        s.phase += s.speed;
        const opacity = 0.25 + 0.7 * (0.5 + 0.5 * Math.sin(s.phase));
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(243, 232, 210, ${opacity})`;
        ctx.fill();
      }

      // Rising golden magical particles
      for (const p of magicParticles) {
        p.y += p.vy;
        p.x += p.vx + Math.sin(p.phase) * 0.2;
        p.phase += 0.025;
        if (p.y < -20) {
          p.y = h + 12;
          p.x = Math.random() * w;
        }
        const glow = p.alpha * (0.55 + 0.45 * Math.sin(p.phase));
        const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 3.8);
        grad.addColorStop(0, `rgba(244, 220, 164, ${glow})`);
        grad.addColorStop(0.5, `rgba(216, 189, 131, ${glow * 0.45})`);
        grad.addColorStop(1, 'rgba(216, 189, 131, 0)');
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r * 3.8, 0, Math.PI * 2);
        ctx.fillStyle = grad;
        ctx.fill();
      }

      // Soft snowfall
      for (const f of snowflakes) {
        f.sway += 0.015;
        f.y += f.vy;
        f.x += f.vx + Math.sin(f.sway) * 0.32;
        if (f.y > h + 8) {
          f.y = -8;
          f.x = Math.random() * w;
        }
        if (f.x > w + 10) f.x = -10;
        if (f.x < -10) f.x = w + 10;

        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(243, 232, 210, ${f.alpha})`;
        ctx.fill();
      }

      animId = window.requestAnimationFrame(render);
    };

    render();
    return () => {
      window.cancelAnimationFrame(animId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return (
    <main className="welcome-root" aria-label="Christmas Wonderland Welcome Screen">
      <div className="welcome-aurora" />
      <div className="welcome-moon" />

      {/* Storybook Village Silhouette Backdrop */}
      <div className="welcome-horizon" aria-hidden="true">
        <svg viewBox="0 0 1440 360" preserveAspectRatio="none">
          <defs>
            <linearGradient id="hillBack" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#1b2c52" />
              <stop offset="100%" stopColor="#0d1732" />
            </linearGradient>
            <linearGradient id="hillFront" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#122142" />
              <stop offset="100%" stopColor="#080f22" />
            </linearGradient>
            <radialGradient id="treeAura" cx="50%" cy="55%" r="50%">
              <stop offset="0%" stopColor="#f4dca4" stopOpacity="0.45" />
              <stop offset="100%" stopColor="#f4dca4" stopOpacity="0" />
            </radialGradient>
          </defs>

          {/* Distant snowy mountain ridge */}
          <path
            d="M0,220 Q180,140 360,200 T760,175 T1140,195 T1440,165 L1440,360 L0,360 Z"
            fill="url(#hillBack)"
            opacity="0.85"
          />

          {/* Warm glow behind central silhouette Christmas Tree */}
          <circle cx="720" cy="215" r="145" fill="url(#treeAura)" />

          {/* Pine silhouettes left */}
          <g fill="#0f1d39">
            <polygon points="95,245 125,160 155,245" />
            <polygon points="150,255 178,178 206,255" />
            <polygon points="355,250 382,175 409,250" />
            <polygon points="1030,250 1058,172 1086,250" />
            <polygon points="1240,248 1272,158 1304,248" />
            <polygon points="1310,258 1340,175 1370,258" />
          </g>

          {/* Left Cottage Silhouette with warm glowing windows */}
          <g transform="translate(215, 195)">
            <rect x="14" y="34" width="96" height="58" fill="#132245" />
            <polygon points="2,38 62,-4 122,38" fill="#1a2c54" />
            <path d="M2,38 L62,-4 L122,38" stroke="#f3e8d2" strokeWidth="4" fill="none" strokeLinecap="round" />
            <rect x="86" y="4" width="14" height="24" fill="#132245" />
            <rect className="window-twinkle" x="30" y="50" width="20" height="22" rx="3" fill="#f4dca4" />
            <rect className="window-twinkle-alt" x="72" y="50" width="20" height="22" rx="3" fill="#d8bd83" />
          </g>

          {/* Right Cottage Silhouette */}
          <g transform="translate(1095, 198)">
            <rect x="12" y="32" width="102" height="58" fill="#132245" />
            <polygon points="0,36 63,-6 126,36" fill="#1a2c54" />
            <path d="M0,36 L63,-6 L126,36" stroke="#f3e8d2" strokeWidth="4" fill="none" strokeLinecap="round" />
            <rect className="window-twinkle-alt" x="28" y="48" width="22" height="22" rx="3" fill="#f4dca4" />
            <rect className="window-twinkle" x="74" y="48" width="22" height="22" rx="3" fill="#f4dca4" />
          </g>

          {/* Central Giant Christmas Tree Silhouette */}
          <g transform="translate(720, 118)">
            <polygon points="0,0 -44,68 44,68" fill="#17323b" />
            <polygon points="0,34 -62,115 62,115" fill="#142b34" />
            <polygon points="0,78 -78,162 78,162" fill="#10242c" />
            {/* Star topper */}
            <circle cx="0" cy="-6" r="10" fill="#fff4cf" />
            {/* Fairy light dots */}
            <circle className="window-twinkle" cx="-16" cy="48" r="3" fill="#f4dca4" />
            <circle className="window-twinkle-alt" cx="18" cy="56" r="3" fill="#d8bd83" />
            <circle className="window-twinkle" cx="-32" cy="96" r="3.4" fill="#f4dca4" />
            <circle className="window-twinkle-alt" cx="6" cy="92" r="3" fill="#ffdf96" />
            <circle className="window-twinkle" cx="35" cy="102" r="3.2" fill="#f4dca4" />
            <circle className="window-twinkle-alt" cx="-46" cy="140" r="3.5" fill="#d8bd83" />
            <circle className="window-twinkle" cx="0" cy="136" r="3.5" fill="#f4dca4" />
            <circle className="window-twinkle-alt" cx="44" cy="144" r="3.5" fill="#f4dca4" />
          </g>

          {/* Foreground snowbanks */}
          <path
            d="M0,275 Q260,240 520,272 T1060,264 T1440,255 L1440,360 L0,360 Z"
            fill="url(#hillFront)"
          />
          <path
            d="M0,275 Q260,240 520,272 T1060,264 T1440,255"
            fill="none"
            stroke="rgba(243,232,210,0.38)"
            strokeWidth="2.5"
          />
        </svg>
      </div>

      <canvas ref={canvasRef} className="welcome-canvas" />

      {/* Top Navigation Bar */}
      <header className="welcome-topbar">
        <div className="welcome-edition-badge">
          <Sparkles size={14} />
          <span>Interactive 3D Storybook</span>
        </div>

        <button
          type="button"
          className={`sound-pill-btn ${soundEnabled ? 'active' : ''}`}
          onClick={toggleSound}
          aria-label={soundEnabled ? 'Mute winter ambience' : 'Enable winter ambience'}
        >
          {soundEnabled ? <Volume2 size={16} /> : <VolumeX size={16} />}
          <span>{soundEnabled ? 'Sound On' : 'Sound Off'}</span>
        </button>
      </header>

      {/* Center Hero */}
      <section className="welcome-hero">
        <div className="welcome-crest">
          <span className="welcome-crest-line" />
          <span>An Enchanted Winter Village</span>
          <span className="welcome-crest-line" />
        </div>

        <h1 className="welcome-title">Christmas Wonderland</h1>
        <p className="welcome-subtitle">Enter the Magic. Discover the Wonder.</p>

        <div className="welcome-cta-group">
          <button
            type="button"
            className="welcome-enter-btn"
            onClick={enterWorld}
          >
            <Sparkles size={19} />
            <span>Enter The World</span>
          </button>

          {hasEnteredWorld && (
            <div className="welcome-progress-pill">
              <Compass size={14} />
              <span>Saved Journey • {explorationPercent}% Explored</span>
            </div>
          )}
        </div>
      </section>

      {/* Subtle Footer Exploration Hints */}
      <footer className="welcome-footer-hints">
        <span className="welcome-hint-item">
          <Compass size={14} color="#D8BD83" />
          <span>Explore 3 Magical Landmarks</span>
        </span>
        <span className="welcome-hint-dot" />
        <span className="welcome-hint-item">
          <KeyRound size={14} color="#D8BD83" />
          <span>Find 3 Hidden Relics &amp; Unlock the Starlight Door</span>
        </span>
        <span className="welcome-hint-dot" />
        <span className="welcome-hint-item">
          <span>WASD to Walk • Mouse to Look • E to Interact</span>
        </span>
      </footer>
    </main>
  );
}
