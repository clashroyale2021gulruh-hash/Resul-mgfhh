import React, { useRef, useState } from 'react';
import { motion } from 'motion/react';
import { Delete, Fingerprint, LockKeyhole, X } from 'lucide-react';
import type { AuthMethod } from '../data/catalog';

interface LockAuthOverlayProps {
  authMethod: AuthMethod;
  expectedPin: string;
  expectedPattern: number[];
  onUnlocked: () => void;
  onCancel: () => void;
}

export const LockAuthOverlay: React.FC<LockAuthOverlayProps> = ({
  authMethod,
  expectedPin,
  expectedPattern,
  onUnlocked,
  onCancel,
}) => {
  const [activeMode, setActiveMode] = useState<'pattern' | 'pin' | 'biometric'>(
    authMethod === 'pattern'
      ? 'pattern'
      : authMethod === 'pin'
        ? 'pin'
        : 'biometric'
  );
  const [pinInput, setPinInput] = useState('');
  const [errorShake, setErrorShake] = useState(0);
  const [statusText, setStatusText] = useState<string | null>(null);

  // Pattern lock state
  const [patternNodes, setPatternNodes] = useState<number[]>([]);
  const [fingerPos, setFingerPos] = useState<{ x: number; y: number } | null>(null);
  const patternBoxRef = useRef<HTMLDivElement | null>(null);
  const patternDraggingRef = useRef(false);

  // Biometric hold state
  const [bioProgress, setBioProgress] = useState(false);
  const bioTimerRef = useRef<number | null>(null);

  const triggerError = (msg: string) => {
    setErrorShake((s) => s + 1);
    setStatusText(msg);
    window.setTimeout(() => setStatusText(null), 1500);
  };

  // --- PIN HANDLERS ---
  const handlePinDigit = (digit: string) => {
    if (pinInput.length >= expectedPin.length) return;
    const next = pinInput + digit;
    setPinInput(next);
    if (next.length === expectedPin.length) {
      if (next === expectedPin) {
        onUnlocked();
      } else {
        window.setTimeout(() => {
          setPinInput('');
          triggerError('Неверный PIN-код');
        }, 180);
      }
    }
  };

  // --- PATTERN HANDLERS (3x3 Touch/Pointer Grid) ---
  const getNodeCenter = (index: number, size: number) => {
    const cell = size / 3;
    return {
      x: (index % 3 + 0.5) * cell,
      y: (Math.floor(index / 3) + 0.5) * cell,
    };
  };

  const hitTestPattern = (clientX: number, clientY: number) => {
    const box = patternBoxRef.current;
    if (!box) return null;
    const rect = box.getBoundingClientRect();
    const x = clientX - rect.left;
    const y = clientY - rect.top;
    const cell = rect.width / 3;

    let hit: number | null = null;
    for (let i = 0; i < 9; i++) {
      const c = getNodeCenter(i, rect.width);
      const dist = Math.hypot(x - c.x, y - c.y);
      if (dist < cell * 0.34) {
        hit = i;
        break;
      }
    }
    return { x, y, hit };
  };

  const handlePatternDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.stopPropagation();
    patternDraggingRef.current = true;
    e.currentTarget.setPointerCapture(e.pointerId);
    const res = hitTestPattern(e.clientX, e.clientY);
    if (res) {
      setFingerPos({ x: res.x, y: res.y });
      setPatternNodes(res.hit !== null ? [res.hit] : []);
    }
  };

  const handlePatternMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!patternDraggingRef.current) return;
    e.stopPropagation();
    const res = hitTestPattern(e.clientX, e.clientY);
    if (res) {
      setFingerPos({ x: res.x, y: res.y });
      if (res.hit !== null) {
        setPatternNodes((prev) => (prev.includes(res.hit!) ? prev : [...prev, res.hit!]));
      }
    }
  };

  const handlePatternUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!patternDraggingRef.current) return;
    e.stopPropagation();
    patternDraggingRef.current = false;
    setFingerPos(null);

    if (patternNodes.length === 0) return;

    const matched =
      patternNodes.length === expectedPattern.length &&
      patternNodes.every((v, idx) => v === expectedPattern[idx]);

    if (matched) {
      setPatternNodes([]);
      onUnlocked();
    } else {
      triggerError('Неверный рисунок');
      setPatternNodes([]);
    }
  };

  // --- BIOMETRIC HANDLERS ---
  const startBioScan = () => {
    setBioProgress(true);
    bioTimerRef.current = window.setTimeout(() => {
      setBioProgress(false);
      onUnlocked();
    }, 420);
  };

  const cancelBioScan = () => {
    if (bioTimerRef.current) {
      window.clearTimeout(bioTimerRef.current);
      bioTimerRef.current = null;
    }
    setBioProgress(false);
  };

  const gridSize = 216;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.18 }}
      className="absolute inset-0 z-50 bg-[#07090E]/82 flex flex-col items-center justify-between px-6 pt-14 pb-8"
      onPointerDown={(e) => e.stopPropagation()}
    >
      {/* Top Status & Cancel */}
      <div className="w-full flex items-center justify-between">
        <div className="flex items-center gap-2 text-xs font-medium text-white/80">
          <LockKeyhole className="w-3.5 h-3.5 text-amber-400" />
          <span>
            {activeMode === 'pattern'
              ? 'Нарисуйте ключ'
              : activeMode === 'pin'
                ? 'Введите PIN'
                : 'Отпечаток пальца'}
          </span>
        </div>
        <button
          type="button"
          onClick={onCancel}
          className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white cursor-pointer"
          aria-label="Назад к экрану блокировки"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Center Auth Surface */}
      <motion.div
        key={errorShake}
        animate={errorShake > 0 ? { x: [-10, 10, -7, 7, 0] } : {}}
        transition={{ duration: 0.3 }}
        className="w-full flex flex-col items-center"
      >
        {statusText ? (
          <p className="text-xs font-medium text-rose-400 mb-3 h-4">{statusText}</p>
        ) : (
          <p className="text-xs text-white/55 mb-3 h-4">
            {activeMode === 'pattern'
              ? `Текущий ключ: ${expectedPattern.map((n) => n + 1).join('→')}`
              : activeMode === 'pin'
                ? `Текущий PIN: ${expectedPin}`
                : 'Коснитесь и удерживайте сканер'}
          </p>
        )}

        {/* 1. PATTERN 3x3 CANVAS */}
        {activeMode === 'pattern' && (
          <div
            ref={patternBoxRef}
            onPointerDown={handlePatternDown}
            onPointerMove={handlePatternMove}
            onPointerUp={handlePatternUp}
            onPointerCancel={handlePatternUp}
            className="relative touch-none select-none cursor-crosshair"
            style={{ width: gridSize, height: gridSize }}
          >
            <svg width={gridSize} height={gridSize} className="overflow-visible">
              {patternNodes.slice(0, -1).map((node, idx) => {
                const start = getNodeCenter(node, gridSize);
                const end = getNodeCenter(patternNodes[idx + 1], gridSize);
                return (
                  <line
                    key={`${node}-${idx}`}
                    x1={start.x}
                    y1={start.y}
                    x2={end.x}
                    y2={end.y}
                    stroke="#F59E0B"
                    strokeWidth={4.5}
                    strokeLinecap="round"
                  />
                );
              })}

              {patternNodes.length > 0 && fingerPos && (
                <line
                  x1={getNodeCenter(patternNodes[patternNodes.length - 1], gridSize).x}
                  y1={getNodeCenter(patternNodes[patternNodes.length - 1], gridSize).y}
                  x2={fingerPos.x}
                  y2={fingerPos.y}
                  stroke="rgba(245, 158, 11, 0.55)"
                  strokeWidth={3.5}
                  strokeLinecap="round"
                />
              )}

              {Array.from({ length: 9 }).map((_, idx) => {
                const c = getNodeCenter(idx, gridSize);
                const active = patternNodes.includes(idx);
                return (
                  <g key={idx}>
                    <circle
                      cx={c.x}
                      cy={c.y}
                      r={active ? 16 : 12}
                      fill={active ? 'rgba(245,158,11,0.18)' : 'rgba(255,255,255,0.06)'}
                    />
                    <circle
                      cx={c.x}
                      cy={c.y}
                      r={active ? 6.5 : 4.5}
                      fill={active ? '#F59E0B' : 'rgba(255,255,255,0.65)'}
                    />
                  </g>
                );
              })}
            </svg>
          </div>
        )}

        {/* 2. PIN KEYPAD */}
        {activeMode === 'pin' && (
          <div className="w-full max-w-[240px] flex flex-col items-center gap-5">
            <div className="flex items-center gap-3.5">
              {Array.from({ length: expectedPin.length }).map((_, i) => (
                <div
                  key={i}
                  className={`w-3.5 h-3.5 rounded-full border transition-all ${
                    i < pinInput.length
                      ? 'bg-amber-400 border-amber-300 scale-110'
                      : 'bg-transparent border-white/40'
                  }`}
                />
              ))}
            </div>

            <div className="grid grid-cols-3 gap-3 w-full">
              {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => handlePinDigit(d)}
                  className="h-14 rounded-2xl bg-white/10 hover:bg-white/18 active:scale-92 text-lg font-semibold text-white transition-all cursor-pointer tabular-nums"
                >
                  {d}
                </button>
              ))}
              <div />
              <button
                type="button"
                onClick={() => handlePinDigit('0')}
                className="h-14 rounded-2xl bg-white/10 hover:bg-white/18 active:scale-92 text-lg font-semibold text-white transition-all cursor-pointer tabular-nums"
              >
                0
              </button>
              <button
                type="button"
                onClick={() => setPinInput((p) => p.slice(0, -1))}
                className="h-14 rounded-2xl bg-white/6 hover:bg-white/14 active:scale-92 flex items-center justify-center text-white/80 transition-all cursor-pointer"
                aria-label="Удалить цифру"
              >
                <Delete className="w-5 h-5" />
              </button>
            </div>
          </div>
        )}

        {/* 3. UNDER-DISPLAY BIOMETRIC SCANNER */}
        {activeMode === 'biometric' && (
          <div className="flex flex-col items-center gap-5 py-6">
            <button
              type="button"
              onPointerDown={startBioScan}
              onPointerUp={cancelBioScan}
              onPointerLeave={cancelBioScan}
              onClick={() => {
                // Single quick tap also triggers scan animation smoothly on desktop
                if (!bioProgress) {
                  startBioScan();
                }
              }}
              className={`relative w-20 h-20 rounded-full border flex items-center justify-center transition-transform cursor-pointer ${
                bioProgress
                  ? 'scale-110 border-amber-400 bg-amber-500/20 shadow-[0_0_32px_rgba(245,158,11,0.45)]'
                  : 'border-white/25 bg-white/8 hover:bg-white/12'
              }`}
              aria-label="Сканер отпечатка пальца"
            >
              <Fingerprint
                className={`w-9 h-9 transition-colors ${
                  bioProgress ? 'text-amber-300' : 'text-white/85'
                }`}
              />
            </button>
            <span className="text-xs text-white/70">
              {bioProgress ? 'Считывание отпечатка...' : 'Нажмите или удерживайте сканер'}
            </span>
          </div>
        )}
      </motion.div>

      {/* Fallback Mode Switcher */}
      <div className="flex items-center gap-3 text-xs">
        {(['biometric', 'pattern', 'pin'] as const).map((m) => (
          <button
            key={m}
            type="button"
            onClick={() => {
              setActiveMode(m);
              setPinInput('');
              setPatternNodes([]);
              setStatusText(null);
            }}
            className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${
              activeMode === m
                ? 'bg-white/15 text-white font-medium'
                : 'text-white/55 hover:text-white'
            }`}
          >
            {m === 'biometric' ? 'Палец' : m === 'pattern' ? 'Рисунок' : 'PIN'}
          </button>
        ))}
      </div>
    </motion.div>
  );
};
