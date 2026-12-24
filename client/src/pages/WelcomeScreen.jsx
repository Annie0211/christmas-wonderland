import React, { useEffect, useRef } from 'react';
import { Sparkles, Volume2, VolumeX, Compass, KeyRound, User, Globe } from 'lucide-react';
import { useGameStore } from '../store/useGameStore';
import { useTranslation } from '../i18n/translations';
import '../styles/welcome.css';

export default function WelcomeScreen() {
  const canvasRef = useRef(null);
  const enterWorld = useGameStore((s) => s.enterWorld);
  const selectedCharacter = useGameStore((s) => s.selectedCharacter);
  const setSelectedCharacter = useGameStore((s) => s.setSelectedCharacter);
  const soundEnabled = useGameStore((s) => s.soundEnabled);
  const toggleSound = useGameStore((s) => s.toggleSound);
  const getExplorationPercent = useGameStore((s) => s.getExplorationPercent);
  const hasEnteredWorld = useGameStore((s) => s.hasEnteredWorld);
  const { t, language, toggleLanguage } = useTranslation();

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
          <span>{t('welcome.badge')}</span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <button
            type="button"
            className="sound-pill-btn"
            onClick={toggleLanguage}
            aria-label="Toggle Language"
          >
            <Globe size={15} />
            <span>{language === 'en' ? 'EN / VI' : 'VI / EN'}</span>
          </button>

          <button
            type="button"
            className={`sound-pill-btn ${soundEnabled ? 'active' : ''}`}
            onClick={toggleSound}
            aria-label={soundEnabled ? t('common.soundOff') : t('common.soundOn')}
          >
            {soundEnabled ? <Volume2 size={16} /> : <VolumeX size={16} />}
            <span>{soundEnabled ? t('common.soundOn') : t('common.soundOff')}</span>
          </button>
        </div>
      </header>

      {/* Center Hero */}
      <section className="welcome-hero">
        <div className="welcome-crest">
          <span className="welcome-crest-line" />
          <span>{t('welcome.crest')}</span>
          <span className="welcome-crest-line" />
        </div>

        <h1 className="welcome-title">{t('welcome.title')}</h1>
        <p className="welcome-subtitle">{t('welcome.subtitle')}</p>

        {/* Character Selection */}
        <div
          role="radiogroup"
          aria-label={t('welcome.chooseCharacter')}
          style={{
            display: 'flex',
            justifyContent: 'center',
            gap: 14,
            margin: '18px auto 20px',
            flexWrap: 'wrap',
          }}
        >
          {[
            { id: 'male', label: t('welcome.maleTitle'), sub: t('welcome.maleSub'), accent: '#72C4F0' },
            { id: 'female', label: t('welcome.femaleTitle'), sub: t('welcome.femaleSub'), accent: '#F4DCA4' },
          ].map((char) => {
            const active = selectedCharacter === char.id;
            return (
              <button
                key={char.id}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => setSelectedCharacter(char.id)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 10,
                  padding: '10px 18px',
                  borderRadius: 14,
                  cursor: 'pointer',
                  border: active
                    ? `1.5px solid ${char.accent}`
                    : '1px solid rgba(244, 220, 164, 0.28)',
                  background: active
                    ? 'rgba(30, 48, 92, 0.88)'
                    : 'rgba(16, 26, 52, 0.62)',
                  color: '#FFF6DE',
                  boxShadow: active ? `0 0 18px ${char.accent}44` : 'none',
                  transition: 'all 0.2s ease',
                  backdropFilter: 'blur(8px)',
                }}
              >
                <span
                  style={{
                    width: 34,
                    height: 34,
                    borderRadius: '50%',
                    display: 'grid',
                    placeItems: 'center',
                    background: active ? `${char.accent}28` : 'rgba(255,255,255,0.08)',
                    border: `1px solid ${active ? char.accent : 'rgba(255,255,255,0.2)'}`,
                  }}
                >
                  <User size={18} color={active ? char.accent : '#DCE8FF'} />
                </span>
                <span style={{ textAlign: 'left' }}>
                  <div style={{ fontWeight: 600, fontSize: '0.96rem', letterSpacing: '0.02em' }}>
                    {char.label}
                  </div>
                  <div style={{ fontSize: '0.76rem', color: 'rgba(243, 232, 210, 0.72)' }}>
                    {char.sub}
                  </div>
                </span>
              </button>
            );
          })}
        </div>

        <div className="welcome-cta-group">
          <button
            type="button"
            className="welcome-enter-btn"
            onClick={enterWorld}
          >
            <Sparkles size={19} />
            <span>{t('welcome.startBtn')}</span>
          </button>

          {hasEnteredWorld && (
            <div className="welcome-progress-pill">
              <Compass size={14} />
              <span>{t('welcome.savedJourney', { pct: explorationPercent })}</span>
            </div>
          )}
        </div>
      </section>

      {/* Subtle Footer Exploration Hints */}
      <footer className="welcome-footer-hints">
        <span className="welcome-hint-item">
          <Compass size={14} color="#D8BD83" />
          <span>{t('welcome.hintLandmarks')}</span>
        </span>
        <span className="welcome-hint-dot" />
        <span className="welcome-hint-item">
          <KeyRound size={14} color="#D8BD83" />
          <span>{t('welcome.hintRelics')}</span>
        </span>
        <span className="welcome-hint-dot" />
        <span className="welcome-hint-item">
          <span>{t('welcome.hintControls')}</span>
        </span>
      </footer>
    </main>
  );
}
