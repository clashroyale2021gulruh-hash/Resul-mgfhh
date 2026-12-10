import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  animate,
  AnimatePresence,
  motion,
  useMotionValue,
  useSpring,
  useTransform,
} from 'motion/react';
import {
  Activity,
  BatteryCharging,
  Bell,
  BellOff,
  Calculator,
  Calendar,
  Camera,
  ChevronLeft,
  ChevronRight,
  CloudSun,
  Compass,
  Eye,
  EyeOff,
  Fingerprint,
  Flashlight,
  FolderOpen,
  Image as ImageIcon,
  Layers,
  Lock,
  Maximize2,
  MessageSquare,
  Mic,
  Minimize2,
  Moon,
  Music,
  Navigation,
  Pause,
  Play,
  Plus,
  Power,
  RotateCcw,
  Search,
  Settings,
  SkipBack,
  SkipForward,
  SlidersHorizontal,
  StickyNote,
  Terminal,
  Timer,
  Upload,
  VolumeX,
  Wifi,
  X,
  Zap,
} from 'lucide-react';
import type {
  AuthMethod,
  ClockFontFamily,
  ClockMaterial,
  ClockVariant,
  FrameOverlayMode,
  LockscreenProfile,
  LockscreenState,
  ShortcutId,
  SmartNotificationItem,
  TimeOfDayMood,
  WallpaperPreset,
  WidgetId,
} from '../data/catalog';
import {
  CLOCK_COLORS,
  CLOCK_FONT_FAMILIES,
  CLOCK_MATERIALS,
  SAMPLE_NOTIFICATIONS,
  SAMPLE_TRACKS,
  SHORTCUT_CATALOG,
  TIME_MOOD_THEMES,
  WALLPAPER_PRESETS,
  WIDGET_CATALOG,
} from '../data/catalog';
import {
  analyzeAndMaskWallpaper,
  getMicroGrainDataUrl,
  type DepthSegmentationMode,
  type ExtractedWallpaperPalette,
} from '../utils/depthMask';
import {
  getCompositionalLightPoints,
  getUnifiedSurfaceStyle,
} from '../utils/surfaceMaterials';
import { LockAuthOverlay } from './LockAuthOverlay';

export interface PrototypeConfig {
  activeProfileId: string;
  presetId: string;
  customWallpaperUrl: string | null;
  clockVariant: ClockVariant;
  clockColor: string;
  clockScale: number;
  clockStretchY: number;
  depthEnabled: boolean;
  clockBehindSubject: boolean;
  depthMode: DepthSegmentationMode;
  depthThreshold: number;
  depthTopCutoff: number;
  specularIntensity: number;
  parallaxPx: number;
  frameOverlay: FrameOverlayMode;
  microGrain: boolean;
  adaptiveContrast: boolean;
  stiffness: number;
  damping: number;
  autoTilt: boolean;
  explodedView: boolean;
  widgets: WidgetId[];
  leftShortcut: ShortcutId;
  rightShortcut: ShortcutId;
  authMethod: AuthMethod;
  pinCode: string;
  patternNodes: number[];
  autoPalette: boolean;
  showMiniPlayer: boolean;
  showNotifications: boolean;
  hideNotificationText: boolean;
  dndEnabled: boolean;
  powerSaveMode: boolean;
  timeOfDayMood: TimeOfDayMood;
  clockMaterial: ClockMaterial;
  clockFont: ClockFontFamily;
  autoOcclusionGuard: boolean;
  clockOffsetY: number;
  calmReadingLight: boolean;
  lockscreenActive: boolean;
  systemOverlayGranted: boolean;
  notificationListenerGranted: boolean;
  batteryUnrestricted: boolean;
  pauseOnScreenOff: boolean;
  notificationAppFilter: Record<string, boolean>;
  onboardingCompleted: boolean;
}

export interface WallpaperLuminanceStats {
  topLuminance: number;
  clockLuminance: number;
  widgetLuminance: number;
  palette?: ExtractedWallpaperPalette;
}

interface AndroidPhonePrototypeProps {
  shellState: LockscreenState;
  onStateChange: (next: LockscreenState) => void;
  config: PrototypeConfig;
  onConfigChange: (patch: Partial<PrototypeConfig>) => void;
  profiles: LockscreenProfile[];
  onSelectProfile: (id: string) => void;
  onAddProfile: () => void;
  onUploadWallpaper: (file: File) => void;
  onSafeReset: () => void;
  fullscreen: boolean;
  onToggleFullscreen: () => void;
  onLuminanceUpdate?: (stats: WallpaperLuminanceStats) => void;
  externalWakeTrigger?: number;
}

type EditSheetTarget = 'main' | 'clock' | 'widgets' | 'shortcuts';

const LAUNCHER_APPS = [
  { id: 'maps', label: 'Карты', icon: Navigation, bg: '#1F3A52' },
  { id: 'camera', label: 'Камера', icon: Camera, bg: '#2A2F3A' },
  { id: 'gallery', label: 'Галерея', icon: ImageIcon, bg: '#3E2F26' },
  { id: 'compass', label: 'Компас', icon: Compass, bg: '#23352D' },
  { id: 'weather', label: 'Погода', icon: CloudSun, bg: '#2B3544' },
  { id: 'calendar', label: 'Календарь', icon: Calendar, bg: '#3B2B32' },
  { id: 'files', label: 'Файлы', icon: FolderOpen, bg: '#2F333C' },
  { id: 'terminal', label: 'Shell', icon: Terminal, bg: '#1B222C' },
];

function getWidgetIcon(id: WidgetId) {
  switch (id) {
    case 'event':
      return Calendar;
    case 'battery':
      return BatteryCharging;
    case 'weather':
      return CloudSun;
    case 'steps':
      return Activity;
    case 'music':
      return Music;
    case 'commute':
      return Navigation;
  }
}

function getShortcutIcon(id: ShortcutId) {
  switch (id) {
    case 'flashlight':
      return Flashlight;
    case 'camera':
      return Camera;
    case 'notes':
      return StickyNote;
    case 'timer':
      return Timer;
    case 'calculator':
      return Calculator;
    case 'music':
      return Music;
    case 'maps':
      return Navigation;
    case 'voice':
      return Mic;
    case 'app':
      return MessageSquare;
    case 'mute':
      return VolumeX;
  }
}

function resolveMoodFromHour(mood: TimeOfDayMood, hour: number): Exclude<TimeOfDayMood, 'auto'> {
  if (mood !== 'auto') return mood;
  if (hour >= 6 && hour < 12) return 'morning';
  if (hour >= 12 && hour < 18) return 'day';
  if (hour >= 18 && hour < 23) return 'evening';
  return 'night';
}

