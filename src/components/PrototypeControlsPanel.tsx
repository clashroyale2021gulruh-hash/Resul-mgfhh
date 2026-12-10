import React, { useRef, useState } from 'react';
import {
  AlertTriangle,
  BatteryCharging,
  Bell,
  BellOff,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Cpu,
  EyeOff,
  Fingerprint,
  Grid3X3,
  Home,
  KeyRound,
  Layers,
  LayoutGrid,
  Moon,
  Music,
  Palette,
  Play,
  Plus,
  RotateCcw,
  Shield,
  Sliders,
  Smartphone,
  Sparkles,
  Sun,
  Unlock,
  Upload,
  Wrench,
  Zap,
} from 'lucide-react';
import type {
  AuthMethod,
  LockscreenProfile,
  LockscreenState,
  ShortcutId,
  TimeOfDayMood,
} from '../data/catalog';
import {
  CLOCK_COLORS,
  CLOCK_COMBO_PRESETS,
  CLOCK_FONT_FAMILIES,
  CLOCK_MATERIALS,
  SAMPLE_NOTIFICATIONS,
  SHORTCUT_CATALOG,
  STYLE_PRESETS,
  WALLPAPER_PRESETS,
} from '../data/catalog';
import type { DepthSegmentationMode } from '../utils/depthMask';
import type {
  PrototypeConfig,
  WallpaperLuminanceStats,
} from './AndroidPhonePrototype';

export type HubSectionTab =
  | 'dashboard'
  | 'lockscreen'
  | 'smoothness'
  | 'notifications'
  | 'system';

interface PrototypeControlsPanelProps {
  shellState: LockscreenState;
  onStateChange: (next: LockscreenState) => void;
  config: PrototypeConfig;
  onConfigChange: (patch: Partial<PrototypeConfig>) => void;
  profiles: LockscreenProfile[];
  onSelectProfile: (id: string) => void;
  onAddProfile: () => void;
  onResetDefaults: () => void;
  onUploadWallpaper: (file: File) => void;
  onOpenAndroidSetup: () => void;
  onOpenOnboarding: () => void;
  onTriggerWakeTest: () => void;
  lumStats?: WallpaperLuminanceStats;
}

const PATTERN_PRESETS: Array<{ label: string; nodes: number[] }> = [
  { label: 'Z-ключ', nodes: [0, 1, 2, 4, 6, 7, 8] },
  { label: 'L-ключ', nodes: [0, 3, 6, 7, 8] },
  { label: 'U-ключ', nodes: [0, 3, 6, 7, 8, 5, 2] },
];

const HUB_TABS: Array<{ id: HubSectionTab; label: string }> = [
  { id: 'dashboard', label: 'Центр управления' },
  { id: 'lockscreen', label: 'Экран блокировки' },
  { id: 'smoothness', label: 'Плавность и батарея' },
  { id: 'notifications', label: 'Уведомления и медиа' },
  { id: 'system', label: 'Система и лаунчер' },
];

