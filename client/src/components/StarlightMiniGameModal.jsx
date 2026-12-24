import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Sparkles, X, Trophy, RotateCcw, Mail, Check } from 'lucide-react';
import { useGameStore } from '../store/useGameStore';
import { useTranslation } from '../i18n/translations';
import { soundEngine } from '../utils/soundEngine';

const COLS = 3;
const ROWS = 3;
const CELL_W = 90;
const CELL_H = 110;
const BOARD_W = COLS * CELL_W; // 270
const BOARD_H = ROWS * CELL_H; // 330
const TAB_SIZE = 16;
const PAD = 22; // Extra SVG padding around each cell for jigsaw tabs
const SNAP_DISTANCE = 40;

// Deterministic tab signs (+1 out, -1 in, 0 flat) for shared jigsaw edges
const H_TABS = [
  [1, -1, 1], // between row 0 and 1
  [-1, 1, -1], // between row 1 and 2
];
const V_TABS = [
  [1, -1], // row 0: col 0-1, col 1-2
  [-1, 1], // row 1
  [1, -1], // row 2
];

function buildPuzzlePiecePath(row, col) {
  const x0 = 0;
  const y0 = 0;
  const x1 = CELL_W;
  const y1 = CELL_H;

  const topTab = row === 0 ? 0 : -H_TABS[row - 1][col];
  const rightTab = col === COLS - 1 ? 0 : V_TABS[row][col];
  const bottomTab = row === ROWS - 1 ? 0 : H_TABS[row][col];
  const leftTab = col === 0 ? 0 : -V_TABS[row][col - 1];

  const t = TAB_SIZE;
  let d = `M ${x0} ${y0}`;

  // Top edge (left -> right)
  if (topTab === 0) {
    d += ` L ${x1} ${y0}`;
  } else {
    const mid = CELL_W / 2;
    const s = topTab;
    d += ` L ${mid - 14} ${y0}`;
    d += ` C ${mid - 18} ${y0 - s * t * 0.9}, ${mid - 10} ${y0 - s * t}, ${mid} ${y0 - s * t}`;
    d += ` C ${mid + 10} ${y0 - s * t}, ${mid + 18} ${y0 - s * t * 0.9}, ${mid + 14} ${y0}`;
    d += ` L ${x1} ${y0}`;
  }

  // Right edge (top -> bottom)
  if (rightTab === 0) {
    d += ` L ${x1} ${y1}`;
  } else {
    const mid = CELL_H / 2;
    const s = rightTab;
    d += ` L ${x1} ${mid - 14}`;
    d += ` C ${x1 + s * t * 0.9} ${mid - 18}, ${x1 + s * t} ${mid - 10}, ${x1 + s * t} ${mid}`;
    d += ` C ${x1 + s * t} ${mid + 10}, ${x1 + s * t * 0.9} ${mid + 18}, ${x1} ${mid + 14}`;
    d += ` L ${x1} ${y1}`;
  }

  // Bottom edge (right -> left)
  if (bottomTab === 0) {
    d += ` L ${x0} ${y1}`;
  } else {
    const mid = CELL_W / 2;
    const s = bottomTab;
    d += ` L ${mid + 14} ${y1}`;
    d += ` C ${mid + 18} ${y1 + s * t * 0.9}, ${mid + 10} ${y1 + s * t}, ${mid} ${y1 + s * t}`;
    d += ` C ${mid - 10} ${y1 + s * t}, ${mid - 18} ${y1 + s * t * 0.9}, ${mid - 14} ${y1}`;
    d += ` L ${x0} ${y1}`;
  }

  // Left edge (bottom -> top)
  if (leftTab === 0) {
    d += ` L ${x0} ${y0}`;
  } else {
    const mid = CELL_H / 2;
    const s = leftTab;
    d += ` L ${x0} ${mid + 14}`;
    d += ` C ${x0 - s * t * 0.9} ${mid + 18}, ${x0 - s * t} ${mid + 10}, ${x0 - s * t} ${mid}`;
    d += ` C ${x0 - s * t} ${mid - 10}, ${x0 - s * t * 0.9} ${mid - 18}, ${x0} ${mid - 14}`;
    d += ` L ${x0} ${y0}`;
  }

  return `${d} Z`;
}

/**
 * Full illustrated Christmas Tree SVG scene inside 270x330 coordinates,
 * shared across the background hint and all 9 jigsaw puzzle pieces.
 */