export const AndroidPhonePrototype: React.FC<AndroidPhonePrototypeProps> = ({
  shellState,
  onStateChange,
  config,
  onConfigChange,
  profiles,
  onSelectProfile,
  onAddProfile,
  onUploadWallpaper,
  onSafeReset,
  fullscreen,
  onToggleFullscreen,
  onLuminanceUpdate,
  externalWakeTrigger = 0,
}) => {
  const activePreset: WallpaperPreset =
    WALLPAPER_PRESETS.find((p) => p.id === config.presetId) ?? WALLPAPER_PRESETS[0];

  const activeImageUrl = config.customWallpaperUrl ?? activePreset.imageUrl;

  const [depthMaskUrl, setDepthMaskUrl] = useState<string | null>(null);
  const [blurredWallpaperUrl, setBlurredWallpaperUrl] = useState<string | null>(null);
  const [lumStats, setLumStats] = useState<WallpaperLuminanceStats>({
    topLuminance: 0.3,
    clockLuminance: 0.35,
    widgetLuminance: 0.25,
  });
  const [now, setNow] = useState<Date>(() => new Date());
  const [minuteOffset, setMinuteOffset] = useState(0);
  const [torchActive, setTorchActive] = useState(false);
  const [timerSecLeft, setTimerSecLeft] = useState<number | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [wallpaperFailed, setWallpaperFailed] = useState(false);
  const [authGateOpen, setAuthGateOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<EditSheetTarget>('main');
  const clockStretchDragRef = useRef<{ startY: number; startStretch: number } | null>(null);
  const clockCornerDragRef = useRef<{
    startX: number;
    startY: number;
    startScale: number;
    startStretch: number;
  } | null>(null);
  const clockMoveDragRef = useRef<{
    startY: number;
    startOffsetY: number;
    moved: boolean;
  } | null>(null);

  // Mini-player & Smart notifications state
  const [trackIndex, setTrackIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [trackProgress, setTrackProgress] = useState(0.36);
  const [notifications, setNotifications] = useState<SmartNotificationItem[]>(SAMPLE_NOTIFICATIONS);
  const [expandedNotifId, setExpandedNotifId] = useState<string | null>(null);

  // Power / Wake & Background Pause state (saves battery when screen off or tab hidden)
  const [screenOn, setScreenOn] = useState(true);
  const [isTabHidden, setIsTabHidden] = useState(
    typeof document !== 'undefined' ? document.visibilityState === 'hidden' : false
  );
  const [wakeCycle, setWakeCycle] = useState(0);

  useEffect(() => {
    if (externalWakeTrigger > 0) {
      setScreenOn(true);
      setWakeCycle((c) => c + 1);
    }
  }, [externalWakeTrigger]);

  const grainUrl = useMemo(() => getMicroGrainDataUrl(), []);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const phoneRef = useRef<HTMLDivElement | null>(null);
  const dragStartYRef = useRef<number | null>(null);
  const longPressTimerRef = useRef<number | null>(null);
  const editSnapshotRef = useRef<Partial<PrototypeConfig> | null>(null);
  const swipeVelocityRef = useRef<number | null>(null);
  const lastMoveRef = useRef<{ y: number; t: number; vy: number }>({
    y: 0,
    t: 0,
    vy: 0,
  });

  const animationsActive = (screenOn || !config.pauseOnScreenOff) && !isTabHidden;
  const motionEnabled = screenOn && !isTabHidden && !config.powerSaveMode;

  // Pause sensors & animations automatically when tab goes to background
  useEffect(() => {
    const onVisibility = () => {
      setIsTabHidden(document.visibilityState === 'hidden');
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, []);

  // Clock + optional timer + mini-player progress tick (paused when screen off)
  useEffect(() => {
    if (!animationsActive) return;
    setNow(new Date());
    const id = window.setInterval(() => {
      setNow(new Date());
      setTimerSecLeft((prev) => (prev !== null && prev > 0 ? prev - 1 : prev === 0 ? null : null));
      if (isPlaying && config.showMiniPlayer && !config.powerSaveMode) {
        setTrackProgress((p) => (p >= 0.99 ? 0.05 : p + 0.015));
      }
    }, 1000);
    return () => window.clearInterval(id);
  }, [animationsActive, isPlaying, config.showMiniPlayer, config.powerSaveMode]);

  useEffect(() => {
    if (shellState !== 'EDIT_MODE') {
      setEditTarget('main');
    }
    if (shellState !== 'LOCKED') {
      setAuthGateOpen(false);
    }
  }, [shellState]);

  // Offscreen subject mask + zone luminance + 3-color palette extraction
  useEffect(() => {
    let cancelled = false;
    setWallpaperFailed(false);
    const timer = window.setTimeout(() => {
      analyzeAndMaskWallpaper({
        imageUrl: activeImageUrl,
        mode: config.depthMode,
        sensitivity: config.depthThreshold,
        topCutoffFraction: config.depthTopCutoff,
      }).then((res) => {
        if (cancelled) return;
        setDepthMaskUrl(config.depthEnabled ? res.maskUrl : null);
        setBlurredWallpaperUrl(res.blurredUrl);
        const nextStats: WallpaperLuminanceStats = {
          topLuminance: res.topLuminance,
          clockLuminance: res.clockLuminance,
          widgetLuminance: res.widgetLuminance,
          palette: res.palette,
        };
        setLumStats(nextStats);
        onLuminanceUpdate?.(nextStats);
      });
    }, 35);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [
    activeImageUrl,
    config.depthEnabled,
    config.depthMode,
    config.depthThreshold,
    config.depthTopCutoff,
    onLuminanceUpdate,
  ]);

  const unlockMv = useMotionValue(shellState === 'HOME_PLACEHOLDER' ? 1 : 0);
  const editMv = useMotionValue(shellState === 'EDIT_MODE' ? 1 : 0);
  const wakeMv = useMotionValue(1); // 0 = sleeping, 1 = awake

  // Rate-limited low-pass spring tilt (0 = disabled, or safely capped 4–10 px to avoid motion sickness)
  const safeParallaxPx =
    config.parallaxPx <= 0 ? 0 : Math.max(4, Math.min(10, config.parallaxPx));
  const rawTiltX = useMotionValue(0);
  const rawTiltY = useMotionValue(0);
  const tiltX = useSpring(rawTiltX, { stiffness: 115, damping: 22, mass: 0.85 });
  const tiltY = useSpring(rawTiltY, { stiffness: 115, damping: 22, mass: 0.85 });
  const lastTiltUpdateRef = useRef<number>(0);

  // Breathing hotspot MotionValue (paused when screenOff, powerSaveMode, or calmReadingLight)
  const hotspotBreath = useMotionValue(0);

  const authMv = useMotionValue(0);

  useEffect(() => {
    animate(authMv, authGateOpen ? 1 : 0, { duration: 0.18, ease: 'easeOut' });
  }, [authGateOpen, authMv]);

  useEffect(() => {
    if (config.powerSaveMode) {
      rawTiltX.set(0);
      rawTiltY.set(0);
      hotspotBreath.set(0.35);
      return;
    }
    if (!motionEnabled) return;
    let rafId = 0;
    const start = performance.now();
    let lastFrame = 0;

    const tick = (t: number) => {
      if (t - lastFrame >= 16) {
        lastFrame = t;
        const elapsed = (t - start) / 1000;
        hotspotBreath.set(0.5 + 0.5 * Math.sin(elapsed * 1.1));
        if (config.autoTilt) {
          const nextX = Math.sin(elapsed * 0.85) * safeParallaxPx;
          const nextY = Math.cos(elapsed * 0.65) * safeParallaxPx * 0.65;
          if (
            Math.abs(nextX - rawTiltX.get()) >= 0.2 ||
            Math.abs(nextY - rawTiltY.get()) >= 0.2
          ) {
            rawTiltX.set(nextX);
            rawTiltY.set(nextY);
          }
        }
      }
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [motionEnabled, config.powerSaveMode, config.autoTilt, safeParallaxPx, rawTiltX, rawTiltY, hotspotBreath]);

  // Wake animation: wallpaper smoothly scales 1.09 -> 1.0 and brightens, clock follows
  useEffect(() => {
    if (screenOn) {
      wakeMv.set(0);
      animate(wakeMv, 1, {
        type: 'spring',
        stiffness: 220,
        damping: 26,
      });
    } else {
      animate(wakeMv, 0, {
        duration: 0.22,
        ease: [0.32, 0, 0.67, 1],
      });
    }
  }, [screenOn, wakeCycle, wakeMv]);

  // Synchronous widget displacement driven via MotionValue spring (shifts smoothly when clock grows or moves down)
  const stackedExtra = config.clockVariant === 'stacked-editorial' ? 28 : 0;
  const targetWidgetY =
    Math.max(
      0,
      config.clockOffsetY * 0.72 + (config.clockScale * config.clockStretchY - 1) * 82
    ) +
    stackedExtra * config.clockScale;
  const widgetTargetMv = useMotionValue(targetWidgetY);
  const widgetSpringY = useSpring(widgetTargetMv, {
    stiffness: config.stiffness,
    damping: config.damping,
  });

  useEffect(() => {
    widgetTargetMv.set(targetWidgetY);
  }, [targetWidgetY, widgetTargetMv]);

  useEffect(() => {
    if (shellState === 'LOCKED') {
      animate(unlockMv, 0, {
        type: 'spring',
        stiffness: config.stiffness,
        damping: config.damping,
      });
      animate(editMv, 0, { type: 'spring', stiffness: 340, damping: 30 });
    } else if (shellState === 'EDIT_MODE') {
      animate(unlockMv, 0, { type: 'spring', stiffness: 320, damping: 28 });
      animate(editMv, 1, { type: 'spring', stiffness: 360, damping: 30 });
    } else if (shellState === 'UNLOCKING') {
      animate(editMv, 0, { type: 'spring', stiffness: 320, damping: 28 });
      const initialVel = swipeVelocityRef.current ?? 1.5;
      swipeVelocityRef.current = null;
      const controls = animate(unlockMv, 1, {
        type: 'spring',
        stiffness: config.stiffness,
        damping: config.damping,
        velocity: initialVel,
      });
      controls.then(() => {
        onStateChange('HOME_PLACEHOLDER');
      });
      return () => {
        controls.stop();
      };
    } else if (shellState === 'HOME_PLACEHOLDER') {
      animate(editMv, 0, { type: 'spring', stiffness: 320, damping: 28 });
      animate(unlockMv, 1, {
        type: 'spring',
        stiffness: config.stiffness,
        damping: config.damping,
      });
    }
  }, [shellState, config.stiffness, config.damping, unlockMv, editMv, onStateChange]);

  // Derived GPU-only transforms
  const layer1Scale = useTransform([unlockMv, wakeMv], ([u, w]: number[]) => {
    const base = 1.07 - u * 0.07;
    const wakeExtra = (1 - w) * 0.04;
    return base + wakeExtra;
  });
  const layer1Opacity = useTransform(wakeMv, [0, 1], [0.08, 1]);
  const layer1ParallaxX = useTransform([tiltX, unlockMv], ([tx, u]: number[]) => tx * (1 - u * 0.6));
  const layer1ParallaxY = useTransform([tiltY, unlockMv], ([ty, u]: number[]) => ty * (1 - u * 0.6));
  const scrimOpacity = useTransform(unlockMv, [0, 1], [0.16, 0.56]);
  const blurCrossfadeOpacity = useTransform(
    [unlockMv, editMv, authMv],
    ([u, e, a]: number[]) => Math.min(0.76, u * 0.52 + e * 0.28 + a * 0.65)
  );

  const resolvedMood = resolveMoodFromHour(config.timeOfDayMood, now.getHours());
  const moodTheme = TIME_MOOD_THEMES[resolvedMood];
  const currentTrack = SAMPLE_TRACKS[trackIndex % SAMPLE_TRACKS.length];

  const effectiveAccentColor = config.dndEnabled
    ? '#8B9CF6'
    : config.autoPalette && lumStats.palette
      ? lumStats.palette.accentColor
      : activePreset.accentColor;

  const effectiveSpecularColor =
    config.autoPalette && lumStats.palette
      ? lumStats.palette.specularColor
      : activePreset.specularColor;

  const effectiveClockColor =
    config.autoPalette && lumStats.palette ? lumStats.palette.clockColor : config.clockColor;

  const specularX = useTransform(tiltX, (tx) => -tx * 1.35);
  const specularY = useTransform(tiltY, (ty) => -ty * 1.35);
  const hotspotScale = useTransform(hotspotBreath, [0, 1], [0.97, 1.05]);
  const calmMul = config.calmReadingLight ? 0.24 : 1;
  const hotspotAlpha = useTransform(
    [hotspotBreath, wakeMv],
    ([b, w]: number[]) =>
      w *
      config.specularIntensity *
      moodTheme.hotspotOpacityMul *
      calmMul *
      (config.powerSaveMode || config.calmReadingLight ? 0.62 : 0.72 + b * 0.28)
  );

  const lockContainerScale = useTransform([editMv, unlockMv], ([e, u]: number[]) => {
    const editS = 1 - e * 0.14;
    const unlockS = 1 + u * 0.08;
    return editS * unlockS;
  });
  const lockContainerY = useTransform([editMv, unlockMv], ([e, u]: number[]) => {
    return -e * 38 - u * 185;
  });
  const lockContainerOpacity = useTransform(
    [unlockMv, wakeMv],
    ([u, w]: number[]) => Math.max(0, Math.min(1, (1 - u * 1.45) * w))
  );

  const clockParallaxX = useTransform(tiltX, (tx) => tx * 0.62);
  const clockParallaxY = useTransform([tiltY, wakeMv], ([ty, w]: number[]) => ty * 0.62 + (1 - w) * 14);

  const layer3ParallaxX = useTransform(tiltX, (tx) => tx * 1.35);
  const layer3ParallaxY = useTransform(tiltY, (ty) => ty * 1.35);

  // Seamless depth subject transfer onto Home Launcher background (no reload/flash)
  const homeDepthOpacity = useTransform(unlockMv, [0.4, 1], [0, 0.26]);
  const homeOpacity = useTransform(unlockMv, [0.35, 1], [0, 1]);
  const homeScale = useTransform(unlockMv, [0.35, 1], [0.92, 1]);
  const homeY = useTransform(unlockMv, [0.35, 1], [34, 0]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    window.setTimeout(() => setToastMessage((cur) => (cur === msg ? null : cur)), 2200);
  };

  const togglePowerScreen = () => {
    setScreenOn((prev) => {
      const next = !prev;
      if (next) setWakeCycle((c) => c + 1);
      return next;
    });
  };

  const enterEditModeWithSnapshot = () => {
    editSnapshotRef.current = {
      presetId: config.presetId,
      customWallpaperUrl: config.customWallpaperUrl,
      clockVariant: config.clockVariant,
      clockColor: config.clockColor,
      clockScale: config.clockScale,
      clockStretchY: config.clockStretchY,
      depthEnabled: config.depthEnabled,
      clockBehindSubject: config.clockBehindSubject,
      frameOverlay: config.frameOverlay,
      widgets: [...config.widgets],
      leftShortcut: config.leftShortcut,
      rightShortcut: config.rightShortcut,
    };
    onStateChange('EDIT_MODE');
  };

  const cancelEditMode = () => {
    if (editSnapshotRef.current) {
      onConfigChange(editSnapshotRef.current);
      editSnapshotRef.current = null;
    }
    onStateChange('LOCKED');
  };

  const requestUnlockFlow = () => {
    if (!screenOn) {
      togglePowerScreen();
      return;
    }
    if (config.authMethod === 'none') {
      onStateChange('UNLOCKING');
    } else {
      animate(unlockMv, 0, {
        type: 'spring',
        stiffness: config.stiffness,
        damping: config.damping,
      });
      setAuthGateOpen(true);
    }
  };

  // Throttled pointer tilt (capped 4-10px & paused cleanly in powerSaveMode)
  const handlePointerMoveDevice = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!motionEnabled || config.autoTilt || !phoneRef.current) return;
    const nowT = performance.now();
    if (nowT - lastTiltUpdateRef.current < 16) return;
    lastTiltUpdateRef.current = nowT;

    const rect = phoneRef.current.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
    const nextX = nx * safeParallaxPx;
    const nextY = ny * safeParallaxPx * 0.7;
    if (
      Math.abs(nextX - rawTiltX.get()) < 0.2 &&
      Math.abs(nextY - rawTiltY.get()) < 0.2
    ) {
      return;
    }
    rawTiltX.set(nextX);
    rawTiltY.set(nextY);
  };

  const handlePointerLeaveDevice = () => {
    if (config.autoTilt) return;
    rawTiltX.set(0);
    rawTiltY.set(0);
  };

  const cancelLongPress = () => {
    if (longPressTimerRef.current) {
      window.clearTimeout(longPressTimerRef.current);
      longPressTimerRef.current = null;
    }
  };

  const handleSwipeStart = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!screenOn) return;
    if (shellState === 'HOME_PLACEHOLDER' || shellState === 'EDIT_MODE' || authGateOpen) return;
    if ((e.target as HTMLElement).closest('button, input, label, select')) return;

    dragStartYRef.current = e.clientY;
    lastMoveRef.current = { y: e.clientY, t: performance.now(), vy: 0 };
    e.currentTarget.setPointerCapture(e.pointerId);

    cancelLongPress();
    longPressTimerRef.current = window.setTimeout(() => {
      dragStartYRef.current = null;
      enterEditModeWithSnapshot();
      showToast('Режим настройки экрана');
    }, 460);
  };

  const handleSwipeMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (dragStartYRef.current === null) return;
    const dy = dragStartYRef.current - e.clientY;
    if (Math.abs(dy) > 8) cancelLongPress();

    const nowT = performance.now();
    const dt = Math.max(1, nowT - lastMoveRef.current.t);
    const instVy = (lastMoveRef.current.y - e.clientY) / (dt / 1000);
    // Low-pass filter instantaneous pointer velocity for smooth momentum handoff
    const vy = lastMoveRef.current.vy * 0.45 + instVy * 0.55;
    lastMoveRef.current = { y: e.clientY, t: nowT, vy };

    // Elastic rubber-band resistance when pulling downward past LOCKED (dy < 0)
    const progress =
      dy >= 0 ? Math.min(1, dy / 280) : -Math.tanh(-dy / 180) * 0.085;
    unlockMv.set(progress);
  };

  const handleSwipeEnd = () => {
    cancelLongPress();
    if (dragStartYRef.current === null) return;
    dragStartYRef.current = null;

    const progress = unlockMv.get();
    const vy = lastMoveRef.current.vy;
    const shouldUnlock = vy > 480 || progress > 0.34;

    if (shouldUnlock) {
      if (config.authMethod === 'none') {
        swipeVelocityRef.current = Math.min(7, Math.max(1.0, vy / 260));
        onStateChange('UNLOCKING');
      } else {
        requestUnlockFlow();
      }
    } else {
      // Incomplete swipe rebounds elastically back to LOCKED
      animate(unlockMv, 0, {
        type: 'spring',
        stiffness: config.stiffness,
        damping: config.damping,
        velocity: Math.max(-3, Math.min(0, vy / 320)),
      });
    }
  };

  const displayNow = useMemo(
    () => new Date(now.getTime() + minuteOffset * 60_000),
    [now, minuteOffset]
  );
  const timeString = displayNow.toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
  const [hoursStr, minsStr] = timeString.split(':');
  const dateString = displayNow.toLocaleDateString('ru-RU', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  });

  const activeFontSpec =
    CLOCK_FONT_FAMILIES.find((f) => f.id === config.clockFont) ?? CLOCK_FONT_FAMILIES[0];

  // Smart Depth Occlusion Guard: limits bottom mask overlap to <= 25-30% of digits
  const occlusionLiftPx =
    config.autoOcclusionGuard &&
    config.depthEnabled &&
    config.clockBehindSubject &&
    config.depthTopCutoff < 0.24
      ? Math.round((0.24 - config.depthTopCutoff) * 48)
      : 0;
  const effectiveStretchY =
    config.autoOcclusionGuard &&
    config.depthEnabled &&
    config.clockBehindSubject &&
    config.depthTopCutoff < 0.22 &&
    config.clockStretchY > 1.24
      ? 1.24
      : config.clockStretchY;

  // GPU-only vertical framing spring for clock offset + occlusion guard (zero layout margin reflow)
  const targetClockFrameY = config.clockOffsetY - occlusionLiftPx;
  const clockFrameTargetMv = useMotionValue(targetClockFrameY);
  const clockFrameSpringY = useSpring(clockFrameTargetMv, {
    stiffness: config.stiffness,
    damping: config.damping,
  });
  useEffect(() => {
    clockFrameTargetMv.set(targetClockFrameY);
  }, [targetClockFrameY, clockFrameTargetMv]);
  const clockTotalY = useTransform(
    [clockParallaxY, clockFrameSpringY],
    ([py, fy]: number[]) => py + fy
  );

  const activeProfileIdx = profiles.findIndex((p) => p.id === config.activeProfileId);
  const LeftShortcutIcon = getShortcutIcon(config.leftShortcut);
  const RightShortcutIcon = getShortcutIcon(config.rightShortcut);

  const toggleWidget = (wId: WidgetId) => {
    const exists = config.widgets.includes(wId);
    if (exists) {
      onConfigChange({ widgets: config.widgets.filter((id) => id !== wId) });
    } else {
      const next = [...config.widgets, wId].slice(-2);
      onConfigChange({ widgets: next });
    }
  };

  // Adaptive contrast rules based on measured background luminance
  const statusBarDarkInk =
    screenOn && config.adaptiveContrast && lumStats.topLuminance > 0.62 && shellState !== 'HOME_PLACEHOLDER';
  const brightClockBackdrop = config.adaptiveContrast && lumStats.clockLuminance > 0.58;
  const brightWidgetBackdrop = config.adaptiveContrast && lumStats.widgetLuminance > 0.56;

  const clockZClass =
    config.depthEnabled && config.clockBehindSubject ? 'z-20' : 'z-35';
  const subjectMaskZClass = 'z-30';

  const rimLightStyle = getUnifiedSurfaceStyle({
    material: config.clockMaterial,
    accentColor: effectiveAccentColor,
    brightBackdrop: brightWidgetBackdrop,
    calmReadingLight: config.calmReadingLight,
  });

  const launcherTileStyle = getUnifiedSurfaceStyle({
    material: config.clockMaterial,
    accentColor: effectiveAccentColor,
    brightBackdrop: false,
    calmReadingLight: config.calmReadingLight,
  });

  const activeMaterialSpec =
    CLOCK_MATERIALS.find((m) => m.id === config.clockMaterial) ?? CLOCK_MATERIALS[0];

  const compositionalHalos = useMemo(
    () =>
      getCompositionalLightPoints(
        config.frameOverlay,
        effectiveAccentColor,
        effectiveSpecularColor,
        config.calmReadingLight
      ),
    [config.frameOverlay, effectiveAccentColor, effectiveSpecularColor, config.calmReadingLight]
  );

  return (
    <div className="flex flex-col items-center select-none w-full">
      {/* Compact Top Utility Strip above Phone */}
      <div className="w-full max-w-[348px] flex items-center justify-between gap-1.5 mb-2.5 px-1">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={togglePowerScreen}
            className={`px-2.5 py-1 rounded-lg text-xs font-medium flex items-center gap-1.5 border transition-colors cursor-pointer whitespace-nowrap ${
              screenOn
                ? 'bg-white/6 hover:bg-white/12 border-white/10 text-slate-200'
                : 'bg-amber-500/20 border-amber-400/60 text-amber-300'
            }`}
          >
            <Power className="w-3.5 h-3.5" />
            <span>{screenOn ? 'Погасить' : 'Разбудить'}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              onConfigChange({ powerSaveMode: !config.powerSaveMode });
              showToast(
                !config.powerSaveMode
                  ? 'Эко-режим: параллакс отключён, макс. плавность'
                  : 'Полные эффекты света включены'
              );
            }}
            className={`px-2 py-1 rounded-lg text-xs font-medium flex items-center gap-1 border transition-colors cursor-pointer whitespace-nowrap ${
              config.powerSaveMode
                ? 'bg-emerald-500/20 border-emerald-400/60 text-emerald-300'
                : 'bg-white/6 hover:bg-white/12 border-white/10 text-slate-300'
            }`}
            title="Экономия энергии и максимум кадров"
          >
            <Zap className="w-3.5 h-3.5" />
            <span>{config.powerSaveMode ? 'Эко' : '120Hz'}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              onConfigChange({ calmReadingLight: !config.calmReadingLight });
              showToast(
                !config.calmReadingLight
                  ? 'Спокойный свет: мягкие блики для чтения и ночи'
                  : 'Обычная яркость бликов'
              );
            }}
            className={`px-2 py-1 rounded-lg text-xs font-medium flex items-center gap-1 border transition-colors cursor-pointer whitespace-nowrap ${
              config.calmReadingLight
                ? 'bg-indigo-500/25 border-indigo-400/60 text-indigo-200'
                : 'bg-white/6 hover:bg-white/12 border-white/10 text-slate-300'
            }`}
            title="Приглушить яркие световые точки и переливы"
          >
            <Moon className="w-3.5 h-3.5" />
            <span>{config.calmReadingLight ? 'Спокойно' : 'Свет'}</span>
          </button>
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => {
              onSafeReset();
              showToast('Безопасный сброс: настройки по умолчанию');
            }}
            className="p-1.5 rounded-lg bg-white/6 hover:bg-white/12 text-slate-300 hover:text-amber-300 transition-colors cursor-pointer"
            title="Экстренный безопасный сброс"
            aria-label="Безопасный сброс"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>

          <button
            type="button"
            onClick={onToggleFullscreen}
            className="p-1.5 rounded-lg bg-white/6 hover:bg-white/12 text-slate-300 hover:text-white transition-colors cursor-pointer"
            title={fullscreen ? 'Свернуть' : 'Открыть экран крупнее'}
            aria-label={fullscreen ? 'Свернуть' : 'Открыть экран крупнее'}
          >
            {fullscreen ? (
              <Minimize2 className="w-3.5 h-3.5" />
            ) : (
              <Maximize2 className="w-3.5 h-3.5" />
            )}
          </button>
        </div>
      </div>

      {/* Hardware Device Frame */}
      <div
        ref={phoneRef}
        onPointerMove={handlePointerMoveDevice}
        onPointerLeave={handlePointerLeaveDevice}
        className="relative transition-transform duration-500 ease-out"
        style={{
          perspective: '1200px',
          transform: config.explodedView
            ? 'perspective(1200px) rotateY(-22deg) rotateX(10deg) scale(0.9)'
            : fullscreen
              ? 'perspective(1200px) scale(1.06)'
              : 'perspective(1200px) scale(1)',
          transformStyle: 'preserve-3d',
        }}
      >
        <div
          className="relative w-[340px] h-[704px] rounded-[46px] p-[9px] bg-[#161922] border border-white/15 shadow-[0_32px_90px_rgba(0,0,0,0.75)]"
          style={{ transformStyle: 'preserve-3d' }}
        >
          {/* Interactive Right-Edge Hardware Power Button (Wake / Sleep) */}
          <button
            type="button"
            onClick={togglePowerScreen}
            title="Кнопка питания (Wake / Sleep)"
            aria-label="Кнопка питания"
            className="absolute -right-[5px] top-[154px] w-[5px] h-[62px] rounded-r bg-white/30 hover:bg-amber-400 transition-colors cursor-pointer"
          />
          <div className="absolute -left-[3px] top-[132px] w-[3px] h-[44px] rounded-l bg-white/20" />
          <div className="absolute -left-[3px] top-[188px] w-[3px] h-[44px] rounded-l bg-white/20" />

          {/* UNIFIED ROOT CONTAINER */}
          <div
            onPointerDown={handleSwipeStart}
            onPointerMove={handleSwipeMove}
            onPointerUp={handleSwipeEnd}
            onPointerCancel={handleSwipeEnd}
            className="relative w-full h-full rounded-[38px] overflow-hidden bg-[#050609] touch-none"
            style={{ transformStyle: config.explodedView ? 'preserve-3d' : 'flat' }}
          >
            {/* ================= LAYER 1: SHARED WALLPAPER, HOTSPOTS, GRAIN, FRAMES ================= */}
            <motion.div
              className="absolute inset-0 z-10 pointer-events-none"
              style={{
                scale: layer1Scale,
                opacity: layer1Opacity,
                x: layer1ParallaxX,
                y: layer1ParallaxY,
                willChange: 'transform, opacity',
                contain: 'layout paint',
                transform: config.explodedView ? 'translateZ(-24px)' : undefined,
              }}
            >
              {!wallpaperFailed ? (
                <>
                  <img
                    src={activeImageUrl}
                    alt={activePreset.title}
                    referrerPolicy="no-referrer"
                    onError={() => setWallpaperFailed(true)}
                    className="w-full h-full object-cover"
                  />
                  {blurredWallpaperUrl && (
                    <motion.img
                      src={blurredWallpaperUrl}
                      alt=""
                      aria-hidden="true"
                      className="absolute inset-0 w-full h-full object-cover pointer-events-none"
                      style={{
                        opacity: blurCrossfadeOpacity,
                        willChange: 'opacity',
                      }}
                    />
                  )}
                </>
              ) : (
                <div
                  className="w-full h-full flex items-center justify-center"
                  style={{
                    background:
                      'radial-gradient(circle at 50% 30%, #2B3648 0%, #0E121B 75%)',
                  }}
                >
                  <span className="text-xs text-slate-400">Обои</span>
                </div>
              )}

              {/* Specular Light Hotspots + Time-of-Day + Calm Reading Dim */}
              <div
                className="absolute inset-0 pointer-events-none transition-opacity duration-300"
                style={{ background: moodTheme.tintGradient }}
              />
              {(moodTheme.dimOverlayOpacity > 0 || config.calmReadingLight) && (
                <div
                  className="absolute inset-0 pointer-events-none bg-[#05070D]"
                  style={{
                    opacity: Math.min(
                      0.55,
                      moodTheme.dimOverlayOpacity + (config.calmReadingLight ? 0.22 : 0)
                    ),
                  }}
                />
              )}

              {/* Compositional Guiding Light Points & Halos (Top Edge, Crest, Layer Seam) */}
              {compositionalHalos.map((halo) => (
                <motion.div
                  key={halo.id}
                  className="absolute rounded-full pointer-events-none"
                  style={{
                    ...halo.style,
                    x: specularX,
                    y: specularY,
                    scale: hotspotScale,
                    opacity: hotspotAlpha,
                    willChange: 'transform, opacity',
                  }}
                />
              ))}

              {/* Geometric Frame Aperture (Arch / Sphere / Wave) with Specular Rim Light */}
              {config.frameOverlay !== 'none' && (
                <svg
                  viewBox="0 0 340 704"
                  className="absolute inset-0 w-full h-full pointer-events-none"
                  preserveAspectRatio="none"
                >
                  <defs>
                    <linearGradient id="rimStroke" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="rgba(255,255,255,0.52)" />
                      <stop offset="48%" stopColor="rgba(255,255,255,0.10)" />
                      <stop offset="100%" stopColor="rgba(255,255,255,0.34)" />
                    </linearGradient>
                  </defs>
                  {config.frameOverlay === 'arch' && (
                    <>
                      <path
                        d="M 0,0 L 340,0 L 340,704 L 0,704 Z M 30,664 L 30,220 A 140,140 0 0,1 310,220 L 310,664 Z"
                        fill="rgba(5, 7, 11, 0.54)"
                        fillRule="evenodd"
                      />
                      <path
                        d="M 30,664 L 30,220 A 140,140 0 0,1 310,220 L 310,664 Z"
                        fill="none"
                        stroke="url(#rimStroke)"
                        strokeWidth="1.25"
                      />
                    </>
                  )}
                  {config.frameOverlay === 'sphere' && (
                    <>
                      <path
                        d="M 0,0 L 340,0 L 340,704 L 0,704 Z M 170,74 A 150,150 0 1,0 170,374 A 150,150 0 1,0 170,74 Z"
                        fill="rgba(5, 7, 11, 0.44)"
                        fillRule="evenodd"
                      />
                      <circle
                        cx="170"
                        cy="224"
                        r="150"
                        fill="none"
                        stroke="url(#rimStroke)"
                        strokeWidth="1.25"
                      />
                    </>
                  )}
                  {config.frameOverlay === 'wave' && (
                    <>
                      <path
                        d="M 0,430 C 90,375 230,490 340,415 L 340,704 L 0,704 Z"
                        fill="rgba(7, 10, 16, 0.46)"
                      />
                      <path
                        d="M 0,430 C 90,375 230,490 340,415"
                        fill="none"
                        stroke="url(#rimStroke)"
                        strokeWidth="1.35"
                      />
                    </>
                  )}
                </svg>
              )}

              {/* Pre-baked Micro-Grain Matte Texture */}
              {config.microGrain && grainUrl && (
                <div
                  className="absolute inset-0 pointer-events-none opacity-45 mix-blend-overlay"
                  style={{
                    backgroundImage: `url(${grainUrl})`,
                    backgroundRepeat: 'repeat',
                  }}
                />
              )}

              {/* Adaptive Top Scrim + Bottom Contrast Scrim */}
              <motion.div
                className="absolute inset-0 bg-gradient-to-b from-black/45 via-black/15 to-black/75"
                style={{ opacity: scrimOpacity }}
              />
              {/* Seamless Depth Subject Continuity into Future Home Launcher */}
              {config.depthEnabled && depthMaskUrl && (
                <motion.img
                  src={depthMaskUrl}
                  alt=""
                  aria-hidden="true"
                  className="absolute inset-0 w-full h-full object-cover pointer-events-none"
                  style={{ opacity: homeDepthOpacity, willChange: 'opacity' }}
                />
              )}
            </motion.div>

            {/* ================= HOME_PLACEHOLDER (LAUNCHER IN SAME ROOT, UNIFIED MATERIAL LANGUAGE) ================= */}
            <motion.div
              className="absolute inset-0 z-20 flex flex-col justify-between px-5 pt-12 pb-6"
              style={{
                opacity: homeOpacity,
                scale: homeScale,
                y: homeY,
                willChange: 'transform, opacity',
                contain: 'layout paint',
                pointerEvents: shellState === 'HOME_PLACEHOLDER' && screenOn ? 'auto' : 'none',
              }}
            >
              <div>
                <div className="flex items-center justify-between mb-5 px-1">
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-white/75 flex items-center gap-1.5 truncate">
                      <span>{dateString}</span>
                      <span aria-hidden="true">·</span>
                      <span>{moodTheme.label}</span>
                      <span aria-hidden="true">·</span>
                      <span className="text-amber-300/90">{activeMaterialSpec.name}</span>
                    </p>
                    <p className="text-lg font-semibold text-white tracking-tight truncate">
                      19° Ясно · {profiles[activeProfileIdx]?.name ?? 'Лаунчер'}
                    </p>
                  </div>
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.92 }}
                    onClick={() => onStateChange('LOCKED')}
                    style={launcherTileStyle}
                    className="min-h-[42px] px-3 rounded-xl text-xs font-medium text-white flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <Lock className="w-3.5 h-3.5" />
                    <span>Заблокировать</span>
                  </motion.button>
                </div>

                {/* Launcher App Grid inheriting unified lockscreen material & rim highlights */}
                <div className="grid grid-cols-4 gap-y-5 gap-x-3">
                  {LAUNCHER_APPS.map((app) => {
                    const Icon = app.icon;
                    return (
                      <motion.button
                        key={app.id}
                        type="button"
                        whileTap={{ scale: 0.9 }}
                        onClick={() => showToast(`Открыто: ${app.label}`)}
                        className="flex flex-col items-center gap-1.5 group cursor-pointer"
                      >
                        <div
                          className="w-[54px] h-[54px] rounded-[18px] flex items-center justify-center transition-transform duration-150 group-hover:scale-105"
                          style={launcherTileStyle}
                        >
                          <Icon className="w-5 h-5 text-white/92" />
                        </div>
                        <span className="text-[11px] font-medium text-white/85 truncate max-w-[60px]">
                          {app.label}
                        </span>
                      </motion.button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-3">
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.98 }}
                  onClick={() => showToast('Поиск лаунчера привязан к стилю: ' + activeMaterialSpec.name)}
                  style={launcherTileStyle}
                  className="w-full h-11 rounded-2xl px-4 flex items-center justify-between text-xs text-white/80 transition-colors cursor-pointer"
                >
                  <span className="flex items-center gap-2">
                    <Search className="w-3.5 h-3.5 text-white/65" />
                    <span>Поиск · {activeMaterialSpec.name}</span>
                  </span>
                  <span className="font-mono text-[10px] text-white/45">HOME</span>
                </motion.button>

                <div
                  style={launcherTileStyle}
                  className="grid grid-cols-4 gap-3 p-2.5 rounded-[24px]"
                >
                  {[
                    { label: 'Телефон', icon: Compass },
                    { label: 'Медиа', icon: Music },
                    { label: 'Камера', icon: Camera },
                    { label: 'Настройки', icon: Settings },
                  ].map((dockItem) => {
                    const DockIcon = dockItem.icon;
                    return (
                      <motion.button
                        key={dockItem.label}
                        type="button"
                        whileTap={{ scale: 0.9 }}
                        onClick={() => showToast(`${dockItem.label}`)}
                        className="h-12 rounded-2xl flex items-center justify-center cursor-pointer"
                        style={launcherTileStyle}
                        aria-label={dockItem.label}
                      >
                        <DockIcon className="w-5 h-5 text-white/92" />
                      </motion.button>
                    );
                  })}
                </div>
              </div>
            </motion.div>

            {/* ================= LOCKSCREEN SURFACE (LAYERS 2, 3, 4) ================= */}
            <motion.div
              className="absolute inset-0 z-20"
              style={{
                scale: lockContainerScale,
                y: lockContainerY,
                opacity: lockContainerOpacity,
                willChange: 'transform, opacity',
                contain: 'layout paint',
                pointerEvents:
                  shellState === 'HOME_PLACEHOLDER' || !screenOn ? 'none' : 'auto',
                transformStyle: config.explodedView ? 'preserve-3d' : 'flat',
              }}
            >
              {/* Edit Mode Profile Switcher Strip */}
              {shellState === 'EDIT_MODE' && (
                <div className="absolute top-11 inset-x-3 z-50 flex items-center justify-between px-2">
                  <button
                    type="button"
                    onClick={() => {
                      const prev =
                        (activeProfileIdx - 1 + profiles.length) % profiles.length;
                      onSelectProfile(profiles[prev].id);
                    }}
                    style={rimLightStyle}
                    className="w-8 h-8 rounded-full bg-black/55 flex items-center justify-center text-white cursor-pointer"
                    aria-label="Предыдущий экран"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <div
                    style={rimLightStyle}
                    className="text-[11px] font-medium text-white bg-black/55 px-3 py-1 rounded-full"
                  >
                    {profiles[activeProfileIdx]?.name ?? 'Экран 1'}
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      const next = (activeProfileIdx + 1) % profiles.length;
                      onSelectProfile(profiles[next].id);
                    }}
                    style={rimLightStyle}
                    className="w-8 h-8 rounded-full bg-black/55 flex items-center justify-center text-white cursor-pointer"
                    aria-label="Следующий экран"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              )}

              {/* LAYER 2: EXPRESSIVE 3-AXIS CLOCK + QUICK FRAMING (Drag vertical position + Corner Scale/Stretch) */}
              <motion.div
                className={`absolute top-[56px] inset-x-0 ${clockZClass} flex flex-col items-center ${
                  shellState === 'EDIT_MODE' ? 'pointer-events-auto' : 'pointer-events-none'
                }`}
                style={{
                  x: clockParallaxX,
                  y: clockTotalY,
                  transformOrigin: '50% 0%',
                  scaleX: config.clockScale,
                  scaleY: config.clockScale * effectiveStretchY,
                  willChange: 'transform, opacity',
                  contain: 'layout paint',
                  transform: config.explodedView ? 'translateZ(30px)' : undefined,
                }}
              >
                <div className="relative flex flex-col items-center">
                  <button
                    type="button"
                    onPointerDown={(e) => {
                      if (shellState !== 'EDIT_MODE') return;
                      e.stopPropagation();
                      e.currentTarget.setPointerCapture(e.pointerId);
                      clockMoveDragRef.current = {
                        startY: e.clientY,
                        startOffsetY: config.clockOffsetY,
                        moved: false,
                      };
                    }}
                    onPointerMove={(e) => {
                      if (!clockMoveDragRef.current) return;
                      const dy = e.clientY - clockMoveDragRef.current.startY;
                      if (Math.abs(dy) > 4) clockMoveDragRef.current.moved = true;
                      const nextOffset = Math.max(
                        -24,
                        Math.min(54, Math.round(clockMoveDragRef.current.startOffsetY + dy))
                      );
                      onConfigChange({ clockOffsetY: nextOffset });
                    }}
                    onPointerUp={() => {
                      if (clockMoveDragRef.current && !clockMoveDragRef.current.moved) {
                        setEditTarget('clock');
                      }
                      clockMoveDragRef.current = null;
                    }}
                    onPointerCancel={() => {
                      clockMoveDragRef.current = null;
                    }}
                    onClick={() => {
                      if (shellState === 'EDIT_MODE') setEditTarget('clock');
                    }}
                    className={`flex flex-col items-center rounded-2xl px-4 py-1 transition-colors touch-none ${
                      shellState === 'EDIT_MODE'
                        ? 'ring-1 ring-amber-400/80 bg-black/22 cursor-grab active:cursor-grabbing'
                        : 'cursor-default'
                    }`}
                  >
                    <div
                      className="flex items-center gap-2 text-[13px] font-medium tracking-wide mb-0.5"
                      style={{
                        color: brightClockBackdrop ? '#0F172A' : 'rgba(255,255,255,0.92)',
                        textShadow: brightClockBackdrop
                          ? '0 1px 6px rgba(255,255,255,0.55)'
                          : '0 2px 6px rgba(0,0,0,0.45)',
                      }}
                    >
                      <span>{dateString}</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">19°C</span>
                      {config.dndEnabled && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="inline-flex items-center gap-1 text-indigo-300">
                            <Moon className="w-3 h-3" />
                            <span>Тихо</span>
                          </span>
                        </>
                      )}
                      {timerSecLeft !== null && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono tabular-nums text-amber-300">
                            {Math.floor(timerSecLeft / 60)}:{String(timerSecLeft % 60).padStart(2, '0')}
                          </span>
                        </>
                      )}
                    </div>

                    {(() => {
                      const isStacked = config.clockVariant === 'stacked-editorial';
                      const fontSizePx = isStacked ? 72 : 88;
                      const lineHeightVal = isStacked ? 0.82 : 0.88;
                      const mat = config.clockMaterial;

                      // Compute two-pass fill & rim styles cleanly without heavy backdrop blur
                      let fillBackground = `linear-gradient(180deg, #FFFFFF 0%, ${effectiveClockColor} 60%, rgba(255,255,255,0.75) 100%)`;
                      let strokeCss = '0px transparent';
                      let shadowColor = brightClockBackdrop
                        ? 'rgba(255,255,255,0.28)'
                        : 'rgba(0,0,0,0.28)';

                      if (mat === 'liquid-glass') {
                        fillBackground =
                          'linear-gradient(180deg, rgba(255,255,255,0.34) 0%, rgba(255,255,255,0.14) 55%, rgba(255,255,255,0.22) 100%)';
                        strokeCss = `1.35px ${brightClockBackdrop ? 'rgba(15,23,42,0.55)' : 'rgba(255,255,255,0.76)'}`;
                      } else if (mat === 'frosted-satin') {
                        fillBackground = brightClockBackdrop
                          ? 'linear-gradient(180deg, rgba(15,23,42,0.92) 0%, rgba(30,41,59,0.82) 100%)'
                          : `linear-gradient(180deg, rgba(248,250,252,0.92) 0%, ${effectiveClockColor}D8 100%)`;
                        strokeCss = '0.8px rgba(255,255,255,0.32)';
                      } else if (mat === 'brushed-chrome') {
                        fillBackground = `linear-gradient(142deg, #FFFFFF 0%, #94A3B8 24%, #FFFFFF 46%, #334155 66%, ${effectiveClockColor} 88%, #FFFFFF 100%)`;
                        strokeCss = '0.9px rgba(255,255,255,0.55)';
                      } else if (mat === 'ghost-rim') {
                        fillBackground = 'linear-gradient(180deg, rgba(255,255,255,0.06) 0%, rgba(255,255,255,0.02) 100%)';
                        strokeCss = `1.6px ${effectiveClockColor}`;
                        shadowColor = 'rgba(0,0,0,0.14)';
                      } else {
                        fillBackground = brightClockBackdrop
                          ? 'linear-gradient(180deg, #0F172A 0%, #1E293B 68%, rgba(15,23,42,0.85) 100%)'
                          : `linear-gradient(180deg, #FFFFFF 0%, ${effectiveClockColor} 58%, rgba(255,255,255,0.8) 100%)`;
                      }

                      const baseTypoStyle: React.CSSProperties = {
                        fontFamily: activeFontSpec.cssFamily,
                        fontSize: `${fontSizePx}px`,
                        fontWeight:
                          config.clockVariant === 'mineral-light'
                            ? Math.min(400, activeFontSpec.weight)
                            : activeFontSpec.weight,
                        letterSpacing: activeFontSpec.letterSpacing,
                        lineHeight: lineHeightVal,
                      };

                      const renderAnimatedDigits = (text: string, isShadow: boolean) => (
                        <span className="inline-flex items-baseline justify-center">
                          {text.split('').map((ch, idx) => (
                            <span
                              key={`slot-${idx}`}
                              className="relative inline-flex justify-center overflow-hidden"
                              style={{ minWidth: ch === ':' ? '0.28em' : '0.56em' }}
                            >
                              <AnimatePresence mode="popLayout" initial={false}>
                                <motion.span
                                  key={`${idx}-${ch}`}
                                  initial={{ y: 16, opacity: 0 }}
                                  animate={{ y: 0, opacity: 1 }}
                                  exit={{ y: -16, opacity: 0 }}
                                  transition={{ type: 'spring', stiffness: 420, damping: 28 }}
                                  style={
                                    isShadow
                                      ? { color: shadowColor }
                                      : {
                                          backgroundImage: fillBackground,
                                          WebkitBackgroundClip: 'text',
                                          WebkitTextFillColor: 'transparent',
                                          WebkitTextStroke: strokeCss,
                                        }
                                  }
                                >
                                  {ch}
                                </motion.span>
                              </AnimatePresence>
                            </span>
                          ))}
                        </span>
                      );

                      return isStacked ? (
                        <div className="relative">
                          <div
                            aria-hidden="true"
                            className="absolute inset-0 translate-y-[3px] tabular-nums flex flex-col items-center select-none pointer-events-none"
                            style={baseTypoStyle}
                          >
                            {renderAnimatedDigits(hoursStr, true)}
                            {renderAnimatedDigits(minsStr, true)}
                          </div>
                          <div
                            className="relative tabular-nums flex flex-col items-center select-none"
                            style={baseTypoStyle}
                          >
                            {renderAnimatedDigits(hoursStr, false)}
                            {renderAnimatedDigits(minsStr, false)}
                          </div>
                        </div>
                      ) : (
                        <div className="relative">
                          <div
                            aria-hidden="true"
                            className="absolute inset-0 translate-y-[3px] tabular-nums select-none pointer-events-none"
                            style={baseTypoStyle}
                          >
                            {renderAnimatedDigits(timeString, true)}
                          </div>
                          <div
                            className="relative tabular-nums select-none"
                            style={baseTypoStyle}
                          >
                            {renderAnimatedDigits(timeString, false)}
                          </div>
                        </div>
                      );
                    })()}
                  </button>

                  {/* Corner Scale + Height Crop Grip (EDIT_MODE) */}
                  {shellState === 'EDIT_MODE' && (
                    <div
                      onPointerDown={(e) => {
                        e.stopPropagation();
                        e.currentTarget.setPointerCapture(e.pointerId);
                        clockCornerDragRef.current = {
                          startX: e.clientX,
                          startY: e.clientY,
                          startScale: config.clockScale,
                          startStretch: config.clockStretchY,
                        };
                      }}
                      onPointerMove={(e) => {
                        if (!clockCornerDragRef.current) return;
                        const dx = e.clientX - clockCornerDragRef.current.startX;
                        const dy = e.clientY - clockCornerDragRef.current.startY;
                        const nextScale = Math.max(
                          0.75,
                          Math.min(1.25, clockCornerDragRef.current.startScale + dx / 180)
                        );
                        const nextStretch = Math.max(
                          0.85,
                          Math.min(1.45, clockCornerDragRef.current.startStretch + dy / 150)
                        );
                        onConfigChange({
                          clockScale: Number(nextScale.toFixed(2)),
                          clockStretchY: Number(nextStretch.toFixed(2)),
                        });
                      }}
                      onPointerUp={() => {
                        clockCornerDragRef.current = null;
                      }}
                      onPointerCancel={() => {
                        clockCornerDragRef.current = null;
                      }}
                      className="absolute -bottom-2 -right-2 w-6 h-6 rounded-full bg-white text-slate-950 border-2 border-amber-500 flex items-center justify-center text-[10px] font-bold shadow-lg cursor-nwse-resize touch-none"
                      title="Уголок масштаба и высоты часов"
                    >
                      ⤢
                    </div>
                  )}
                </div>

                {/* Direct Finger-Drag Clock Height Stretch Handle + Vertical Frame Pill in EDIT_MODE */}
                {shellState === 'EDIT_MODE' && (
                  <div className="mt-1.5 flex items-center gap-1.5">
                    <div
                      onPointerDown={(e) => {
                        e.stopPropagation();
                        e.currentTarget.setPointerCapture(e.pointerId);
                        clockStretchDragRef.current = {
                          startY: e.clientY,
                          startStretch: config.clockStretchY,
                        };
                      }}
                      onPointerMove={(e) => {
                        if (!clockStretchDragRef.current) return;
                        const dy = e.clientY - clockStretchDragRef.current.startY;
                        const nextStretch = Math.max(
                          0.85,
                          Math.min(1.45, clockStretchDragRef.current.startStretch + dy / 140)
                        );
                        onConfigChange({ clockStretchY: Number(nextStretch.toFixed(2)) });
                      }}
                      onPointerUp={() => {
                        clockStretchDragRef.current = null;
                      }}
                      onPointerCancel={() => {
                        clockStretchDragRef.current = null;
                      }}
                      style={rimLightStyle}
                      className="px-2.5 py-0.5 rounded-full bg-amber-500 text-slate-950 text-[10px] font-semibold cursor-ns-resize shadow-lg touch-none"
                      title="Потяните вверх или вниз, чтобы растянуть высоту цифр"
                    >
                      ↕ Высота {effectiveStretchY.toFixed(2)}x
                    </div>
                    <span className="px-2 py-0.5 rounded-full bg-black/55 border border-white/15 text-[10px] text-white/80 font-mono tabular-nums">
                      Y {config.clockOffsetY > 0 ? `+${config.clockOffsetY}` : config.clockOffsetY}px
                    </span>
                  </div>
                )}
              </motion.div>

              {/* LAYER 3: DEPTH FOREGROUND SUBJECT MASK */}
              {config.depthEnabled && depthMaskUrl && (
                <motion.div
                  className={`absolute inset-0 ${subjectMaskZClass} pointer-events-none`}
                  style={{
                    scale: 1.07,
                    x: layer3ParallaxX,
                    y: layer3ParallaxY,
                    willChange: 'transform',
                    contain: 'layout paint',
                    transform: config.explodedView ? 'translateZ(68px)' : undefined,
                  }}
                >
                  <img
                    src={depthMaskUrl}
                    alt=""
                    aria-hidden="true"
                    className="w-full h-full object-cover"
                  />
                </motion.div>
              )}

              {/* LAYER 4: WIDGETS + MINI-PLAYER + SMART NOTIFICATIONS + CONTEXTUAL QUICK ACTIONS */}
              <motion.div
                className="absolute inset-x-0 top-[188px] bottom-0 z-40 flex flex-col justify-between px-4 pb-6 pointer-events-auto"
                style={{
                  willChange: 'transform',
                  contain: 'layout paint',
                  transform: config.explodedView ? 'translateZ(105px)' : undefined,
                }}
              >
                <motion.div
                  style={{ y: widgetSpringY, willChange: 'transform' }}
                  className="space-y-2"
                >
                  {/* Compact Widgets Row */}
                  <div
                    onClick={() => {
                      if (shellState === 'EDIT_MODE') setEditTarget('widgets');
                    }}
                    className={`grid grid-cols-2 gap-2 rounded-2xl transition-colors ${
                      shellState === 'EDIT_MODE'
                        ? 'p-1 ring-1 ring-amber-400/75 bg-black/20 cursor-pointer'
                        : ''
                    }`}
                  >
                    {config.widgets.length === 0 ? (
                      <div className="col-span-2 rounded-2xl border border-dashed border-white/25 py-2 text-center text-[11px] text-white/75">
                        {shellState === 'EDIT_MODE' ? '+ Добавить виджеты' : ''}
                      </div>
                    ) : (
                      config.widgets.map((wId) => {
                        const info =
                          WIDGET_CATALOG.find((w) => w.id === wId) ?? WIDGET_CATALOG[0];
                        const WIcon = getWidgetIcon(wId);
                        return (
                          <div
                            key={wId}
                            style={{
                              backgroundColor: brightWidgetBackdrop
                                ? 'rgba(13, 16, 24, 0.88)'
                                : 'rgba(15, 19, 28, 0.74)',
                              ...rimLightStyle,
                            }}
                            className="relative overflow-hidden rounded-2xl px-3 py-2 flex items-center justify-between shadow-lg"
                          >
                            {config.microGrain && !config.powerSaveMode && grainUrl && (
                              <div
                                className="absolute inset-0 pointer-events-none opacity-30"
                                style={{ backgroundImage: `url(${grainUrl})` }}
                              />
                            )}
                            <div className="relative min-w-0">
                              <p className="text-[10px] text-white/65">{info.sampleTitle}</p>
                              <p className="text-[11px] font-semibold text-white truncate tabular-nums">
                                {info.sampleValue}
                              </p>
                            </div>
                            <WIcon
                              className="relative w-3.5 h-3.5 shrink-0"
                              style={{ color: effectiveAccentColor }}
                            />
                          </div>
                        );
                      })
                    )}
                  </div>

                  {/* Mini-Player with Cover Color Spill (No heavy blur) */}
                  {config.showMiniPlayer && shellState !== 'EDIT_MODE' && (
                    <motion.div
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      style={{
                        background: `linear-gradient(115deg, ${currentTrack.coverFrom}D8 0%, rgba(13, 17, 26, 0.86) 62%, ${currentTrack.coverTo}EE 100%)`,
                        ...rimLightStyle,
                      }}
                      className="relative overflow-hidden rounded-2xl px-3 py-2 shadow-lg"
                    >
                      <div className="flex items-center justify-between gap-2.5">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div
                            className="w-8 h-8 rounded-xl shrink-0 flex items-center justify-center border border-white/20 shadow-inner"
                            style={{
                              background: `linear-gradient(135deg, ${currentTrack.coverFrom}, ${currentTrack.coverTo})`,
                            }}
                          >
                            <Music className="w-3.5 h-3.5 text-white/90" />
                          </div>
                          <div className="min-w-0">
                            <p className="text-[11px] font-semibold text-white truncate">
                              {currentTrack.title}
                            </p>
                            <p className="text-[10px] text-white/65 truncate">
                              {currentTrack.artist}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-1 shrink-0">
                          <motion.button
                            type="button"
                            whileTap={{ scale: 0.88 }}
                            onClick={() => {
                              setTrackIndex((i) => (i - 1 + SAMPLE_TRACKS.length) % SAMPLE_TRACKS.length);
                              setTrackProgress(0.08);
                            }}
                            className="w-7 h-7 rounded-lg hover:bg-white/12 flex items-center justify-center text-white/85 cursor-pointer"
                            aria-label="Предыдущий трек"
                          >
                            <SkipBack className="w-3.5 h-3.5" />
                          </motion.button>
                          <motion.button
                            type="button"
                            whileTap={{ scale: 0.88 }}
                            onClick={() => setIsPlaying((p) => !p)}
                            className="w-7 h-7 rounded-lg bg-white/16 hover:bg-white/24 flex items-center justify-center text-white cursor-pointer"
                            aria-label={isPlaying ? 'Пауза' : 'Играть'}
                          >
                            {isPlaying ? (
                              <Pause className="w-3.5 h-3.5" />
                            ) : (
                              <Play className="w-3.5 h-3.5" />
                            )}
                          </motion.button>
                          <motion.button
                            type="button"
                            whileTap={{ scale: 0.88 }}
                            onClick={() => {
                              setTrackIndex((i) => (i + 1) % SAMPLE_TRACKS.length);
                              setTrackProgress(0.08);
                            }}
                            className="w-7 h-7 rounded-lg hover:bg-white/12 flex items-center justify-center text-white/85 cursor-pointer"
                            aria-label="Следующий трек"
                          >
                            <SkipForward className="w-3.5 h-3.5" />
                          </motion.button>
                        </div>
                      </div>
                      {/* GPU scaleX track bar */}
                      <div className="mt-1.5 h-[2px] w-full bg-white/15 rounded-full overflow-hidden">
                        <div
                          className="h-full origin-left rounded-full"
                          style={{
                            transform: `scaleX(${trackProgress})`,
                            backgroundColor: currentTrack.accentColor,
                          }}
                        />
                      </div>
                    </motion.div>
                  )}

                  {/* Compact Smart Notifications + Privacy & DND Header */}
                  {config.showNotifications && shellState !== 'EDIT_MODE' && (
                    (() => {
                      const visibleNotifications = notifications.filter(
                        (item) => config.notificationAppFilter?.[item.app] !== false
                      );
                      return (
                    <div className="space-y-1.5 pt-0.5">
                      <div className="flex items-center justify-between px-1 text-[10px] text-white/75">
                        <div className="flex items-center gap-1.5">
                          <span>Уведомления</span>
                          <span aria-hidden="true">·</span>
                          <span className="tabular-nums font-mono">{visibleNotifications.length}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          {visibleNotifications.length === 0 && (
                            <button
                              type="button"
                              onClick={() => setNotifications(SAMPLE_NOTIFICATIONS)}
                              className="px-1.5 py-0.5 rounded bg-white/10 hover:bg-white/20 text-[10px] text-white cursor-pointer"
                            >
                              Вернуть
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() =>
                              onConfigChange({ hideNotificationText: !config.hideNotificationText })
                            }
                            className={`px-1.5 py-0.5 rounded flex items-center gap-1 text-[10px] cursor-pointer transition-colors ${
                              config.hideNotificationText
                                ? 'bg-amber-500/20 text-amber-200'
                                : 'bg-white/8 text-white/75 hover:text-white'
                            }`}
                            title="Скрывать текст до разблокировки"
                          >
                            {config.hideNotificationText ? (
                              <EyeOff className="w-2.5 h-2.5" />
                            ) : (
                              <Eye className="w-2.5 h-2.5" />
                            )}
                            <span>{config.hideNotificationText ? 'Скрыто' : 'Текст'}</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => {
                              const nextDnd = !config.dndEnabled;
                              onConfigChange({ dndEnabled: nextDnd });
                              showToast(nextDnd ? 'Режим «Не беспокоить» включён' : 'Звук уведомлений включён');
                            }}
                            className={`px-1.5 py-0.5 rounded flex items-center gap-1 text-[10px] cursor-pointer transition-colors ${
                              config.dndEnabled
                                ? 'bg-indigo-500/30 text-indigo-200'
                                : 'bg-white/8 text-white/75 hover:text-white'
                            }`}
                            title="Режим тишины (Не беспокоить)"
                          >
                            {config.dndEnabled ? (
                              <BellOff className="w-2.5 h-2.5" />
                            ) : (
                              <Bell className="w-2.5 h-2.5" />
                            )}
                            <span>Тишина</span>
                          </button>
                        </div>
                      </div>

                      {config.dndEnabled ? (
                        <button
                          type="button"
                          onClick={() => onConfigChange({ dndEnabled: false })}
                          style={rimLightStyle}
                          className="w-full rounded-2xl bg-[#111524]/82 px-3 py-2 flex items-center justify-between text-[11px] text-indigo-200 cursor-pointer"
                        >
                          <span className="flex items-center gap-2">
                            <Moon className="w-3.5 h-3.5 text-indigo-300" />
                            <span>Режим тишины · {visibleNotifications.length} уведомл. без звука</span>
                          </span>
                          <span className="text-[10px] text-white/50">Выкл</span>
                        </button>
                      ) : (
                        <div className="space-y-1.5">
                          <AnimatePresence initial={false}>
                            {visibleNotifications.slice(0, 2).map((n) => {
                              const isExpanded = expandedNotifId === n.id;
                              return (
                                <motion.div
                                  key={n.id}
                                  layout
                                  initial={{ opacity: 0, y: 6 }}
                                  animate={{ opacity: 1, y: 0 }}
                                  exit={{ opacity: 0, x: 90 }}
                                  drag="x"
                                  dragConstraints={{ left: 0, right: 0 }}
                                  dragElastic={0.45}
                                  onDragEnd={(_, info) => {
                                    if (Math.abs(info.offset.x) > 72) {
                                      setNotifications((list) => list.filter((x) => x.id !== n.id));
                                    }
                                  }}
                                  onClick={() =>
                                    setExpandedNotifId((cur) => (cur === n.id ? null : n.id))
                                  }
                                  style={{
                                    backgroundColor: brightWidgetBackdrop
                                      ? 'rgba(13, 16, 24, 0.88)'
                                      : 'rgba(14, 18, 28, 0.78)',
                                    ...rimLightStyle,
                                  }}
                                  className="rounded-2xl px-3 py-2 cursor-pointer select-none shadow-md"
                                >
                                  <div className="flex items-center justify-between gap-2">
                                    <div className="flex items-center gap-2 min-w-0">
                                      <span
                                        className="w-2 h-2 rounded-full shrink-0"
                                        style={{ backgroundColor: n.accentColor }}
                                      />
                                      <span className="text-[11px] font-semibold text-white truncate">
                                        {n.app}
                                      </span>
                                      <span className="text-[10px] text-white/55 truncate">
                                        {config.hideNotificationText ? '' : `· ${n.sender}`}
                                      </span>
                                    </div>
                                    <div className="flex items-center gap-1.5 shrink-0">
                                      <span className="text-[10px] text-white/50 tabular-nums">
                                        {n.time}
                                      </span>
                                      <button
                                        type="button"
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          setNotifications((list) =>
                                            list.filter((x) => x.id !== n.id)
                                          );
                                        }}
                                        className="text-white/40 hover:text-white/85"
                                        aria-label="Смахнуть уведомление"
                                      >
                                        <X className="w-3 h-3" />
                                      </button>
                                    </div>
                                  </div>
                                  <p className="text-[11px] text-white/80 mt-0.5 leading-snug truncate">
                                    {config.hideNotificationText
                                      ? n.summary
                                      : isExpanded
                                        ? n.fullText
                                        : n.fullText}
                                  </p>
                                  {isExpanded && !config.hideNotificationText && (
                                    <p className="text-[10px] text-amber-300/90 mt-1">
                                      Нажмите или свайпните вправо, чтобы скрыть
                                    </p>
                                  )}
                                </motion.div>
                              );
                            })}
                          </AnimatePresence>
                          {visibleNotifications.length > 2 && (
                            <p className="text-[10px] text-center text-white/60">
                              + ещё {visibleNotifications.length - 2} свёрнуто
                            </p>
                          )}
                        </div>
                      )}
                    </div>
                      );
                    })()
                  )}
                </motion.div>

                {/* Bottom Quick Actions with tactile Spring Press & Rim Light */}
                <div className="flex flex-col items-center gap-2.5">
                  {shellState === 'LOCKED' && config.authMethod === 'biometric' && (
                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.9 }}
                      transition={{ type: 'spring', stiffness: 460, damping: 24 }}
                      onClick={() => setAuthGateOpen(true)}
                      style={rimLightStyle}
                      className="w-13 h-13 rounded-full bg-white/12 hover:bg-amber-500/20 flex items-center justify-center text-white cursor-pointer shadow-lg"
                      aria-label="Разблокировать отпечатком"
                    >
                      <Fingerprint className="w-6 h-6 text-amber-300" />
                    </motion.button>
                  )}

                  <div className="w-full flex items-center justify-between px-1">
                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.9 }}
                      transition={{ type: 'spring', stiffness: 460, damping: 24 }}
                      onClick={() => {
                        if (shellState === 'EDIT_MODE') {
                          setEditTarget('shortcuts');
                          return;
                        }
                        if (config.leftShortcut === 'flashlight') {
                          setTorchActive((v) => !v);
                          showToast(!torchActive ? 'Фонарик включён' : 'Фонарик выключен');
                        } else if (config.leftShortcut === 'timer') {
                          setTimerSecLeft((t) => (t === null ? 300 : null));
                          showToast(timerSecLeft === null ? 'Таймер запущен: 05:00' : 'Таймер остановлен');
                        } else if (config.leftShortcut === 'music') {
                          onConfigChange({ showMiniPlayer: true });
                          setIsPlaying((p) => !p);
                          showToast(!isPlaying ? 'Плеер: Играет' : 'Плеер: Пауза');
                        } else if (config.leftShortcut === 'mute') {
                          onConfigChange({ dndEnabled: !config.dndEnabled });
                          showToast(!config.dndEnabled ? 'Не беспокоить: Вкл' : 'Не беспокоить: Выкл');
                        } else {
                          const label = SHORTCUT_CATALOG.find(
                            (s) => s.id === config.leftShortcut
                          )?.label;
                          showToast(`Быстрый запуск: ${label}`);
                        }
                      }}
                      style={rimLightStyle}
                      className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-colors cursor-pointer ${
                        torchActive && config.leftShortcut === 'flashlight'
                          ? 'bg-amber-400 text-slate-950 shadow-[0_0_24px_rgba(251,191,36,0.45)]'
                          : shellState === 'EDIT_MODE'
                            ? 'bg-[#0F131C]/82 text-white ring-1 ring-amber-400/75'
                            : 'bg-[#0F131C]/74 text-white hover:bg-[#19202E]/88'
                      }`}
                      aria-label="Левая быстрая кнопка"
                    >
                      <LeftShortcutIcon className="w-5 h-5" />
                    </motion.button>

                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.92 }}
                      transition={{ type: 'spring', stiffness: 460, damping: 24 }}
                      onClick={() => {
                        if (shellState === 'EDIT_MODE') {
                          editSnapshotRef.current = null;
                          onStateChange('LOCKED');
                        } else {
                          enterEditModeWithSnapshot();
                        }
                      }}
                      style={rimLightStyle}
                      className="min-h-[44px] px-4 rounded-2xl bg-[#0F131C]/76 hover:bg-[#19202E]/88 text-xs font-medium text-white/95 flex items-center gap-2 cursor-pointer whitespace-nowrap"
                    >
                      <SlidersHorizontal
                        className="w-3.5 h-3.5"
                        style={{ color: effectiveAccentColor }}
                      />
                      <span>{shellState === 'EDIT_MODE' ? 'Готово' : 'Настроить'}</span>
                    </motion.button>

                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.9 }}
                      transition={{ type: 'spring', stiffness: 460, damping: 24 }}
                      onClick={() => {
                        if (shellState === 'EDIT_MODE') {
                          setEditTarget('shortcuts');
                          return;
                        }
                        if (config.rightShortcut === 'timer') {
                          setTimerSecLeft((t) => (t === null ? 300 : null));
                          showToast(timerSecLeft === null ? 'Таймер запущен: 05:00' : 'Таймер остановлен');
                        } else if (config.rightShortcut === 'music') {
                          onConfigChange({ showMiniPlayer: true });
                          setIsPlaying((p) => !p);
                          showToast(!isPlaying ? 'Плеер: Играет' : 'Плеер: Пауза');
                        } else if (config.rightShortcut === 'mute') {
                          onConfigChange({ dndEnabled: !config.dndEnabled });
                          showToast(!config.dndEnabled ? 'Не беспокоить: Вкл' : 'Не беспокоить: Выкл');
                        } else {
                          const label = SHORTCUT_CATALOG.find(
                            (s) => s.id === config.rightShortcut
                          )?.label;
                          showToast(`Быстрый запуск: ${label}`);
                        }
                      }}
                      style={rimLightStyle}
                      className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-colors cursor-pointer ${
                        shellState === 'EDIT_MODE'
                          ? 'bg-[#0F131C]/82 text-white ring-1 ring-amber-400/75'
                          : 'bg-[#0F131C]/74 hover:bg-[#19202E]/88 text-white'
                      }`}
                      aria-label="Правая быстрая кнопка"
                    >
                      <RightShortcutIcon className="w-5 h-5" />
                    </motion.button>
                  </div>

                  <button
                    type="button"
                    onClick={requestUnlockFlow}
                    className="group flex flex-col items-center gap-1.5 py-1 px-6 cursor-pointer"
                  >
                    <span className="text-[11px] font-medium text-white/80 group-hover:text-white transition-colors">
                      {config.authMethod === 'none'
                        ? 'Свайп вверх для входа'
                        : 'Свайп вверх · Защита включена'}
                    </span>
                    <span className="w-28 h-1 rounded-full bg-white/80 group-hover:bg-white transition-colors" />
                  </button>
                </div>
              </motion.div>
            </motion.div>

            {/* ================= WYSIWYG EDIT_MODE FLOATING SHEET (Cancel / Done / Add / Safe Reset) ================= */}
            {shellState === 'EDIT_MODE' && screenOn && (
              <motion.div
                initial={{ y: 120, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ type: 'spring', stiffness: 360, damping: 30 }}
                onPointerDown={(e) => e.stopPropagation()}
                style={rimLightStyle}
                className="absolute inset-x-2 bottom-2 z-50 rounded-[26px] bg-[#10131B]/95 p-3.5 shadow-2xl space-y-3"
              >
                <div className="flex items-center justify-between gap-1.5">
                  <button
                    type="button"
                    onClick={cancelEditMode}
                    className="px-2 py-1 rounded-lg bg-white/8 hover:bg-white/15 text-slate-300 text-[11px] font-medium cursor-pointer"
                  >
                    Отмена
                  </button>

                  <div className="flex items-center gap-0.5 bg-white/6 rounded-xl p-0.5 text-[11px]">
                    {(
                      [
                        { id: 'main', label: 'Обои' },
                        { id: 'clock', label: 'Часы' },
                        { id: 'widgets', label: 'Виджеты' },
                        { id: 'shortcuts', label: 'Кнопки' },
                      ] as const
                    ).map((t) => (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => setEditTarget(t.id)}
                        className={`px-2 py-1 rounded-lg transition-colors cursor-pointer ${
                          editTarget === t.id
                            ? 'bg-amber-500 text-slate-950 font-semibold'
                            : 'text-slate-300 hover:text-white'
                        }`}
                      >
                        {t.label}
                      </button>
                    ))}
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => {
                        onSafeReset();
                        onStateChange('LOCKED');
                        showToast('Безопасный сброс применён');
                      }}
                      className="p-1.5 rounded-lg bg-white/8 hover:bg-white/15 text-slate-300 hover:text-amber-300 cursor-pointer"
                      title="Безопасный сброс к стандарту"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        editSnapshotRef.current = null;
                        onStateChange('LOCKED');
                      }}
                      className="px-2.5 py-1 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 text-[11px] font-semibold cursor-pointer"
                    >
                      Готово
                    </button>
                  </div>
                </div>

                {/* Quick Depth Layer Button */}
                <div className="flex items-center justify-between gap-2 px-2.5 py-2 rounded-xl bg-white/5 border border-white/10">
                  <button
                    type="button"
                    onClick={() =>
                      onConfigChange({
                        depthEnabled: true,
                        clockBehindSubject: !config.clockBehindSubject,
                      })
                    }
                    className={`flex-1 py-1.5 px-2.5 rounded-lg text-[11px] font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                      config.depthEnabled && config.clockBehindSubject
                        ? 'bg-amber-500 text-slate-950'
                        : 'bg-white/10 text-white hover:bg-white/18'
                    }`}
                  >
                    <Layers className="w-3.5 h-3.5" />
                    <span>
                      {config.clockBehindSubject
                        ? 'Часы за объектом (Вперёд)'
                        : 'Часы поверх (За объект)'}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onConfigChange({ depthEnabled: !config.depthEnabled })}
                    className={`px-2.5 py-1.5 rounded-lg text-[11px] font-medium border cursor-pointer ${
                      config.depthEnabled
                        ? 'border-amber-400/60 text-amber-300 bg-amber-500/10'
                        : 'border-white/15 text-slate-400 bg-transparent'
                    }`}
                  >
                    {config.depthEnabled ? 'Глубина Вкл' : 'Выкл'}
                  </button>
                </div>

                {editTarget === 'main' && (
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      {WALLPAPER_PRESETS.map((preset) => (
                        <button
                          key={preset.id}
                          type="button"
                          onClick={() =>
                            onConfigChange({
                              presetId: preset.id,
                              customWallpaperUrl: null,
                              clockVariant: preset.clockVariant,
                              clockColor: preset.clockColor,
                              clockScale: preset.defaultScale,
                              clockStretchY: preset.defaultStretchY,
                              depthEnabled: preset.defaultDepthEnabled,
                              clockBehindSubject: preset.defaultClockBehindSubject,
                              depthThreshold: preset.defaultDepthThreshold,
                              depthTopCutoff: preset.defaultDepthTopCutoff,
                            })
                          }
                          className={`flex-1 h-12 rounded-xl overflow-hidden border transition-all cursor-pointer ${
                            !config.customWallpaperUrl && config.presetId === preset.id
                              ? 'border-amber-400 ring-1 ring-amber-400'
                              : 'border-white/15 opacity-70 hover:opacity-100'
                          }`}
                        >
                          <img
                            src={preset.imageUrl}
                            alt={preset.title}
                            className="w-full h-full object-cover"
                          />
                        </button>
                      ))}

                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="w-14 h-12 rounded-xl border border-dashed border-white/25 hover:border-amber-400 flex flex-col items-center justify-center text-[10px] text-slate-300 gap-0.5 cursor-pointer"
                      >
                        <Upload className="w-3.5 h-3.5 text-amber-400" />
                        <span>Фото</span>
                      </button>

                      <button
                        type="button"
                        onClick={onAddProfile}
                        className="w-12 h-12 rounded-xl border border-white/15 bg-white/8 hover:bg-white/14 flex flex-col items-center justify-center text-[10px] text-white gap-0.5 cursor-pointer"
                        title="Создать новый профиль"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Add</span>
                      </button>
                    </div>
                  </div>
                )}

                {editTarget === 'clock' && (
                  <div className="space-y-2">
                    {/* 5 Clock Materials Strip */}
                    <div className="flex items-center gap-1 overflow-x-auto pb-0.5 text-[10px]">
                      {CLOCK_MATERIALS.map((mat) => (
                        <button
                          key={mat.id}
                          type="button"
                          onClick={() => onConfigChange({ clockMaterial: mat.id })}
                          className={`px-2 py-1 rounded-lg border whitespace-nowrap cursor-pointer ${
                            config.clockMaterial === mat.id
                              ? 'bg-amber-500 text-slate-950 border-amber-400 font-semibold'
                              : 'bg-white/5 border-white/10 text-slate-300'
                          }`}
                        >
                          {mat.name}
                        </button>
                      ))}
                    </div>

                    {/* 5 Font Families Strip */}
                    <div className="flex items-center gap-1 overflow-x-auto pb-0.5 text-[10px]">
                      {CLOCK_FONT_FAMILIES.map((f) => (
                        <button
                          key={f.id}
                          type="button"
                          onClick={() => onConfigChange({ clockFont: f.id })}
                          className={`px-2 py-1 rounded-lg border whitespace-nowrap cursor-pointer ${
                            config.clockFont === f.id
                              ? 'bg-white/20 border-white/40 text-white font-semibold'
                              : 'bg-white/5 border-white/10 text-slate-300'
                          }`}
                        >
                          {f.name}
                        </button>
                      ))}
                      <button
                        type="button"
                        onClick={() => setMinuteOffset((m) => m + 1)}
                        className="px-2 py-1 rounded-lg border border-amber-400/50 bg-amber-500/10 text-amber-300 whitespace-nowrap cursor-pointer"
                        title="Проверить плавную смену цифры"
                      >
                        +1 мин
                      </button>
                    </div>

                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5">
                        {CLOCK_COLORS.map((c) => (
                          <button
                            key={c.id}
                            type="button"
                            onClick={() => onConfigChange({ clockColor: c.value, autoPalette: false })}
                            className={`w-6 h-6 rounded-full border-2 cursor-pointer ${
                              config.clockColor === c.value
                                ? 'border-amber-400 scale-110'
                                : 'border-white/20'
                            }`}
                            style={{ backgroundColor: c.value }}
                            aria-label={c.label}
                          />
                        ))}
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          onConfigChange({
                            clockVariant:
                              config.clockVariant === 'stacked-editorial'
                                ? 'titanium-condensed'
                                : 'stacked-editorial',
                          })
                        }
                        className="px-2 py-1 rounded-lg bg-white/8 text-[10px] text-slate-200 cursor-pointer"
                      >
                        {config.clockVariant === 'stacked-editorial' ? 'В 1 строку' : 'В 2 строки'}
                      </button>
                    </div>

                    <div className="grid grid-cols-3 gap-2 text-[11px] text-slate-300">
                      <label className="space-y-0.5">
                        <span className="text-[9px] text-slate-400 block">Размер</span>
                        <input
                          type="range"
                          min="0.75"
                          max="1.25"
                          step="0.01"
                          value={config.clockScale}
                          onChange={(e) => onConfigChange({ clockScale: Number(e.target.value) })}
                          className="w-full accent-amber-400"
                          aria-label="Размер часов"
                        />
                      </label>
                      <label className="space-y-0.5">
                        <span className="text-[9px] text-slate-400 block">Высота</span>
                        <input
                          type="range"
                          min="0.85"
                          max="1.45"
                          step="0.01"
                          value={config.clockStretchY}
                          onChange={(e) => onConfigChange({ clockStretchY: Number(e.target.value) })}
                          className="w-full accent-amber-400"
                          aria-label="Высота часов"
                        />
                      </label>
                      <label className="space-y-0.5">
                        <span className="text-[9px] text-slate-400 block">Сдвиг Y</span>
                        <input
                          type="range"
                          min="-24"
                          max="54"
                          step="1"
                          value={config.clockOffsetY}
                          onChange={(e) => onConfigChange({ clockOffsetY: Number(e.target.value) })}
                          className="w-full accent-amber-400"
                          aria-label="Сдвиг часов по вертикали"
                        />
                      </label>
                    </div>
                  </div>
                )}

                {editTarget === 'widgets' && (
                  <div className="grid grid-cols-3 gap-1.5 text-[11px]">
                    {WIDGET_CATALOG.map((w) => {
                      const selected = config.widgets.includes(w.id);
                      return (
                        <button
                          key={w.id}
                          type="button"
                          onClick={() => toggleWidget(w.id)}
                          className={`py-1.5 px-2 rounded-lg border truncate cursor-pointer ${
                            selected
                              ? 'bg-amber-500/20 border-amber-400 text-white font-medium'
                              : 'bg-white/5 border-white/10 text-slate-300'
                          }`}
                        >
                          {w.label}
                        </button>
                      );
                    })}
                  </div>
                )}

                {editTarget === 'shortcuts' && (
                  <div className="grid grid-cols-2 gap-2 text-[11px]">
                    <div>
                      <div className="text-[10px] text-slate-400 mb-1">Левая кнопка</div>
                      <select
                        value={config.leftShortcut}
                        onChange={(e) =>
                          onConfigChange({ leftShortcut: e.target.value as ShortcutId })
                        }
                        className="w-full rounded-lg bg-[#0A0D14] border border-white/15 px-2 py-1.5 text-white text-xs"
                      >
                        {SHORTCUT_CATALOG.map((s) => (
                          <option key={s.id} value={s.id}>
                            {s.label}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <div className="text-[10px] text-slate-400 mb-1">Правая кнопка</div>
                      <select
                        value={config.rightShortcut}
                        onChange={(e) =>
                          onConfigChange({ rightShortcut: e.target.value as ShortcutId })
                        }
                        className="w-full rounded-lg bg-[#0A0D14] border border-white/15 px-2 py-1.5 text-white text-xs"
                      >
                        {SHORTCUT_CATALOG.map((s) => (
                          <option key={s.id} value={s.id}>
                            {s.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                )}
              </motion.div>
            )}

            {/* ================= AUTH CHALLENGE OVERLAY ================= */}
            <AnimatePresence>
              {authGateOpen && shellState === 'LOCKED' && screenOn && (
                <LockAuthOverlay
                  authMethod={config.authMethod}
                  expectedPin={config.pinCode}
                  expectedPattern={config.patternNodes}
                  onUnlocked={() => {
                    setAuthGateOpen(false);
                    onStateChange('UNLOCKING');
                  }}
                  onCancel={() => setAuthGateOpen(false)}
                />
              )}
            </AnimatePresence>

            {/* ================= SCREEN OFF / SLEEP MODE OVERLAY (Tap to Wake) ================= */}
            {!screenOn && (
              <button
                type="button"
                onClick={togglePowerScreen}
                className="absolute inset-0 z-50 bg-black/95 flex flex-col items-center justify-center gap-3 cursor-pointer"
              >
                <span className="font-display text-4xl font-light text-white/35 tabular-nums">
                  {timeString}
                </span>
                <span className="text-[11px] text-white/35">
                  Экран выключен · анимации и датчики остановлены
                </span>
                <span className="text-xs text-amber-400/75 mt-2">
                  Нажмите, чтобы разбудить
                </span>
              </button>
            )}

            {/* ================= ADAPTIVE TOP ANDROID STATUS BAR ================= */}
            {screenOn && (
              <div
                className="absolute top-0 inset-x-0 z-50 h-10 px-6 flex items-center justify-between text-[11px] font-medium pointer-events-none transition-colors duration-200"
                style={{
                  color: statusBarDarkInk ? '#0F172A' : 'rgba(255,255,255,0.92)',
                  textShadow: statusBarDarkInk
                    ? '0 1px 4px rgba(255,255,255,0.5)'
                    : '0 1px 4px rgba(0,0,0,0.45)',
                }}
              >
                <div className="flex items-center gap-1.5">
                  <span className="tabular-nums">{timeString}</span>
                  {config.authMethod !== 'none' && shellState !== 'HOME_PLACEHOLDER' && (
                    <Lock className="w-3 h-3 opacity-80" />
                  )}
                </div>
                <div className="w-3.5 h-3.5 rounded-full bg-[#06070A] ring-1 ring-white/15" />
                <div className="flex items-center gap-1.5">
                  {config.dndEnabled && <Moon className="w-3 h-3 text-indigo-300" />}
                  {config.powerSaveMode && <Zap className="w-3 h-3 text-emerald-300" />}
                  <Wifi className="w-3.5 h-3.5" />
                  <span className="tabular-nums">84%</span>
                </div>
              </div>
            )}

            {torchActive && screenOn && (
              <div
                className="absolute inset-0 z-50 pointer-events-none"
                style={{
                  background:
                    'radial-gradient(circle at 22% 90%, rgba(255, 224, 150, 0.28) 0%, transparent 55%)',
                }}
              />
            )}

            {toastMessage && screenOn && (
              <div
                style={rimLightStyle}
                className="absolute top-12 left-1/2 -translate-x-1/2 z-50 px-3 py-1.5 rounded-xl bg-[#0D1017]/92 text-[11px] font-medium text-white shadow-xl whitespace-nowrap"
              >
                {toastMessage}
              </div>
            )}
          </div>
        </div>
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) onUploadWallpaper(f);
          e.target.value = '';
        }}
      />

      {config.explodedView && (
        <div className="mt-4 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-xs text-slate-400">
          <span>Слой 1 · Обои + Хотспоты + Зерно</span>
          <span aria-hidden="true">·</span>
          <span>Слой 2 · Часы ({config.clockBehindSubject ? 'За' : 'Поверх'})</span>
          <span aria-hidden="true">·</span>
          <span>Слой 3 · Объект</span>
          <span aria-hidden="true">·</span>
          <span>Слой 4 · Виджеты (Rim Light)</span>
        </div>
      )}
    </div>
  );
};