export const PrototypeControlsPanel: React.FC<PrototypeControlsPanelProps> = ({
  shellState,
  onStateChange,
  config,
  onConfigChange,
  profiles,
  onSelectProfile,
  onAddProfile,
  onResetDefaults,
  onUploadWallpaper,
  onOpenAndroidSetup,
  onOpenOnboarding,
  onTriggerWakeTest,
  lumStats,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [hubTab, setHubTab] = useState<HubSectionTab>('dashboard');
  const [physicsOpen, setPhysicsOpen] = useState(false);
  const [recordingPattern, setRecordingPattern] = useState(false);
  const [draftPattern, setDraftPattern] = useState<number[]>([]);

  const handlePatternNodeTap = (node: number) => {
    if (!recordingPattern) return;
    if (draftPattern.includes(node)) return;
    setDraftPattern((prev) => [...prev, node]);
  };

  const saveRecordedPattern = () => {
    if (draftPattern.length >= 4) {
      onConfigChange({ patternNodes: draftPattern });
    }
    setRecordingPattern(false);
    setDraftPattern([]);
  };

  const applyStylePreset = (spId: string) => {
    const sp = STYLE_PRESETS.find((item) => item.id === spId);
    if (!sp) return;
    onConfigChange({
      clockVariant: sp.clockVariant,
      clockMaterial: sp.clockMaterial,
      clockFont: sp.clockFont,
      clockColor: sp.clockColor,
      clockScale: sp.clockScale,
      clockStretchY: sp.clockStretchY,
      frameOverlay: sp.frameOverlay,
      specularIntensity: sp.specularIntensity,
      microGrain: sp.microGrain,
      adaptiveContrast: sp.adaptiveContrast,
      timeOfDayMood: sp.timeOfDayMood,
      dndEnabled: sp.dndEnabled,
      calmReadingLight: sp.calmReadingLight,
      showMiniPlayer: sp.showMiniPlayer,
      hideNotificationText: sp.hideNotificationText,
      leftShortcut: sp.leftShortcut,
      rightShortcut: sp.rightShortcut,
      widgets: sp.widgets,
      autoPalette: false,
    });
  };

  const systemChecks = [
    {
      id: 'overlay',
      title: 'Разрешение поверх окон',
      code: 'SYSTEM_ALERT_WINDOW',
      ok: config.systemOverlayGranted,
      why: 'Показывает экран при включении дисплея.',
      onFix: () => onConfigChange({ systemOverlayGranted: true }),
      onToggle: () =>
        onConfigChange({ systemOverlayGranted: !config.systemOverlayGranted }),
    },
    {
      id: 'notif',
      title: 'Доступ к уведомлениям',
      code: 'NotificationListenerService',
      ok: config.notificationListenerGranted,
      why: 'Передаёт сообщения и мини-плеер.',
      onFix: () => onConfigChange({ notificationListenerGranted: true }),
      onToggle: () =>
        onConfigChange({
          notificationListenerGranted: !config.notificationListenerGranted,
        }),
    },
    {
      id: 'battery',
      title: 'Без ограничений батареи',
      code: 'IGNORE_BATTERY_OPTIMIZATIONS',
      ok: config.batteryUnrestricted,
      why: 'Не даёт системе закрывать оболочку в фоне.',
      onFix: () => onConfigChange({ batteryUnrestricted: true }),
      onToggle: () =>
        onConfigChange({ batteryUnrestricted: !config.batteryUnrestricted }),
    },
  ];

  const missingPermissions = systemChecks.filter((c) => !c.ok).length;
  const allReady = config.lockscreenActive && missingPermissions === 0;
  const notifApps = Array.from(new Set(SAMPLE_NOTIFICATIONS.map((n) => n.app)));

  return (
    <div className="space-y-5">
      {/* Header Row */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold text-white tracking-tight">
            Оболочка и центр управления Aether
          </h2>
          <p className="text-sm text-slate-400 mt-0.5">
            Проверка разрешений, быстрые стили, настройка экрана блокировки и задел под лаунчер.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() =>
              onStateChange(shellState === 'EDIT_MODE' ? 'LOCKED' : 'EDIT_MODE')
            }
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              shellState === 'EDIT_MODE'
                ? 'bg-amber-500 text-slate-950'
                : 'bg-white/10 hover:bg-white/16 text-white'
            }`}
          >
            {shellState === 'EDIT_MODE' ? 'Выйти из редактора' : 'Редактор на экране'}
          </button>

          <button
            type="button"
            onClick={onOpenOnboarding}
            className="px-3.5 py-2 rounded-xl bg-white/8 hover:bg-white/14 border border-white/10 text-xs font-medium text-slate-200 flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            <span>Мастер запуска</span>
          </button>
        </div>
      </div>

      {/* Structured 5-Section Hub Tab Strip */}
      <div
        role="tablist"
        aria-label="Разделы настроек оболочки"
        className="flex items-center gap-1 p-1 rounded-xl bg-[#11151E] border border-white/10 overflow-x-auto"
      >
        {HUB_TABS.map((t) => {
          const active = hubTab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setHubTab(t.id)}
              className={`px-3 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                active
                  ? 'bg-amber-500 text-slate-950 font-semibold'
                  : 'text-slate-300 hover:text-white hover:bg-white/6'
              }`}
            >
              {t.label}
            </button>
          );
        })}
      </div>

      {/* ==================== TAB 1: DASHBOARD / ЦЕНТР УПРАВЛЕНИЯ ==================== */}
      {hubTab === 'dashboard' && (
        <div className="space-y-4">
          {/* Top System Status Card */}
          <section className="rounded-2xl bg-[#11151E] border border-white/10 p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-white/8">
              <div className="flex items-center gap-2.5">
                {allReady ? (
                  <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                ) : (
                  <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0" />
                )}
                <div>
                  <h3 className="text-sm font-semibold text-white">
                    Статус системы и фоновой работы
                  </h3>
                  <p className="text-xs text-slate-400">
                    {allReady
                      ? 'Все разрешения активны — экран блокировки работает стабильно.'
                      : `Требуется внимание: не выдано разрешений (${missingPermissions}). Нажмите «Исправить».`}
                  </p>
                </div>
              </div>

              {/* Main Active Toggle */}
              <button
                type="button"
                onClick={() =>
                  onConfigChange({ lockscreenActive: !config.lockscreenActive })
                }
                className={`px-3.5 py-2 rounded-xl text-xs font-semibold border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  config.lockscreenActive
                    ? 'bg-emerald-500/18 border-emerald-400/70 text-emerald-200'
                    : 'bg-[#0A0D14] border-white/15 text-slate-300'
                }`}
              >
                {config.lockscreenActive
                  ? 'Экран блокировки: Вкл'
                  : 'Экран блокировки: Выкл'}
              </button>
            </div>

            {/* 3 System Permission Rows with direct "Исправить" CTA */}
            <div className="divide-y divide-white/8">
              {systemChecks.map((item) => (
                <div
                  key={item.id}
                  className="py-3 first:pt-0 last:pb-0 flex flex-wrap items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 text-xs font-semibold text-white">
                      <span>{item.title}</span>
                      <span aria-hidden="true" className="text-slate-600">
                        ·
                      </span>
                      <span className="font-mono text-[11px] font-normal text-slate-400">
                        {item.code}
                      </span>
                    </div>
                    <p className="text-xs text-slate-400 mt-0.5">{item.why}</p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    {item.ok ? (
                      <button
                        type="button"
                        onClick={item.onToggle}
                        className="px-3 py-1.5 rounded-lg bg-emerald-500/12 border border-emerald-400/40 text-xs font-medium text-emerald-300 flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                        title="Нажмите для симуляции отзыва разрешения"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Готово</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={item.onFix}
                        className="px-3.5 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-semibold flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                      >
                        <Wrench className="w-3.5 h-3.5" />
                        <span>Исправить</span>
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>

            <div className="pt-3 border-t border-white/8 flex flex-wrap items-center justify-between gap-3">
              <span className="text-xs text-slate-400">
                {config.onboardingCompleted
                  ? 'Мастер первого запуска пройден · Быстрая проверка доступна в любой момент'
                  : 'Рекомендуем пройти 3-шаговую настройку при первом запуске'}
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={onTriggerWakeTest}
                  className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/16 text-xs font-medium text-white flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                >
                  <Play className="w-3.5 h-3.5 text-amber-400" />
                  <span>Проверить работу</span>
                </button>
                <button
                  type="button"
                  onClick={onOpenOnboarding}
                  className="px-3 py-1.5 rounded-lg bg-white/8 hover:bg-white/14 text-xs font-medium text-amber-300 cursor-pointer whitespace-nowrap"
                >
                  Открыть мастер
                </button>
              </div>
            </div>
          </section>

          {/* Horizontal Saved Style Presets Ribbon with Apply & Edit */}
          <section className="rounded-2xl bg-[#11151E] border border-white/10 p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-semibold text-white">
                  Быстрый выбор и предпросмотр пресетов
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Жидкое стекло, металл, мягкий сатин и ночной режим в один клик.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setHubTab('lockscreen')}
                className="text-xs text-amber-400 hover:text-amber-300 font-medium cursor-pointer whitespace-nowrap"
              >
                Все настройки стиля
              </button>
            </div>

            <div className="flex gap-3 overflow-x-auto pb-1">
              {STYLE_PRESETS.map((sp) => {
                const isSelected =
                  config.clockMaterial === sp.clockMaterial &&
                  config.clockFont === sp.clockFont &&
                  config.timeOfDayMood === sp.timeOfDayMood;
                const matLabel =
                  CLOCK_MATERIALS.find((m) => m.id === sp.clockMaterial)?.name ??
                  sp.clockMaterial;

                return (
                  <div
                    key={sp.id}
                    className={`min-w-[218px] shrink-0 rounded-xl p-3.5 border flex flex-col justify-between gap-3 transition-colors ${
                      isSelected
                        ? 'bg-amber-500/10 border-amber-400/75'
                        : 'bg-[#0A0D14] border-white/10'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-white truncate">
                          {sp.name}
                        </span>
                        <span
                          className="w-2.5 h-2.5 rounded-full shrink-0 border border-white/30"
                          style={{ backgroundColor: sp.clockColor }}
                        />
                      </div>
                      <div className="text-[11px] text-slate-400 mt-1 truncate">
                        {matLabel} · {sp.tagline}
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          applyStylePreset(sp.id);
                          onStateChange('LOCKED');
                        }}
                        className={`flex-1 py-1.5 px-2.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                          isSelected
                            ? 'bg-amber-500 text-slate-950'
                            : 'bg-white/12 hover:bg-white/18 text-white'
                        }`}
                      >
                        {isSelected ? 'Активен' : 'Применить'}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          applyStylePreset(sp.id);
                          setHubTab('lockscreen');
                          onStateChange('EDIT_MODE');
                        }}
                        className="py-1.5 px-2.5 rounded-lg bg-white/6 hover:bg-white/12 text-xs text-slate-200 cursor-pointer whitespace-nowrap"
                      >
                        Изменить
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Future Home Screen (Launcher Hook Card) */}
          <section className="rounded-2xl bg-[#11151E] border border-white/10 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <Home className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
              <div>
                <h3 className="text-sm font-semibold text-white">
                  Задел под будущий домашний экран (Launcher)
                </h3>
                <p className="text-xs text-slate-400 mt-1 leading-relaxed max-w-xl">
                  Экран блокировки и рабочий стол живут в одном корневом контейнере со Слоем 1 и общим стилем материалов (сейчас:{' '}
                  <span className="text-slate-200 font-medium">
                    {CLOCK_MATERIALS.find((m) => m.id === config.clockMaterial)?.name}
                  </span>
                  ). Готов к подключению роли <span className="font-mono text-slate-300">ROLE_HOME</span>.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => onStateChange('HOME_PLACEHOLDER')}
                className="px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-semibold cursor-pointer whitespace-nowrap"
              >
                Открыть макет стола
              </button>
              <button
                type="button"
                onClick={() => setHubTab('system')}
                className="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/16 text-xs font-medium text-white cursor-pointer whitespace-nowrap"
              >
                Модуль
              </button>
            </div>
          </section>
        </div>
      )}

      {/* ==================== TAB 2: ЭКРАН БЛОКИРОВКИ ==================== */}
      {hubTab === 'lockscreen' && (
        <div className="space-y-4">
          {/* 1. Saved Lockscreen Profiles & Wallpapers */}
          <section className="rounded-2xl bg-[#11151E] border border-white/10 p-4 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 overflow-x-auto">
                {profiles.map((p) => {
                  const active = p.id === config.activeProfileId;
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => onSelectProfile(p.id)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                        active
                          ? 'bg-amber-500/20 border border-amber-400/70 text-white'
                          : 'bg-[#0A0D14] border border-white/8 text-slate-400 hover:text-white'
                      }`}
                    >
                      {p.name}
                    </button>
                  );
                })}
                <button
                  type="button"
                  onClick={onAddProfile}
                  className="px-2.5 py-1.5 rounded-xl bg-[#0A0D14] hover:bg-white/8 border border-dashed border-white/20 text-xs text-slate-300 flex items-center gap-1 cursor-pointer whitespace-nowrap"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Экран</span>
                </button>
              </div>

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="px-3 py-1.5 rounded-xl bg-white/8 hover:bg-white/14 text-xs font-medium text-white flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
              >
                <Upload className="w-3.5 h-3.5 text-amber-400" />
                <span>Своё фото</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {WALLPAPER_PRESETS.map((preset) => {
                const active = !config.customWallpaperUrl && config.presetId === preset.id;
                return (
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
                        parallaxPx: preset.defaultParallaxPx,
                      })
                    }
                    className={`rounded-xl p-2 border text-left transition-colors flex items-center gap-3 cursor-pointer ${
                      active
                        ? 'bg-amber-500/10 border-amber-400/70'
                        : 'bg-[#0A0D14] border-white/8 hover:border-white/20'
                    }`}
                  >
                    <img
                      src={preset.imageUrl}
                      alt={preset.title}
                      referrerPolicy="no-referrer"
                      className="w-10 h-14 rounded-lg object-cover shrink-0 border border-white/10"
                    />
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-white truncate">
                        {preset.title}
                      </div>
                      <div className="text-[11px] text-slate-400 mt-0.5 truncate">
                        {preset.subtitle}
                      </div>
                    </div>
                  </button>
                );
              })}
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

            {/* Extracted Wallpaper Palette Bar */}
            <div className="pt-2 border-t border-white/8 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <Palette className="w-4 h-4 text-amber-400 shrink-0" />
                <span className="text-xs text-slate-300">Автопалитра из обоев:</span>
                {lumStats?.palette?.swatches && (
                  <div className="flex items-center gap-1.5">
                    {lumStats.palette.swatches.map((hex) => (
                      <button
                        key={hex}
                        type="button"
                        onClick={() => onConfigChange({ clockColor: hex, autoPalette: false })}
                        className="w-5 h-5 rounded-full border border-white/25 cursor-pointer hover:scale-110 transition-transform"
                        style={{ backgroundColor: hex }}
                        title={`Выбрать цвет ${hex} вручную`}
                      />
                    ))}
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={() => onConfigChange({ autoPalette: !config.autoPalette })}
                className={`px-3 py-1 rounded-lg text-xs border transition-colors cursor-pointer ${
                  config.autoPalette
                    ? 'bg-amber-500/15 border-amber-400 text-amber-200 font-medium'
                    : 'bg-[#0A0D14] border-white/10 text-slate-400 hover:text-white'
                }`}
              >
                {config.autoPalette ? 'Автоподбор: Вкл' : 'Вручную'}
              </button>
            </div>
          </section>

          {/* 2. Depth Layer Switch + Clock Style / Materials / Fonts / Scale */}
          <section className="rounded-2xl bg-[#11151E] border border-white/10 p-4 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-semibold text-white">
                Эффект глубины и часы
              </h3>
              <button
                type="button"
                onClick={() => onConfigChange({ explodedView: !config.explodedView })}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                  config.explodedView
                    ? 'bg-amber-500 text-slate-950 border-amber-400 font-semibold'
                    : 'bg-[#0A0D14] border-white/10 text-slate-300 hover:text-white'
                }`}
              >
                {config.explodedView ? '3D Слои: Вкл' : 'Показать слои 3D'}
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() =>
                  onConfigChange({ depthEnabled: true, clockBehindSubject: true })
                }
                className={`p-3 rounded-xl border text-left transition-colors cursor-pointer flex items-center gap-3 ${
                  config.depthEnabled && config.clockBehindSubject
                    ? 'bg-amber-500/15 border-amber-400 text-white'
                    : 'bg-[#0A0D14] border-white/8 text-slate-300 hover:border-white/20'
                }`}
              >
                <Layers className="w-4 h-4 text-amber-400 shrink-0" />
                <div>
                  <div className="text-xs font-semibold">Часы за объектом</div>
                  <div className="text-[11px] text-slate-400">
                    Человек или предмет перекрывает цифры
                  </div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => onConfigChange({ clockBehindSubject: false })}
                className={`p-3 rounded-xl border text-left transition-colors cursor-pointer flex items-center gap-3 ${
                  !config.clockBehindSubject || !config.depthEnabled
                    ? 'bg-amber-500/15 border-amber-400 text-white'
                    : 'bg-[#0A0D14] border-white/8 text-slate-300 hover:border-white/20'
                }`}
              >
                <Layers className="w-4 h-4 text-slate-300 shrink-0" />
                <div>
                  <div className="text-xs font-semibold">Часы поверх всего</div>
                  <div className="text-[11px] text-slate-400">
                    Перенести часы вперёд перед объектом
                  </div>
                </div>
              </button>
            </div>

            {/* Depth Segmentation Mode + Threshold */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
              <div className="space-y-1.5">
                <span className="text-xs text-slate-300 block">Вырез объекта с фото</span>
                <div className="flex items-center gap-1 p-1 rounded-xl bg-[#0A0D14] border border-white/8 text-[11px]">
                  {(
                    [
                      { id: 'auto-subject', label: 'Авто-объект' },
                      { id: 'dark-silhouette', label: 'Тёмный' },
                      { id: 'light-subject', label: 'Светлый' },
                    ] as Array<{ id: DepthSegmentationMode; label: string }>
                  ).map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => onConfigChange({ depthMode: m.id, depthEnabled: true })}
                      className={`flex-1 py-1.5 rounded-lg transition-colors cursor-pointer ${
                        config.depthMode === m.id
                          ? 'bg-white/14 text-white font-medium'
                          : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      {m.label}
                    </button>
                  ))}
                </div>
              </div>

              <label className="space-y-1.5 text-xs">
                <div className="flex justify-between text-slate-300">
                  <span>Точность маски объекта</span>
                  <span className="font-mono text-amber-400 tabular-nums">
                    {config.depthThreshold}
                  </span>
                </div>
                <input
                  type="range"
                  min="25"
                  max="165"
                  step="1"
                  value={config.depthThreshold}
                  onChange={(e) => onConfigChange({ depthThreshold: Number(e.target.value) })}
                  className="w-full accent-amber-400"
                />
              </label>
            </div>

            {/* 4-Clock Live Comparison Grid */}
            <div className="pt-3 border-t border-white/8 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-medium text-white">
                  Визуальный сет часов (сравнение на одном экране)
                </span>
                <button
                  type="button"
                  onClick={() =>
                    onConfigChange({ autoOcclusionGuard: !config.autoOcclusionGuard })
                  }
                  className={`px-2.5 py-1 rounded-lg text-[11px] border cursor-pointer transition-colors ${
                    config.autoOcclusionGuard
                      ? 'bg-emerald-500/15 border-emerald-400/60 text-emerald-200'
                      : 'bg-[#0A0D14] border-white/10 text-slate-400'
                  }`}
                >
                  Защита обрезки ≤30%: {config.autoOcclusionGuard ? 'Вкл' : 'Выкл'}
                </button>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {CLOCK_COMBO_PRESETS.map((combo) => {
                  const fontSpec =
                    CLOCK_FONT_FAMILIES.find((f) => f.id === combo.font) ??
                    CLOCK_FONT_FAMILIES[0];
                  const active =
                    config.clockFont === combo.font && config.clockMaterial === combo.material;
                  const activeBg =
                    config.customWallpaperUrl ??
                    (WALLPAPER_PRESETS.find((w) => w.id === config.presetId) ??
                      WALLPAPER_PRESETS[0]
                    ).imageUrl;

                  let previewFill = `linear-gradient(180deg, #FFFFFF 0%, ${combo.clockColor} 100%)`;
                  let previewStroke = '0px transparent';
                  if (combo.material === 'liquid-glass') {
                    previewFill =
                      'linear-gradient(180deg, rgba(255,255,255,0.36) 0%, rgba(255,255,255,0.14) 100%)';
                    previewStroke = '1px rgba(255,255,255,0.78)';
                  } else if (combo.material === 'brushed-chrome') {
                    previewFill = `linear-gradient(140deg, #FFFFFF 0%, #94A3B8 28%, #FFFFFF 52%, ${combo.clockColor} 100%)`;
                    previewStroke = '0.7px rgba(255,255,255,0.5)';
                  } else if (combo.material === 'frosted-satin') {
                    previewFill = `linear-gradient(180deg, rgba(248,250,252,0.92) 0%, ${combo.clockColor}D8 100%)`;
                  }

                  return (
                    <button
                      key={combo.id}
                      type="button"
                      onClick={() =>
                        onConfigChange({
                          clockFont: combo.font,
                          clockMaterial: combo.material,
                          clockVariant: combo.clockVariant,
                          clockColor: combo.clockColor,
                          clockScale: combo.clockScale,
                          clockStretchY: combo.clockStretchY,
                          clockBehindSubject: combo.clockBehindSubject,
                          autoPalette: false,
                        })
                      }
                      className={`relative overflow-hidden rounded-xl p-3 border text-left transition-colors cursor-pointer flex flex-col items-center justify-between gap-2 min-h-[118px] ${
                        active
                          ? 'border-amber-400 ring-1 ring-amber-400/60'
                          : 'border-white/10 hover:border-white/30'
                      }`}
                    >
                      <img
                        src={activeBg}
                        alt=""
                        aria-hidden="true"
                        className="absolute inset-0 w-full h-full object-cover opacity-55"
                      />
                      <div
                        aria-hidden="true"
                        className="absolute inset-0"
                        style={{
                          background:
                            'radial-gradient(circle at 50% 22%, rgba(255,255,255,0.18) 0%, rgba(8,11,18,0.68) 72%)',
                        }}
                      />
                      <div
                        className="relative tabular-nums text-4xl leading-none py-1 select-none"
                        style={{
                          fontFamily: fontSpec.cssFamily,
                          fontWeight: fontSpec.weight,
                          letterSpacing: fontSpec.letterSpacing,
                          transform: `scaleY(${Math.min(1.22, combo.clockStretchY)})`,
                          backgroundImage: previewFill,
                          WebkitBackgroundClip: 'text',
                          WebkitTextFillColor: 'transparent',
                          WebkitTextStroke: previewStroke,
                        }}
                      >
                        08:46
                      </div>
                      <div className="relative w-full text-center">
                        <div className="text-xs font-semibold text-white truncate">
                          {combo.name}
                        </div>
                        <div className="text-[10px] text-slate-300 truncate">
                          {combo.subtitle}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Materials */}
            <div className="pt-3 border-t border-white/8 space-y-2">
              <span className="text-xs text-slate-300 block">
                Материал покрытия цифр (60–120 FPS без тяжёлого размытия)
              </span>
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-1.5">
                {CLOCK_MATERIALS.map((mat) => {
                  const active = config.clockMaterial === mat.id;
                  return (
                    <button
                      key={mat.id}
                      type="button"
                      onClick={() => onConfigChange({ clockMaterial: mat.id })}
                      className={`p-2 rounded-xl border text-left transition-colors cursor-pointer ${
                        active
                          ? 'bg-amber-500/15 border-amber-400 text-white'
                          : 'bg-[#0A0D14] border-white/8 text-slate-300 hover:border-white/20'
                      }`}
                    >
                      <div className="text-xs font-semibold truncate">{mat.name}</div>
                      <div className="text-[10px] text-slate-400 truncate mt-0.5">
                        {mat.subtitle}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Fonts + Layout + Colors + Stretch Sliders */}
            <div className="pt-3 border-t border-white/8 space-y-3">
              <div className="space-y-2">
                <span className="text-xs text-slate-300 block">
                  Геометрия шрифта (Google Fonts)
                </span>
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-1.5">
                  {CLOCK_FONT_FAMILIES.map((f) => {
                    const active = config.clockFont === f.id;
                    return (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() => onConfigChange({ clockFont: f.id })}
                        className={`p-2 rounded-xl border text-left transition-colors cursor-pointer ${
                          active
                            ? 'bg-white/15 border-white/40 text-white'
                            : 'bg-[#0A0D14] border-white/8 text-slate-300 hover:border-white/20'
                        }`}
                      >
                        <div
                          className="text-base leading-tight text-white"
                          style={{ fontFamily: f.cssFamily, fontWeight: f.weight }}
                        >
                          12:45 · {f.name}
                        </div>
                        <div className="text-[10px] text-slate-400 truncate mt-0.5">
                          {f.googleFontsNote}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-1.5">
                  {(
                    [
                      { id: 'titanium-condensed', label: 'Жирный' },
                      { id: 'obsidian-glass', label: 'Стекло' },
                      { id: 'mineral-light', label: 'Тонкий' },
                      { id: 'stacked-editorial', label: 'В 2 строки' },
                    ] as const
                  ).map((v) => (
                    <button
                      key={v.id}
                      type="button"
                      onClick={() => onConfigChange({ clockVariant: v.id })}
                      className={`px-3 py-1.5 rounded-lg text-xs border transition-colors cursor-pointer ${
                        config.clockVariant === v.id
                          ? 'bg-amber-500/15 border-amber-400 text-white font-medium'
                          : 'bg-[#0A0D14] border-white/8 text-slate-300'
                      }`}
                    >
                      {v.label}
                    </button>
                  ))}
                </div>

                <div className="flex items-center gap-2">
                  {CLOCK_COLORS.map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => onConfigChange({ clockColor: c.value, autoPalette: false })}
                      className={`w-6 h-6 rounded-full border-2 transition-transform cursor-pointer ${
                        !config.autoPalette && config.clockColor === c.value
                          ? 'border-amber-400 scale-110'
                          : 'border-white/20'
                      }`}
                      style={{ backgroundColor: c.value }}
                      aria-label={c.label}
                    />
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
                <label className="space-y-1">
                  <div className="flex justify-between text-slate-300">
                    <span>Размер часов</span>
                    <span className="font-mono text-amber-400 tabular-nums">
                      {config.clockScale.toFixed(2)}x
                    </span>
                  </div>
                  <input
                    type="range"
                    min="0.75"
                    max="1.25"
                    step="0.01"
                    value={config.clockScale}
                    onChange={(e) => onConfigChange({ clockScale: Number(e.target.value) })}
                    className="w-full accent-amber-400"
                  />
                </label>

                <label className="space-y-1">
                  <div className="flex justify-between text-slate-300">
                    <span>Высота цифр</span>
                    <span className="font-mono text-amber-400 tabular-nums">
                      {config.clockStretchY.toFixed(2)}x
                    </span>
                  </div>
                  <input
                    type="range"
                    min="0.85"
                    max="1.45"
                    step="0.01"
                    value={config.clockStretchY}
                    onChange={(e) => onConfigChange({ clockStretchY: Number(e.target.value) })}
                    className="w-full accent-amber-400"
                  />
                </label>

                <label className="space-y-1">
                  <div className="flex justify-between text-slate-300">
                    <span>Кадрирование Y</span>
                    <span className="font-mono text-amber-400 tabular-nums">
                      {config.clockOffsetY > 0 ? `+${config.clockOffsetY}` : config.clockOffsetY}px
                    </span>
                  </div>
                  <input
                    type="range"
                    min="-24"
                    max="54"
                    step="1"
                    value={config.clockOffsetY}
                    onChange={(e) => onConfigChange({ clockOffsetY: Number(e.target.value) })}
                    className="w-full accent-amber-400"
                  />
                </label>
              </div>
            </div>

            {/* Bottom Shortcuts */}
            <div className="pt-3 border-t border-white/8 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <label className="space-y-1">
                <span className="text-slate-400 block">Левая нижняя кнопка</span>
                <select
                  value={config.leftShortcut}
                  onChange={(e) => onConfigChange({ leftShortcut: e.target.value as ShortcutId })}
                  className="w-full rounded-xl bg-[#0A0D14] border border-white/12 px-3 py-2 text-white text-xs focus:outline-none focus:border-amber-400"
                >
                  {SHORTCUT_CATALOG.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.label}
                    </option>
                  ))}
                </select>
              </label>

              <label className="space-y-1">
                <span className="text-slate-400 block">Правая нижняя кнопка</span>
                <select
                  value={config.rightShortcut}
                  onChange={(e) => onConfigChange({ rightShortcut: e.target.value as ShortcutId })}
                  className="w-full rounded-xl bg-[#0A0D14] border border-white/12 px-3 py-2 text-white text-xs focus:outline-none focus:border-amber-400"
                >
                  {SHORTCUT_CATALOG.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.label}
                    </option>
                  ))}
                </select>
              </label>
            </div>
          </section>

          {/* 3. Unlock Protection */}
          <section className="rounded-2xl bg-[#11151E] border border-white/10 p-4 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Shield className="w-4 h-4 text-amber-400" />
                <h3 className="text-sm font-semibold text-white">Способ разблокировки</h3>
              </div>
              <span className="text-xs text-slate-400">Проверьте свайпом на телефоне</span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {(
                [
                  { id: 'none', label: 'Свайп', sub: 'Без пароля', icon: Unlock },
                  { id: 'pattern', label: 'Рисунок', sub: 'Граф. ключ', icon: Grid3X3 },
                  { id: 'pin', label: 'PIN-код', sub: 'Цифры', icon: KeyRound },
                  { id: 'biometric', label: 'Палец', sub: 'Отпечаток', icon: Fingerprint },
                ] as Array<{
                  id: AuthMethod;
                  label: string;
                  sub: string;
                  icon: React.ComponentType<{ className?: string }>;
                }>
              ).map((m) => {
                const Icon = m.icon;
                const active = config.authMethod === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => {
                      onConfigChange({ authMethod: m.id });
                      if (shellState === 'HOME_PLACEHOLDER') onStateChange('LOCKED');
                    }}
                    className={`p-3 rounded-xl border text-left transition-colors cursor-pointer ${
                      active
                        ? 'bg-amber-500/15 border-amber-400 text-white'
                        : 'bg-[#0A0D14] border-white/8 text-slate-300 hover:border-white/20'
                    }`}
                  >
                    <Icon className={`w-4 h-4 mb-1.5 ${active ? 'text-amber-400' : 'text-slate-400'}`} />
                    <div className="text-xs font-semibold">{m.label}</div>
                    <div className="text-[11px] text-slate-400">{m.sub}</div>
                  </button>
                );
              })}
            </div>

            {config.authMethod === 'pin' && (
              <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-white/8">
                <span className="text-xs text-slate-300">Текущий PIN-код (4–6 цифр):</span>
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  value={config.pinCode}
                  onChange={(e) => {
                    const digits = e.target.value.replace(/\D/g, '').slice(0, 6);
                    if (digits.length > 0) onConfigChange({ pinCode: digits });
                  }}
                  className="w-32 px-3 py-1.5 rounded-lg bg-[#0A0D14] border border-white/15 font-mono text-sm text-white text-center tracking-widest focus:outline-none focus:border-amber-400"
                />
              </div>
            )}

            {config.authMethod === 'pattern' && (
              <div className="pt-2 border-t border-white/8 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    {PATTERN_PRESETS.map((preset) => (
                      <button
                        key={preset.label}
                        type="button"
                        onClick={() => onConfigChange({ patternNodes: preset.nodes })}
                        className={`px-2.5 py-1 rounded-lg text-xs border cursor-pointer ${
                          JSON.stringify(config.patternNodes) === JSON.stringify(preset.nodes)
                            ? 'bg-white/15 border-white/30 text-white'
                            : 'bg-[#0A0D14] border-white/8 text-slate-400'
                        }`}
                      >
                        {preset.label}
                      </button>
                    ))}
                  </div>

                  {!recordingPattern ? (
                    <button
                      type="button"
                      onClick={() => {
                        setDraftPattern([]);
                        setRecordingPattern(true);
                      }}
                      className="px-3 py-1 rounded-lg bg-amber-500/15 border border-amber-400/50 text-xs font-medium text-amber-300 cursor-pointer"
                    >
                      Задать свой рисунок
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={saveRecordedPattern}
                      className="px-3 py-1 rounded-lg bg-amber-500 text-slate-950 text-xs font-semibold cursor-pointer"
                    >
                      Сохранить ({draftPattern.length}/4+)
                    </button>
                  )}
                </div>

                {recordingPattern && (
                  <div className="flex items-center gap-4">
                    <div className="grid grid-cols-3 gap-2 p-2.5 rounded-xl bg-[#0A0D14] border border-white/10">
                      {Array.from({ length: 9 }).map((_, idx) => {
                        const order = draftPattern.indexOf(idx);
                        return (
                          <button
                            key={idx}
                            type="button"
                            onClick={() => handlePatternNodeTap(idx)}
                            className={`w-8 h-8 rounded-lg font-mono text-xs flex items-center justify-center border cursor-pointer ${
                              order >= 0
                                ? 'bg-amber-500 text-slate-950 border-amber-400 font-bold'
                                : 'bg-white/5 text-slate-400 border-white/10'
                            }`}
                          >
                            {order >= 0 ? order + 1 : idx + 1}
                          </button>
                        );
                      })}
                    </div>
                    <p className="text-xs text-slate-400 max-w-[220px]">
                      Нажмите по очереди минимум на 4 точки, чтобы задать свой графический ключ.
                    </p>
                  </div>
                )}
              </div>
            )}
          </section>
        </div>
      )}

      {/* ==================== TAB 3: ПЛАВНОСТЬ И БАТАРЕЯ ==================== */}
      {hubTab === 'smoothness' && (
        <div className="space-y-4">
          <section className="rounded-2xl bg-[#11151E] border border-white/10 p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Sun className="w-4 h-4 text-amber-400" />
                <h3 className="text-sm font-semibold text-white">
                  Частота кадров, параллакс и спокойный свет
                </h3>
              </div>
              <span className="text-xs text-slate-400">Баланс 60–120 FPS и батареи</span>
            </div>

            {/* Time of Day Mood Switcher */}
            <div className="space-y-1.5">
              <span className="text-xs text-slate-300 block">
                Оттенки и свет под время суток
              </span>
              <div className="grid grid-cols-5 gap-1 p-1 rounded-xl bg-[#0A0D14] border border-white/8 text-xs">
                {(
                  [
                    { id: 'auto', label: 'Авто' },
                    { id: 'morning', label: 'Утро' },
                    { id: 'day', label: 'День' },
                    { id: 'evening', label: 'Вечер' },
                    { id: 'night', label: 'Ночь' },
                  ] as Array<{ id: TimeOfDayMood; label: string }>
                ).map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => onConfigChange({ timeOfDayMood: m.id })}
                    className={`py-1.5 rounded-lg transition-colors cursor-pointer ${
                      config.timeOfDayMood === m.id
                        ? 'bg-amber-500 text-slate-950 font-semibold'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
              <button
                type="button"
                onClick={() => onConfigChange({ powerSaveMode: !config.powerSaveMode })}
                className={`p-3 rounded-xl border text-left flex items-center justify-between gap-2 cursor-pointer transition-colors ${
                  config.powerSaveMode
                    ? 'bg-emerald-500/15 border-emerald-400/70 text-white'
                    : 'bg-[#0A0D14] border-white/8 text-slate-300'
                }`}
              >
                <span className="flex items-center gap-2">
                  <Zap className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>Эко-режим анимаций (60 Hz)</span>
                </span>
                <span className="font-mono text-[11px]">
                  {config.powerSaveMode ? 'Эко' : '120 FPS'}
                </span>
              </button>

              <button
                type="button"
                onClick={() => onConfigChange({ calmReadingLight: !config.calmReadingLight })}
                className={`p-3 rounded-xl border text-left flex items-center justify-between gap-2 cursor-pointer transition-colors ${
                  config.calmReadingLight
                    ? 'bg-indigo-500/20 border-indigo-400/70 text-white'
                    : 'bg-[#0A0D14] border-white/8 text-slate-300'
                }`}
              >
                <span className="flex items-center gap-2">
                  <Moon className="w-4 h-4 text-indigo-300 shrink-0" />
                  <span>Спокойный свет / режим ночи</span>
                </span>
                <span className="font-mono text-[11px]">
                  {config.calmReadingLight ? 'Вкл' : 'Обычный'}
                </span>
              </button>

              <button
                type="button"
                onClick={() => onConfigChange({ pauseOnScreenOff: !config.pauseOnScreenOff })}
                className={`p-3 rounded-xl border text-left flex items-center justify-between gap-2 cursor-pointer transition-colors sm:col-span-2 ${
                  config.pauseOnScreenOff
                    ? 'bg-white/10 border-white/25 text-white'
                    : 'bg-[#0A0D14] border-white/8 text-slate-300'
                }`}
              >
                <span className="flex items-center gap-2">
                  <BatteryCharging className="w-4 h-4 text-amber-400 shrink-0" />
                  <span>Авто-пауза датчиков и бликов при выключенном дисплее</span>
                </span>
                <span className="font-mono text-[11px]">
                  {config.pauseOnScreenOff ? 'Вкл' : 'Выкл'}
                </span>
              </button>
            </div>

            {/* Parallax Range or Off */}
            <div className="space-y-2 pt-2 border-t border-white/8 text-xs">
              <div className="flex items-center justify-between gap-2">
                <span className="text-slate-300">
                  Сила параллакса при наклоне (до 10 px)
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      onConfigChange({ parallaxPx: config.parallaxPx > 0 ? 0 : 8 })
                    }
                    className={`px-2.5 py-1 rounded-lg border text-[11px] cursor-pointer ${
                      config.parallaxPx <= 0
                        ? 'bg-amber-500/20 border-amber-400 text-amber-200'
                        : 'bg-[#0A0D14] border-white/10 text-slate-400'
                    }`}
                  >
                    {config.parallaxPx <= 0 ? 'Параллакс выкл' : 'Выключить'}
                  </button>
                  <span className="font-mono text-amber-400 tabular-nums w-10 text-right">
                    {config.parallaxPx <= 0
                      ? '0 px'
                      : `${Math.max(4, Math.min(10, config.parallaxPx))} px`}
                  </span>
                </div>
              </div>
              <input
                type="range"
                min="0"
                max="10"
                step="1"
                value={config.parallaxPx <= 0 ? 0 : Math.max(4, Math.min(10, config.parallaxPx))}
                onChange={(e) => {
                  const val = Number(e.target.value);
                  onConfigChange({ parallaxPx: val === 0 ? 0 : Math.max(4, val) });
                }}
                className="w-full accent-amber-400"
              />
            </div>
          </section>

          {/* Collapsible Spring Physics */}
          <section className="rounded-2xl bg-[#11151E] border border-white/10 overflow-hidden">
            <button
              type="button"
              onClick={() => setPhysicsOpen((o) => !o)}
              className="w-full px-4 py-3 flex items-center justify-between text-xs font-medium text-slate-300 hover:text-white cursor-pointer"
            >
              <span className="flex items-center gap-2">
                <Sliders className="w-3.5 h-3.5 text-amber-400" />
                <span>Параметры пружинной физики и света</span>
              </span>
              {physicsOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </button>

            {physicsOpen && (
              <div className="px-4 pb-4 pt-2 border-t border-white/8 space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
                  <label className="space-y-1">
                    <div className="flex justify-between text-slate-300">
                      <span>Жёсткость пружины</span>
                      <span className="font-mono text-amber-400 tabular-nums">
                        {config.stiffness}
                      </span>
                    </div>
                    <input
                      type="range"
                      min="160"
                      max="520"
                      step="10"
                      value={config.stiffness}
                      onChange={(e) => onConfigChange({ stiffness: Number(e.target.value) })}
                      className="w-full accent-amber-400"
                    />
                  </label>

                  <label className="space-y-1">
                    <div className="flex justify-between text-slate-300">
                      <span>Затухание</span>
                      <span className="font-mono text-amber-400 tabular-nums">
                        {config.damping}
                      </span>
                    </div>
                    <input
                      type="range"
                      min="16"
                      max="44"
                      step="1"
                      value={config.damping}
                      onChange={(e) => onConfigChange({ damping: Number(e.target.value) })}
                      className="w-full accent-amber-400"
                    />
                  </label>

                  <label className="space-y-1">
                    <div className="flex justify-between text-slate-300">
                      <span>Блик стекла</span>
                      <span className="font-mono text-amber-400 tabular-nums">
                        {Math.round(config.specularIntensity * 100)}%
                      </span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="1"
                      step="0.02"
                      value={config.specularIntensity}
                      onChange={(e) =>
                        onConfigChange({ specularIntensity: Number(e.target.value) })
                      }
                      className="w-full accent-amber-400"
                    />
                  </label>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onConfigChange({ autoTilt: !config.autoTilt })}
                    className={`px-3 py-1.5 rounded-lg border text-xs cursor-pointer ${
                      config.autoTilt
                        ? 'bg-white/14 border-white/25 text-white'
                        : 'bg-[#0A0D14] border-white/10 text-slate-400'
                    }`}
                  >
                    {config.autoTilt ? 'Авто-наклон гироскопа: Вкл' : 'Авто-наклон гироскопа: Выкл'}
                  </button>
                </div>
              </div>
            )}
          </section>
        </div>
      )}

      {/* ==================== TAB 4: УВЕДОМЛЕНИЯ И МЕДИА ==================== */}
      {hubTab === 'notifications' && (
        <div className="space-y-4">
          <section className="rounded-2xl bg-[#11151E] border border-white/10 p-5 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Bell className="w-4 h-4 text-amber-400" />
                <h3 className="text-sm font-semibold text-white">
                  Приватность уведомлений и мини-плеер
                </h3>
              </div>
              <span className="text-xs text-slate-400">Без визуального шума</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
              <button
                type="button"
                onClick={() => onConfigChange({ showNotifications: !config.showNotifications })}
                className={`p-3 rounded-xl border text-left flex items-center justify-between gap-2 cursor-pointer transition-colors ${
                  config.showNotifications
                    ? 'bg-white/10 border-white/25 text-white'
                    : 'bg-[#0A0D14] border-white/8 text-slate-400'
                }`}
              >
                <span className="flex items-center gap-2">
                  <Bell className="w-4 h-4 text-amber-400 shrink-0" />
                  <span>Показывать карточки уведомлений</span>
                </span>
                <span className="font-mono text-[11px]">
                  {config.showNotifications ? 'Вкл' : 'Выкл'}
                </span>
              </button>

              <button
                type="button"
                onClick={() =>
                  onConfigChange({ hideNotificationText: !config.hideNotificationText })
                }
                className={`p-3 rounded-xl border text-left flex items-center justify-between gap-2 cursor-pointer transition-colors ${
                  config.hideNotificationText
                    ? 'bg-amber-500/15 border-amber-400/70 text-white'
                    : 'bg-[#0A0D14] border-white/8 text-slate-300'
                }`}
              >
                <span className="flex items-center gap-2">
                  <EyeOff className="w-4 h-4 text-amber-400 shrink-0" />
                  <span>Скрывать текст до разблокировки</span>
                </span>
                <span className="font-mono text-[11px]">
                  {config.hideNotificationText ? 'Скрыто' : 'Открыто'}
                </span>
              </button>

              <button
                type="button"
                onClick={() => onConfigChange({ dndEnabled: !config.dndEnabled })}
                className={`p-3 rounded-xl border text-left flex items-center justify-between gap-2 cursor-pointer transition-colors ${
                  config.dndEnabled
                    ? 'bg-indigo-500/20 border-indigo-400/70 text-white'
                    : 'bg-[#0A0D14] border-white/8 text-slate-300'
                }`}
              >
                <span className="flex items-center gap-2">
                  <BellOff className="w-4 h-4 text-indigo-300 shrink-0" />
                  <span>Тихий режим (Не беспокоить)</span>
                </span>
                <span className="font-mono text-[11px]">
                  {config.dndEnabled ? 'Тихо' : 'Обычный'}
                </span>
              </button>

              <button
                type="button"
                onClick={() => onConfigChange({ showMiniPlayer: !config.showMiniPlayer })}
                className={`p-3 rounded-xl border text-left flex items-center justify-between gap-2 cursor-pointer transition-colors ${
                  config.showMiniPlayer
                    ? 'bg-white/10 border-white/25 text-white'
                    : 'bg-[#0A0D14] border-white/8 text-slate-400'
                }`}
              >
                <span className="flex items-center gap-2">
                  <Music className="w-4 h-4 text-amber-400 shrink-0" />
                  <span>Компактный мини-плеер</span>
                </span>
                <span className="font-mono text-[11px]">
                  {config.showMiniPlayer ? 'Вкл' : 'Выкл'}
                </span>
              </button>
            </div>

            {/* Per-app notification visibility filters */}
            <div className="pt-3 border-t border-white/8 space-y-2.5">
              <span className="text-xs font-medium text-slate-200 block">
                Какие приложения показывать на экране блокировки
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                {notifApps.map((appName) => {
                  const enabled = config.notificationAppFilter?.[appName] !== false;
                  return (
                    <button
                      key={appName}
                      type="button"
                      onClick={() =>
                        onConfigChange({
                          notificationAppFilter: {
                            ...config.notificationAppFilter,
                            [appName]: !enabled,
                          },
                        })
                      }
                      className={`p-3 rounded-xl border text-left flex items-center justify-between text-xs cursor-pointer transition-colors ${
                        enabled
                          ? 'bg-amber-500/12 border-amber-400/60 text-white'
                          : 'bg-[#0A0D14] border-white/8 text-slate-400'
                      }`}
                    >
                      <span className="font-medium">{appName}</span>
                      <span className="font-mono text-[11px]">
                        {enabled ? 'Вкл' : 'Скрыто'}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </section>
        </div>
      )}

      {/* ==================== TAB 5: СИСТЕМА И ЛАУНЧЕР ==================== */}
      {hubTab === 'system' && (
        <div className="space-y-4">
          {/* Background Service & Android Permissions */}
          <section className="rounded-2xl bg-[#11151E] border border-white/10 p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <Cpu className="w-4 h-4 text-amber-400" />
                <div>
                  <h3 className="text-sm font-semibold text-white">
                    Системные доступы и фоновый сервис
                  </h3>
                  <p className="text-xs text-slate-400">
                    Состояние разрешений и совместимость с MIUI, OneUI, ColorOS и Android 8–15+.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onOpenAndroidSetup}
                className="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/16 text-xs font-semibold text-white cursor-pointer whitespace-nowrap"
              >
                Инструкция Android
              </button>
            </div>

            <div className="divide-y divide-white/8">
              {systemChecks.map((item) => (
                <div
                  key={item.id}
                  className="py-2.5 flex items-center justify-between gap-3 text-xs"
                >
                  <div>
                    <span className="font-medium text-white">{item.title}</span>
                    <span className="text-slate-500 ml-2 font-mono text-[11px]">
                      {item.code}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={item.onToggle}
                    className={`px-3 py-1 rounded-lg font-medium cursor-pointer ${
                      item.ok
                        ? 'bg-emerald-500/15 text-emerald-300'
                        : 'bg-amber-500 text-slate-950 font-semibold'
                    }`}
                  >
                    {item.ok ? 'Выдано' : 'Исправить'}
                  </button>
                </div>
              ))}
            </div>

            {/* Emergency Safe Reset */}
            <div className="pt-3 border-t border-white/8 flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="text-xs font-semibold text-white">
                  Экстренный безопасный сброс
                </div>
                <p className="text-xs text-slate-400">
                  Мгновенный возврат к стабильному пресету и читаемым цветам.
                </p>
              </div>
              <button
                type="button"
                onClick={onResetDefaults}
                className="px-4 py-2 rounded-xl bg-white/8 hover:bg-amber-500/18 border border-white/12 hover:border-amber-400/60 text-xs font-semibold text-slate-200 hover:text-amber-200 flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Безопасный сброс</span>
              </button>
            </div>
          </section>

          {/* Future Home Screen (Launcher Module Reserve) */}
          <section className="rounded-2xl bg-[#11151E] border border-white/10 p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <LayoutGrid className="w-4 h-4 text-amber-400" />
                <div>
                  <h3 className="text-sm font-semibold text-white">
                    Будущий домашний экран (Launcher)
                  </h3>
                  <p className="text-xs text-slate-400">
                    Задел для роли лаунчера (<span className="font-mono">RoleManager.ROLE_HOME</span>), сетки ярлыков и общего слоя глубины.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => onStateChange('HOME_PLACEHOLDER')}
                className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-semibold cursor-pointer whitespace-nowrap"
              >
                Перейти на рабочий стол
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
              <div className="p-3 rounded-xl bg-[#0A0D14] border border-white/8">
                <div className="font-semibold text-white">Общий Слой 1</div>
                <p className="text-slate-400 mt-1">
                  Обои и маска глубины не перезагружаются при свайпе вверх.
                </p>
              </div>
              <div className="p-3 rounded-xl bg-[#0A0D14] border border-white/8">
                <div className="font-semibold text-white">Единый стиль плиток</div>
                <p className="text-slate-400 mt-1">
                  Док, поиск и виджеты наследуют материал часов ({CLOCK_MATERIALS.find((m) => m.id === config.clockMaterial)?.name}).
                </p>
              </div>
              <div className="p-3 rounded-xl bg-[#0A0D14] border border-white/8">
                <div className="font-semibold text-white">Сетка и роль HOME</div>
                <p className="text-slate-400 mt-1">
                  Intent-фильтр <span className="font-mono">CATEGORY_HOME</span> уже добавлен в AndroidManifest.
                </p>
              </div>
            </div>
          </section>

          {/* Direct State Test Strip */}
          <section className="rounded-2xl bg-[#11151E] border border-white/10 p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs text-slate-300">
              <Smartphone className="w-4 h-4 text-amber-400" />
              <span>Быстрое переключение состояния оболочки:</span>
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              {(
                ['LOCKED', 'EDIT_MODE', 'UNLOCKING', 'HOME_PLACEHOLDER'] as LockscreenState[]
              ).map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => onStateChange(st)}
                  className={`py-1.5 px-2.5 rounded-lg font-mono text-[11px] border cursor-pointer ${
                    shellState === st
                      ? 'bg-amber-500/15 border-amber-400 text-white'
                      : 'bg-[#0A0D14] border-white/8 text-slate-400'
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>
          </section>
        </div>
      )}
    </div>
  );
};