function ChristmasTreeArtwork({ lit = false }) {
  return (
    <g>
      <defs>
        <linearGradient id="pzNightBg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#0C173A" />
          <stop offset="65%" stopColor="#1A2C5C" />
          <stop offset="100%" stopColor="#263B70" />
        </linearGradient>
        <linearGradient id="pzPineDark" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#2B7452" />
          <stop offset="100%" stopColor="#143D2C" />
        </linearGradient>
        <linearGradient id="pzPineLight" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#358B64" />
          <stop offset="100%" stopColor="#1A4F39" />
        </linearGradient>
        <radialGradient id="pzTreeGlow" cx="50%" cy="46%" r="52%">
          <stop offset="0%" stopColor={lit ? 'rgba(255, 224, 130, 0.45)' : 'rgba(255, 224, 140, 0.2)'} />
          <stop offset="100%" stopColor="rgba(12, 23, 58, 0)" />
        </radialGradient>
      </defs>

      {/* Deep enchanted night sky backdrop */}
      <rect x="0" y="0" width={BOARD_W} height={BOARD_H} fill="url(#pzNightBg)" />
      <circle cx="135" cy="155" r="130" fill="url(#pzTreeGlow)" />

      {/* Distant sky stars */}
      {[
        [24, 28], [52, 54], [218, 30], [244, 62], [38, 102], [234, 114], [76, 22], [194, 26],
      ].map(([sx, sy], i) => (
        <circle key={i} cx={sx} cy={sy} r={i % 2 === 0 ? 1.8 : 1.2} fill="#FFF2C6" opacity="0.82" />
      ))}

      {/* Snowy hills ground */}
      <ellipse cx="135" cy="316" rx="145" ry="28" fill="#DCE9FA" />
      <ellipse cx="135" cy="312" rx="115" ry="16" fill="#FFFFFF" opacity="0.72" />

      {/* Tree Trunk */}
      <rect x="119" y="258" width="32" height="46" rx="4" fill="#633D26" />

      {/* Layered Evergreen Tree Boughs */}
      <polygon points="135,146 28,268 242,268" fill="url(#pzPineDark)" stroke="#40966E" strokeWidth="1.5" />
      <polygon points="135,98 46,210 224,210" fill="url(#pzPineLight)" stroke="#48A67A" strokeWidth="1.5" />
      <polygon points="135,52 68,148 202,148" fill="url(#pzPineDark)" stroke="#52B888" strokeWidth="1.5" />
      <polygon points="135,28 96,94 174,94" fill="url(#pzPineLight)" stroke="#5ECA98" strokeWidth="1.5" />

      {/* Snow Frost on Branch Edges */}
      <path d="M98,94 Q135,101 172,94" fill="none" stroke="#EAF4FF" strokeWidth="3.2" strokeLinecap="round" opacity="0.85" />
      <path d="M70,148 Q135,157 200,148" fill="none" stroke="#EAF4FF" strokeWidth="3.6" strokeLinecap="round" opacity="0.85" />
      <path d="M48,210 Q135,222 222,210" fill="none" stroke="#EAF4FF" strokeWidth="4" strokeLinecap="round" opacity="0.85" />
      <path d="M30,268 Q135,280 240,268" fill="none" stroke="#EAF4FF" strokeWidth="4.2" strokeLinecap="round" opacity="0.88" />

      {/* Golden Garland Ribbons */}
      <path d="M104,116 Q135,138 168,114" fill="none" stroke="#FFD670" strokeWidth="2.4" opacity="0.9" />
      <path d="M78,176 Q135,204 194,174" fill="none" stroke="#FFD670" strokeWidth="2.6" opacity="0.9" />
      <path d="M52,238 Q135,270 218,236" fill="none" stroke="#FFD670" strokeWidth="2.8" opacity="0.9" />

      {/* Star Topper */}
      <g transform="translate(135, 27)">
        <circle r="18" fill={lit ? 'rgba(255, 224, 120, 0.55)' : 'rgba(255, 224, 120, 0.25)'} />
        <polygon
          points="0,-17 4.8,-5.8 17,-4.2 7.8,4.2 10.2,16.5 0,10 -10.2,16.5 -7.8,4.2 -17,-4.2 -4.8,-5.8"
          fill="#FFE07D"
          stroke="#FFF9DC"
          strokeWidth="1.4"
        />
      </g>

      {/* Colorful Ornaments */}
      {[
        [120, 82, '#E8536D', 6.5],
        [152, 86, '#6AC8FF', 6.2],
        [106, 134, '#FFE07D', 7.2],
        [139, 128, '#E8536D', 7.5],
        [168, 136, '#6DF0B5', 6.8],
        [84, 192, '#6AC8FF', 7.8],
        [122, 186, '#FFE07D', 7.2],
        [156, 194, '#E8536D', 8],
        [190, 188, '#C89EFF', 7.2],
        [62, 248, '#E8536D', 8.2],
        [102, 254, '#6DF0B5', 7.6],
        [144, 246, '#6AC8FF', 8.2],
        [182, 256, '#FFE07D', 7.8],
        [214, 250, '#E8536D', 7.4],
      ].map(([ox, oy, col, r], idx) => (
        <g key={idx}>
          <circle cx={ox} cy={oy} r={r} fill={col} stroke="#FFF5DE" strokeWidth="1" />
          <circle cx={ox - r * 0.3} cy={oy - r * 0.3} r={r * 0.25} fill="rgba(255,255,255,0.55)" />
        </g>
      ))}

      {/* Fairy Lights */}
      {[
        [114, 122, '#FFE98A'], [135, 130, '#FF8AA1'], [158, 122, '#86EAFF'],
        [88, 182, '#86EAFF'], [115, 194, '#FFE98A'], [146, 195, '#FF8AA1'], [178, 184, '#9EFFAE'],
        [66, 244, '#FFE98A'], [96, 256, '#FF8AA1'], [135, 260, '#86EAFF'], [174, 256, '#FFE98A'], [205, 244, '#9EFFAE'],
      ].map(([lx, ly, col], idx) => (
        <circle
          key={idx}
          cx={lx}
          cy={ly}
          r={lit ? 4.2 : 3.2}
          fill={col}
          className={lit ? 'tree-fairy-bulb' : ''}
          style={lit ? { animationDelay: `${(idx * 0.14) % 1.4}s` } : undefined}
        />
      ))}

      {/* Presents beneath the Tree */}
      <g transform="translate(76, 286)">
        <rect x="-18" y="-12" width="36" height="26" rx="3" fill="#C9445E" stroke="#FFD67E" strokeWidth="1.2" />
        <rect x="-3" y="-12" width="6" height="26" fill="#FFD67E" />
        <rect x="-18" y="-2" width="36" height="5" fill="#FFD67E" />
      </g>
      <g transform="translate(194, 288)">
        <rect x="-17" y="-11" width="34" height="24" rx="3" fill="#3D72B8" stroke="#FFE9A3" strokeWidth="1.2" />
        <rect x="-3" y="-11" width="6" height="24" fill="#FFE9A3" />
        <rect x="-17" y="-2" width="34" height="5" fill="#FFE9A3" />
      </g>
    </g>
  );
}

function createInitialPieces() {
  // Scattered slots in the right/outer tray area with randomized positions & rotations
  const scatterPositions = [
    { x: 325, y: 18 },
    { x: 435, y: 14 },
    { x: 545, y: 22 },
    { x: 332, y: 128 },
    { x: 444, y: 122 },
    { x: 552, y: 130 },
    { x: 328, y: 238 },
    { x: 440, y: 234 },
    { x: 548, y: 242 },
  ];

  // Shuffle scatter assignment & rotations deterministically-randomly per game
  const shuffledIdx = scatterPositions.map((_, i) => i);
  for (let i = shuffledIdx.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffledIdx[i], shuffledIdx[j]] = [shuffledIdx[j], shuffledIdx[i]];
  }

  const pieces = [];
  for (let row = 0; row < ROWS; row++) {
    for (let col = 0; col < COLS; col++) {
      const idx = row * COLS + col;
      const spot = scatterPositions[shuffledIdx[idx]];
      const jitterX = (Math.random() - 0.5) * 18;
      const jitterY = (Math.random() - 0.5) * 16;
      const sign = Math.random() > 0.5 ? 1 : -1;
      const rot = sign * (12 + Math.random() * 24); // -36..+36 deg
      pieces.push({
        id: `piece_${row}_${col}`,
        row,
        col,
        targetX: 20 + col * CELL_W,
        targetY: 20 + row * CELL_H,
        x: spot.x + jitterX,
        y: spot.y + jitterY,
        rot,
        initialRot: rot,
        locked: false,
      });
    }
  }
  return pieces;
}

const BOARD_ORIGIN_X = 20;
const BOARD_ORIGIN_Y = 20;
const STAGE_LOGICAL_W = 665;
const STAGE_LOGICAL_H = 372;

export default function StarlightMiniGameModal() {
  const show = useGameStore((s) => s.showMiniGameModal);
  const close = useGameStore((s) => s.closeMiniGame);
  const markPuzzleCompleted = useGameStore((s) => s.markPuzzleCompleted);
  const completeMiniGame = useGameStore((s) => s.completeMiniGame);
  const miniGameCompleted = useGameStore((s) => s.miniGameCompleted);
  const { t } = useTranslation();

  const [pieces, setPieces] = useState(() => createInitialPieces());
  const [draggingId, setDraggingId] = useState(null);
  const [hoveredCell, setHoveredCell] = useState(null);
  const [wrongPieceId, setWrongPieceId] = useState(null);
  const [sparkles, setSparkles] = useState([]);
  const [feedbackKey, setFeedbackKey] = useState({ key: 'puzzle.hintInitial', params: {} });
  const [isComplete, setIsComplete] = useState(false);

  const playfieldRef = useRef(null);
  const dragStateRef = useRef(null);
  const piecesRef = useRef(pieces);
  piecesRef.current = pieces;
  const sparkleIdRef = useRef(1);

  const pieceMeta = useMemo(() => {
    const map = {};
    for (let row = 0; row < ROWS; row++) {
      for (let col = 0; col < COLS; col++) {
        map[`piece_${row}_${col}`] = {
          path: buildPuzzlePiecePath(row, col),
        };
      }
    }
    return map;
  }, []);

  const snowFlakes = useMemo(
    () =>
      Array.from({ length: 26 }, (_, i) => ({
        id: i,
        left: `${(i * 37) % 100}%`,
        delay: `${((i * 0.41) % 4).toFixed(2)}s`,
        duration: `${(3.0 + (i % 4) * 0.65).toFixed(2)}s`,
        size: 3 + (i % 3) * 2,
      })),
    []
  );

  const celebrationStars = useMemo(
    () =>
      Array.from({ length: 18 }, (_, i) => ({
        id: i,
        left: `${6 + ((i * 19) % 88)}%`,
        top: `${6 + ((i * 23) % 82)}%`,
        delay: `${((i * 0.25) % 2).toFixed(2)}s`,
      })),
    []
  );

  const resetPuzzle = useCallback(() => {
    setPieces(createInitialPieces());
    setDraggingId(null);
    setHoveredCell(null);
    setWrongPieceId(null);
    setSparkles([]);
    setIsComplete(false);
    setFeedbackKey({ key: 'puzzle.hintInitial', params: {} });
  }, []);

  useEffect(() => {
    if (show) {
      resetPuzzle();
    }
  }, [show, resetPuzzle]);

  const triggerSparkleBurst = useCallback((cx, cy) => {
    const id = sparkleIdRef.current++;
    setSparkles((prev) => [...prev.slice(-5), { id, x: cx, y: cy }]);
    window.setTimeout(() => {
      setSparkles((prev) => prev.filter((sp) => sp.id !== id));
    }, 850);
  }, []);

  const getLogicalScale = () => {
    if (!playfieldRef.current) return { scaleX: 1, scaleY: 1, rect: { left: 0, top: 0 } };
    const rect = playfieldRef.current.getBoundingClientRect();
    return {
      scaleX: STAGE_LOGICAL_W / Math.max(1, rect.width),
      scaleY: STAGE_LOGICAL_H / Math.max(1, rect.height),
      rect,
    };
  };

  const handlePiecePointerDown = (e, piece) => {
    if (piece.locked || isComplete) return;
    e.preventDefault();
    e.stopPropagation();

    const { scaleX, scaleY, rect } = getLogicalScale();
    const pointerX = (e.clientX - rect.left) * scaleX;
    const pointerY = (e.clientY - rect.top) * scaleY;

    dragStateRef.current = {
      id: piece.id,
      prevX: piece.x,
      prevY: piece.y,
      prevRot: piece.rot,
      offsetX: pointerX - piece.x,
      offsetY: pointerY - piece.y,
    };

    setDraggingId(piece.id);
    soundEngine.playUIClick();
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Ignore if pointer capture is unavailable
    }
  };

  const handlePlayfieldPointerMove = (e) => {
    const drag = dragStateRef.current;
    if (!drag) return;
    const { scaleX, scaleY, rect } = getLogicalScale();
    const pointerX = (e.clientX - rect.left) * scaleX;
    const pointerY = (e.clientY - rect.top) * scaleY;

    const nextX = Math.max(-10, Math.min(STAGE_LOGICAL_W - CELL_W + 10, pointerX - drag.offsetX));
    const nextY = Math.max(-10, Math.min(STAGE_LOGICAL_H - CELL_H + 10, pointerY - drag.offsetY));

    setPieces((prev) =>
      prev.map((p) => (p.id === drag.id ? { ...p, x: nextX, y: nextY, rot: 0 } : p))
    );

    // Highlight nearest cell inside the rectangular board
    const cx = nextX + CELL_W / 2;
    const cy = nextY + CELL_H / 2;
    if (
      cx >= BOARD_ORIGIN_X - 16 &&
      cx <= BOARD_ORIGIN_X + BOARD_W + 16 &&
      cy >= BOARD_ORIGIN_Y - 16 &&
      cy <= BOARD_ORIGIN_Y + BOARD_H + 16
    ) {
      const col = Math.max(0, Math.min(COLS - 1, Math.floor((cx - BOARD_ORIGIN_X) / CELL_W)));
      const row = Math.max(0, Math.min(ROWS - 1, Math.floor((cy - BOARD_ORIGIN_Y) / CELL_H)));
      setHoveredCell(`${row}_${col}`);
    } else {
      setHoveredCell(null);
    }
  };

  const finishDrag = () => {
    const drag = dragStateRef.current;
    if (!drag) return;
    dragStateRef.current = null;
    setDraggingId(null);
    setHoveredCell(null);

    const currentPieces = piecesRef.current;
    const active = currentPieces.find((p) => p.id === drag.id);
    if (!active || active.locked) return;

    const distToCorrect = Math.hypot(active.x - active.targetX, active.y - active.targetY);
    const insideBoard =
      active.x + CELL_W / 2 >= BOARD_ORIGIN_X - 18 &&
      active.x + CELL_W / 2 <= BOARD_ORIGIN_X + BOARD_W + 18 &&
      active.y + CELL_H / 2 >= BOARD_ORIGIN_Y - 18 &&
      active.y + CELL_H / 2 <= BOARD_ORIGIN_Y + BOARD_H + 18;

    if (distToCorrect <= SNAP_DISTANCE) {
      soundEngine.playPieceSnap();
      triggerSparkleBurst(active.targetX + CELL_W / 2, active.targetY + CELL_H / 2);

      const nextPieces = currentPieces.map((p) =>
        p.id === active.id
          ? { ...p, x: active.targetX, y: active.targetY, rot: 0, locked: true }
          : p
      );
      setPieces(nextPieces);

      const lockedTotal = nextPieces.filter((p) => p.locked).length;
      if (lockedTotal >= COLS * ROWS) {
        setIsComplete(true);
        setFeedbackKey({ key: 'puzzle.hintComplete', params: {} });
        markPuzzleCompleted();
      } else {
        setFeedbackKey({
          key: 'puzzle.hintRemaining',
          params: { count: COLS * ROWS - lockedTotal },
        });
      }
      return;
    }

    if (insideBoard) {
      soundEngine.playPieceReturn();
      setWrongPieceId(active.id);
      window.setTimeout(() => setWrongPieceId(null), 420);
      setFeedbackKey({ key: 'puzzle.hintWrong', params: {} });
      setPieces((prev) =>
        prev.map((p) =>
          p.id === active.id
            ? { ...p, x: drag.prevX, y: drag.prevY, rot: drag.prevRot }
            : p
        )
      );
      return;
    }

    setPieces((prev) =>
      prev.map((p) => (p.id === active.id ? { ...p, rot: drag.prevRot * 0.65 } : p))
    );
  };

  if (!show) return null;

  const placedCount = pieces.filter((p) => p.locked).length;

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="minigame-title"
      onClick={close}
    >
      <div
        className="magic-panel modal-card wide"
        style={{ maxWidth: 780 }}
        onClick={(e) => e.stopPropagation()}
      >
        <header className="modal-header">
          <div>
            <div className="modal-eyebrow">
              <Sparkles size={14} />
              <span>{t('puzzle.eyebrow')}</span>
            </div>
            <h2 id="minigame-title" className="modal-title">
              {t('puzzle.title')}
            </h2>
            <p className="modal-subtitle">
              {t('puzzle.subtitle')}
            </p>
          </div>
          <button
            type="button"
            className="modal-close-btn"
            onClick={close}
            aria-label={t('common.close')}
          >
            <X size={18} />
          </button>
        </header>

        <div className="tree-game-status-bar">
          <span>
            {t('puzzle.piecesPlaced')} <strong>{placedCount} / {COLS * ROWS}</strong>
          </span>
          <span className="tree-game-feedback">{t(feedbackKey.key, feedbackKey.params)}</span>
        </div>

        {/* Unified Puzzle Playfield (Left: Empty Rectangular Board, Right: Scattered Rotated Pieces) */}
        <div
          ref={playfieldRef}
          className={`puzzle-playfield ${isComplete ? 'completed' : ''}`}
          onPointerMove={handlePlayfieldPointerMove}
          onPointerUp={finishDrag}
          onPointerCancel={finishDrag}
        >
          {/* Ambient Snowfall inside Puzzle Stage */}
          <div className={`tree-snow-layer ${isComplete ? 'celebrate' : ''}`} aria-hidden="true">
            {snowFlakes.map((flake) => (
              <span
                key={flake.id}
                className="tree-snowflake"
                style={{
                  left: flake.left,
                  width: flake.size,
                  height: flake.size,
                  animationDelay: flake.delay,
                  animationDuration: flake.duration,
                }}
              />
            ))}
          </div>

          {isComplete && (
            <div className="tree-celebration-sparkles" aria-hidden="true">
              {celebrationStars.map((st) => (
                <span
                  key={st.id}
                  className="tree-celebration-star"
                  style={{ left: st.left, top: st.top, animationDelay: st.delay }}
                >
                  ✦
                </span>
              ))}
            </div>
          )}

          {/* Target Empty Rectangular Puzzle Board */}
          <div
            className={`puzzle-board-frame ${isComplete ? 'completed' : ''}`}
            style={{
              left: `${(BOARD_ORIGIN_X / STAGE_LOGICAL_W) * 100}%`,
              top: `${(BOARD_ORIGIN_Y / STAGE_LOGICAL_H) * 100}%`,
              width: `${(BOARD_W / STAGE_LOGICAL_W) * 100}%`,
              height: `${(BOARD_H / STAGE_LOGICAL_H) * 100}%`,
            }}
          >
            {/* Subtle Ghost Tree Guide inside Empty Board */}
            <svg viewBox={`0 0 ${BOARD_W} ${BOARD_H}`} className="puzzle-board-guide-svg">
              <g opacity={isComplete ? 1 : 0.12}>
                <ChristmasTreeArtwork lit={isComplete} />
              </g>
              {!isComplete &&
                Array.from({ length: ROWS }, (_, r) =>
                  Array.from({ length: COLS }, (_, c) => {
                    const isHov = hoveredCell === `${r}_${c}`;
                    return (
                      <rect
                        key={`${r}_${c}`}
                        x={c * CELL_W}
                        y={r * CELL_H}
                        width={CELL_W}
                        height={CELL_H}
                        fill={isHov ? 'rgba(255, 224, 130, 0.18)' : 'transparent'}
                        stroke={isHov ? 'rgba(255, 224, 130, 0.8)' : 'rgba(244, 220, 164, 0.25)'}
                        strokeDasharray={isHov ? 'none' : '4 4'}
                        strokeWidth={isHov ? 2 : 1}
                      />
                    );
                  })
                )}
            </svg>
          </div>

          {/* Scatter Zone Label */}
          {!isComplete && (
            <div className="puzzle-scatter-label">
              {t('puzzle.scatterLabel')}
            </div>
          )}

          {/* Locked Pieces First (flush inside board), then Free/Dragging Pieces on Top */}
          {[...pieces]
            .sort((a, b) => {
              if (a.id === draggingId) return 1;
              if (b.id === draggingId) return -1;
              if (a.locked && !b.locked) return -1;
              if (!a.locked && b.locked) return 1;
              return 0;
            })
            .map((piece) => {
              const isDragging = piece.id === draggingId;
              const isWrong = piece.id === wrongPieceId;
              const clipId = `clip_${piece.id}`;
              const meta = pieceMeta[piece.id];
              const leftPct = ((piece.x - PAD) / STAGE_LOGICAL_W) * 100;
              const topPct = ((piece.y - PAD) / STAGE_LOGICAL_H) * 100;
              const widthPct = ((CELL_W + PAD * 2) / STAGE_LOGICAL_W) * 100;
              const heightPct = ((CELL_H + PAD * 2) / STAGE_LOGICAL_H) * 100;

              return (
                <div
                  key={piece.id}
                  onPointerDown={(e) => handlePiecePointerDown(e, piece)}
                  className={`puzzle-piece ${piece.locked ? 'locked' : ''} ${
                    isDragging ? 'dragging' : ''
                  } ${isWrong ? 'wrong' : ''}`}
                  style={{
                    left: `${leftPct}%`,
                    top: `${topPct}%`,
                    width: `${widthPct}%`,
                    height: `${heightPct}%`,
                    transform: `rotate(${piece.rot.toFixed(1)}deg) scale(${isDragging ? 1.07 : 1})`,
                    zIndex: isDragging ? 30 : piece.locked ? 4 : 12,
                  }}
                >
                  <svg
                    viewBox={`${-PAD} ${-PAD} ${CELL_W + PAD * 2} ${CELL_H + PAD * 2}`}
                    className="puzzle-piece-svg"
                  >
                    <defs>
                      <clipPath id={clipId}>
                        <path d={meta.path} />
                      </clipPath>
                    </defs>
                    <g clipPath={`url(#${clipId})`}>
                      <g transform={`translate(${-piece.col * CELL_W}, ${-piece.row * CELL_H})`}>
                        <ChristmasTreeArtwork lit={isComplete} />
                      </g>
                    </g>
                    {!isComplete && (
                      <path
                        d={meta.path}
                        fill="none"
                        stroke={
                          isDragging
                            ? '#FFE79A'
                            : piece.locked
                            ? 'rgba(255, 224, 140, 0.38)'
                            : 'rgba(244, 220, 164, 0.72)'
                        }
                        strokeWidth={isDragging ? 2.4 : 1.4}
                      />
                    )}
                  </svg>
                </div>
              );
            })}

          {/* Placement Sparkle Bursts */}
          {sparkles.map((sp) => (
            <div
              key={sp.id}
              className="puzzle-sparkle-pop"
              style={{
                left: `${(sp.x / STAGE_LOGICAL_W) * 100}%`,
                top: `${(sp.y / STAGE_LOGICAL_H) * 100}%`,
              }}
            >
              ✦ ★ ✦
            </div>
          ))}

          {/* Completion Overlay Banner */}
          {isComplete && (
            <div className="tree-complete-banner" style={{ left: 'auto', width: '53%', right: 16, bottom: 18 }}>
              <Trophy size={26} color="#FFE494" style={{ flexShrink: 0 }} />
              <div>
                <div className="tree-complete-title">
                  {t('puzzle.completeTitle')}
                </div>
                <div className="tree-complete-sub">
                  {t('puzzle.completeSub')}
                </div>
                <button
                  type="button"
                  className="btn-gold"
                  onClick={completeMiniGame}
                  style={{ marginTop: 10, padding: '8px 16px', fontSize: '0.82rem' }}
                >
                  <Mail size={15} />
                  <span>{t('puzzle.writeLetterBtn')}</span>
                </button>
              </div>
            </div>
          )}
        </div>

        <footer className="modal-footer" style={{ justifyContent: 'space-between', marginTop: 14 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <button type="button" className="hud-pill" onClick={resetPuzzle}>
              <RotateCcw size={14} />
              <span>{t('puzzle.shuffleBtn')}</span>
            </button>
            {miniGameCompleted && (
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, fontSize: '0.82rem', color: '#8CF0B8' }}>
                <Check size={14} /> {t('puzzle.unlockedBadge')}
              </span>
            )}
          </div>
          <div style={{ display: 'flex', gap: 10 }}>
            <button type="button" className="hud-pill" onClick={close}>
              {t('common.close')}
            </button>
            {(isComplete || miniGameCompleted) && (
              <button type="button" className="btn-gold" onClick={completeMiniGame}>
                <Mail size={15} />
                <span>{t('puzzle.openStudioBtn')}</span>
              </button>
            )}
          </div>
        </footer>
      </div>
    </div>
  );
}
