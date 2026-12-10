import React, { useEffect, useState } from 'react';
import { Check, Download } from 'lucide-react';
import {
  AndroidPhonePrototype,
  type PrototypeConfig,
  type WallpaperLuminanceStats,
} from './components/AndroidPhonePrototype';
import { ArchitecturePanel } from './components/ArchitecturePanel';
import { KotlinCodePanel } from './components/KotlinCodePanel';
import { OnboardingWizardModal } from './components/OnboardingWizardModal';
import { PrototypeControlsPanel } from './components/PrototypeControlsPanel';
import { RoadmapPanel } from './components/RoadmapPanel';
import {
  SmartMatchPanel,
  type SmartMatchResult,
} from './components/SmartMatchPanel';
import {
  KOTLIN_FILES,
  WALLPAPER_PRESETS,
  type LockscreenProfile,
  type LockscreenState,
} from './data/catalog';

type WorkspaceTab = 'prototype' | 'smart-match' | 'architecture' | 'code' | 'roadmap';

const STORAGE_KEY = 'aether_shell_config_v3';

const DEFAULT_PRESET = WALLPAPER_PRESETS[0];

const DEFAULT_PROFILES: LockscreenProfile[] = [
  {
    id: 'prof-1',
    name: 'Титан · Глубина',
    presetId: WALLPAPER_PRESETS[0].id,
    customWallpaperUrl: null,
    clockVariant: WALLPAPER_PRESETS[0].clockVariant,
    clockColor: WALLPAPER_PRESETS[0].clockColor,
    clockScale: WALLPAPER_PRESETS[0].defaultScale,
    clockStretchY: WALLPAPER_PRESETS[0].defaultStretchY,
    depthEnabled: true,
    clockBehindSubject: true,
    depthMode: 'auto-subject',
    depthThreshold: WALLPAPER_PRESETS[0].defaultDepthThreshold,
    depthTopCutoff: WALLPAPER_PRESETS[0].defaultDepthTopCutoff,
    specularIntensity: 0.72,
    parallaxPx: 8,
    frameOverlay: 'none',
    microGrain: true,
    adaptiveContrast: true,
    widgets: ['event', 'battery'],
    leftShortcut: 'flashlight',
    rightShortcut: 'camera',
    autoPalette: true,
    showMiniPlayer: true,
    showNotifications: true,
    hideNotificationText: false,
    dndEnabled: false,
    powerSaveMode: false,
    timeOfDayMood: 'auto',
    clockMaterial: 'liquid-glass',
    clockFont: 'condensed',
    autoOcclusionGuard: true,
    clockOffsetY: 0,
    calmReadingLight: false,
  },
  {
    id: 'prof-2',
    name: 'Базальт · Арка',
    presetId: WALLPAPER_PRESETS[1].id,
    customWallpaperUrl: null,
    clockVariant: WALLPAPER_PRESETS[1].clockVariant,
    clockColor: WALLPAPER_PRESETS[1].clockColor,
    clockScale: WALLPAPER_PRESETS[1].defaultScale,
    clockStretchY: WALLPAPER_PRESETS[1].defaultStretchY,
    depthEnabled: true,
    clockBehindSubject: true,
    depthMode: 'auto-subject',
    depthThreshold: WALLPAPER_PRESETS[1].defaultDepthThreshold,
    depthTopCutoff: WALLPAPER_PRESETS[1].defaultDepthTopCutoff,
    specularIntensity: 0.75,
    parallaxPx: 6,
    frameOverlay: 'arch',
    microGrain: true,
    adaptiveContrast: true,
    widgets: ['weather', 'music'],
    leftShortcut: 'timer',
    rightShortcut: 'notes',
    autoPalette: true,
    showMiniPlayer: true,
    showNotifications: true,
    hideNotificationText: true,
    dndEnabled: false,
    powerSaveMode: false,
    timeOfDayMood: 'evening',
    clockMaterial: 'brushed-chrome',
    clockFont: 'editorial-serif',
    autoOcclusionGuard: true,
    clockOffsetY: 0,
    calmReadingLight: false,
  },
];

const INITIAL_CONFIG: PrototypeConfig = {
  activeProfileId: DEFAULT_PROFILES[0].id,
  presetId: DEFAULT_PRESET.id,
  customWallpaperUrl: null,
  clockVariant: DEFAULT_PRESET.clockVariant,
  clockColor: DEFAULT_PRESET.clockColor,
  clockScale: DEFAULT_PRESET.defaultScale,
  clockStretchY: DEFAULT_PRESET.defaultStretchY,
  depthEnabled: DEFAULT_PRESET.defaultDepthEnabled,
  clockBehindSubject: DEFAULT_PRESET.defaultClockBehindSubject,
  depthMode: 'auto-subject',
  depthThreshold: DEFAULT_PRESET.defaultDepthThreshold,
  depthTopCutoff: DEFAULT_PRESET.defaultDepthTopCutoff,
  specularIntensity: 0.72,
  parallaxPx: DEFAULT_PRESET.defaultParallaxPx,
  frameOverlay: 'none',
  microGrain: true,
  adaptiveContrast: true,
  stiffness: DEFAULT_PRESET.defaultStiffness,
  damping: DEFAULT_PRESET.defaultDamping,
  autoTilt: false,
  explodedView: false,
  widgets: ['event', 'battery'],
  leftShortcut: 'flashlight',
  rightShortcut: 'camera',
  authMethod: 'pattern',
  pinCode: '1234',
  patternNodes: [0, 1, 2, 4, 6, 7, 8],
  autoPalette: true,
  showMiniPlayer: true,
  showNotifications: true,
  hideNotificationText: false,
  dndEnabled: false,
  powerSaveMode: false,
  timeOfDayMood: 'auto',
  clockMaterial: 'liquid-glass',
  clockFont: 'condensed',
  autoOcclusionGuard: true,
  clockOffsetY: 0,
  calmReadingLight: false,
  lockscreenActive: true,
  systemOverlayGranted: true,
  notificationListenerGranted: true,
  batteryUnrestricted: false,
  pauseOnScreenOff: true,
  notificationAppFilter: {
    Telegram: true,
    Календарь: true,
    Доставка: true,
  },
  onboardingCompleted: false,
};

const NAV_TABS: Array<{ id: WorkspaceTab; label: string }> = [
  { id: 'prototype', label: 'Настройка' },
  { id: 'smart-match', label: 'Умный поиск' },
  { id: 'architecture', label: 'На телефон' },
  { id: 'code', label: 'Kotlin код' },
  { id: 'roadmap', label: 'Промпт ИИ' },
];

export default function App() {
  const [activeTab, setActiveTab] = useState<WorkspaceTab>('prototype');
  const [shellState, setShellState] = useState<LockscreenState>('LOCKED');
  const [selectedKotlinId, setSelectedKotlinId] = useState<string>(KOTLIN_FILES[0].id);
  const [exported, setExported] = useState(false);
  const [fullscreenPhone, setFullscreenPhone] = useState(false);
  const [onboardingOpen, setOnboardingOpen] = useState(false);
  const [wakeTestCount, setWakeTestCount] = useState(0);
  const [lumStats, setLumStats] = useState<WallpaperLuminanceStats>({
    topLuminance: 0.3,
    clockLuminance: 0.35,
    widgetLuminance: 0.25,
  });

  const [profiles, setProfiles] = useState<LockscreenProfile[]>(DEFAULT_PROFILES);

  const [config, setConfig] = useState<PrototypeConfig>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        return { ...INITIAL_CONFIG, ...JSON.parse(saved), customWallpaperUrl: null };
      }
    } catch {
      // Ignore storage errors
    }
    return INITIAL_CONFIG;
  });

  useEffect(() => {
    try {
      const { customWallpaperUrl: _omit, ...serializable } = config;
      localStorage.setItem(STORAGE_KEY, JSON.stringify(serializable));
    } catch {
      // Ignore storage errors
    }
  }, [config]);

  const updateConfig = (patch: Partial<PrototypeConfig>) => {
    setConfig((prev) => {
      const next = { ...prev, ...patch };
      setProfiles((list) =>
        list.map((p) =>
          p.id === next.activeProfileId
            ? {
                ...p,
                presetId: next.presetId,
                customWallpaperUrl: next.customWallpaperUrl,
                clockVariant: next.clockVariant,
                clockColor: next.clockColor,
                clockScale: next.clockScale,
                clockStretchY: next.clockStretchY,
                depthEnabled: next.depthEnabled,
                clockBehindSubject: next.clockBehindSubject,
                depthMode: next.depthMode,
                depthThreshold: next.depthThreshold,
                depthTopCutoff: next.depthTopCutoff,
                specularIntensity: next.specularIntensity,
                parallaxPx: next.parallaxPx,
                frameOverlay: next.frameOverlay,
                microGrain: next.microGrain,
                adaptiveContrast: next.adaptiveContrast,
                widgets: next.widgets,
                leftShortcut: next.leftShortcut,
                rightShortcut: next.rightShortcut,
                autoPalette: next.autoPalette,
                showMiniPlayer: next.showMiniPlayer,
                showNotifications: next.showNotifications,
                hideNotificationText: next.hideNotificationText,
                dndEnabled: next.dndEnabled,
                powerSaveMode: next.powerSaveMode,
                timeOfDayMood: next.timeOfDayMood,
                clockMaterial: next.clockMaterial,
                clockFont: next.clockFont,
                autoOcclusionGuard: next.autoOcclusionGuard,
                clockOffsetY: next.clockOffsetY,
                calmReadingLight: next.calmReadingLight,
              }
            : p
        )
      );
      return next;
    });
  };

  const handleSelectProfile = (id: string) => {
    const target = profiles.find((p) => p.id === id);
    if (!target) return;
    setConfig((prev) => ({
      ...prev,
      activeProfileId: target.id,
      presetId: target.presetId,
      customWallpaperUrl: target.customWallpaperUrl,
      clockVariant: target.clockVariant,
      clockColor: target.clockColor,
      clockScale: target.clockScale,
      clockStretchY: target.clockStretchY,
      depthEnabled: target.depthEnabled,
      clockBehindSubject: target.clockBehindSubject,
      depthMode: target.depthMode,
      depthThreshold: target.depthThreshold,
      depthTopCutoff: target.depthTopCutoff,
      specularIntensity: target.specularIntensity,
      parallaxPx: target.parallaxPx,
      frameOverlay: target.frameOverlay,
      microGrain: target.microGrain,
      adaptiveContrast: target.adaptiveContrast,
      widgets: target.widgets,
      leftShortcut: target.leftShortcut,
      rightShortcut: target.rightShortcut,
      autoPalette: target.autoPalette,
      showMiniPlayer: target.showMiniPlayer,
      showNotifications: target.showNotifications,
      hideNotificationText: target.hideNotificationText,
      dndEnabled: target.dndEnabled,
      powerSaveMode: target.powerSaveMode,
      timeOfDayMood: target.timeOfDayMood,
      clockMaterial: target.clockMaterial,
      clockFont: target.clockFont,
      autoOcclusionGuard: target.autoOcclusionGuard,
      clockOffsetY: target.clockOffsetY,
      calmReadingLight: target.calmReadingLight,
    }));
  };

  const handleAddProfile = () => {
    const idx = profiles.length + 1;
    const preset = WALLPAPER_PRESETS[(idx - 1) % WALLPAPER_PRESETS.length];
    const newProfile: LockscreenProfile = {
      id: `prof-${Date.now()}`,
      name: `Экран ${idx}`,
      presetId: preset.id,
      customWallpaperUrl: null,
      clockVariant: preset.clockVariant,
      clockColor: preset.clockColor,
      clockScale: preset.defaultScale,
      clockStretchY: preset.defaultStretchY,
      depthEnabled: true,
      clockBehindSubject: true,
      depthMode: 'auto-subject',
      depthThreshold: preset.defaultDepthThreshold,
      depthTopCutoff: preset.defaultDepthTopCutoff,
      specularIntensity: 0.72,
      parallaxPx: preset.defaultParallaxPx,
      frameOverlay: 'none',
      microGrain: true,
      adaptiveContrast: true,
      widgets: ['weather', 'battery'],
      leftShortcut: 'flashlight',
      rightShortcut: 'camera',
      autoPalette: true,
      showMiniPlayer: true,
      showNotifications: true,
      hideNotificationText: false,
      dndEnabled: false,
      powerSaveMode: false,
      timeOfDayMood: 'auto',
      clockMaterial: 'liquid-glass',
      clockFont: 'condensed',
      autoOcclusionGuard: true,
      clockOffsetY: 0,
      calmReadingLight: false,
    };
    setProfiles((prev) => [...prev, newProfile]);
    setConfig((prev) => ({
      ...prev,
      activeProfileId: newProfile.id,
      presetId: newProfile.presetId,
      customWallpaperUrl: null,
      clockVariant: newProfile.clockVariant,
      clockColor: newProfile.clockColor,
      clockScale: newProfile.clockScale,
      clockStretchY: newProfile.clockStretchY,
      depthEnabled: newProfile.depthEnabled,
      clockBehindSubject: newProfile.clockBehindSubject,
      depthMode: newProfile.depthMode,
      depthThreshold: newProfile.depthThreshold,
      depthTopCutoff: newProfile.depthTopCutoff,
      frameOverlay: newProfile.frameOverlay,
      microGrain: newProfile.microGrain,
      adaptiveContrast: newProfile.adaptiveContrast,
      widgets: newProfile.widgets,
      autoPalette: newProfile.autoPalette,
      showMiniPlayer: newProfile.showMiniPlayer,
      showNotifications: newProfile.showNotifications,
      hideNotificationText: newProfile.hideNotificationText,
      dndEnabled: newProfile.dndEnabled,
      powerSaveMode: newProfile.powerSaveMode,
      timeOfDayMood: newProfile.timeOfDayMood,
      clockMaterial: newProfile.clockMaterial,
      clockFont: newProfile.clockFont,
      autoOcclusionGuard: newProfile.autoOcclusionGuard,
      clockOffsetY: newProfile.clockOffsetY,
      calmReadingLight: newProfile.calmReadingLight,
    }));
  };

  const handleUploadWallpaper = (file: File) => {
    const objectUrl = URL.createObjectURL(file);
    updateConfig({
      customWallpaperUrl: objectUrl,
      depthMode: 'auto-subject',
      depthEnabled: true,
      clockBehindSubject: true,
      depthTopCutoff: 0.16,
      depthThreshold: 58,
      autoPalette: true,
    });
  };

  const handleSafeReset = () => {
    setProfiles(DEFAULT_PROFILES);
    setConfig(INITIAL_CONFIG);
    setShellState('LOCKED');
  };

  const handleExportStarterBundle = () => {
    const bundleText = KOTLIN_FILES.map(
      (f) => `/* ======================================================\n * ${f.path}\n * ====================================================== */\n\n${f.code}\n\n`
    ).join('\n');

    const blob = new Blob([bundleText], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'aether-shell-android-starter.kt.txt';
    a.click();
    URL.revokeObjectURL(url);

    setExported(true);
    window.setTimeout(() => setExported(false), 2000);
  };

  const handleSmartMatchSelect = (item: SmartMatchResult) => {
    if (item.kind === 'preset' && item.presetId) {
      const preset = WALLPAPER_PRESETS.find((p) => p.id === item.presetId);
      if (preset) {
        updateConfig({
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
        });
        setShellState('LOCKED');
        setActiveTab('prototype');
      }
      return;
    }

    if (item.kind === 'kotlin' && item.fileId) {
      setSelectedKotlinId(item.fileId);
      setActiveTab('code');
      return;
    }

    if (item.kind === 'permission') {
      setActiveTab('architecture');
      return;
    }

    if (item.kind === 'capability') {
      setActiveTab('roadmap');
    }
  };

  return (
    <div className="min-h-screen bg-[#090B10] text-[#F4F5F7] flex flex-col">
      {/* Strict 3-Zone Top Navigation Bar */}
      <header className="border-b border-white/8 bg-[#090B10]/95">
        <div className="max-w-[1440px] mx-auto px-6 h-16 flex items-center justify-between gap-8">
          <button
            type="button"
            onClick={() => setActiveTab('prototype')}
            className="font-display text-lg font-bold tracking-tight text-white whitespace-nowrap shrink-0 cursor-pointer"
          >
            Aether Shell
          </button>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium">
            {NAV_TABS.map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`py-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer border-b-2 ${
                    active
                      ? 'text-white border-amber-400'
                      : 'text-slate-400 border-transparent hover:text-slate-200'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </nav>

          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={handleExportStarterBundle}
              className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-semibold flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {exported ? (
                <Check className="w-3.5 h-3.5" />
              ) : (
                <Download className="w-3.5 h-3.5" />
              )}
              <span>{exported ? 'Скачано' : 'Экспорт Android'}</span>
            </button>
          </div>
        </div>

        <nav className="flex md:hidden items-center gap-4 px-6 pb-3 overflow-x-auto text-xs font-medium border-t border-white/6 pt-2.5">
          {NAV_TABS.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`whitespace-nowrap shrink-0 pb-1 border-b-2 cursor-pointer ${
                  active
                    ? 'text-white border-amber-400'
                    : 'text-slate-400 border-transparent'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </nav>
      </header>

      {/* Main Split Workbench */}
      <main className="flex-1 max-w-[1440px] w-full mx-auto px-6 py-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <section
          className={`${
            fullscreenPhone
              ? 'lg:col-span-12 py-4'
              : 'lg:col-span-5 xl:col-span-4 lg:sticky lg:top-8'
          } flex flex-col items-center`}
        >
          <AndroidPhonePrototype
            shellState={shellState}
            onStateChange={setShellState}
            config={config}
            onConfigChange={updateConfig}
            profiles={profiles}
            onSelectProfile={handleSelectProfile}
            onAddProfile={handleAddProfile}
            onUploadWallpaper={handleUploadWallpaper}
            onSafeReset={handleSafeReset}
            fullscreen={fullscreenPhone}
            onToggleFullscreen={() => setFullscreenPhone((f) => !f)}
            onLuminanceUpdate={setLumStats}
            externalWakeTrigger={wakeTestCount}
          />
        </section>

        {!fullscreenPhone && (
          <section className="lg:col-span-7 xl:col-span-8 min-w-0">
            {activeTab === 'prototype' && (
              <PrototypeControlsPanel
                shellState={shellState}
                onStateChange={setShellState}
                config={config}
                onConfigChange={updateConfig}
                profiles={profiles}
                onSelectProfile={handleSelectProfile}
                onAddProfile={handleAddProfile}
                onResetDefaults={handleSafeReset}
                onUploadWallpaper={handleUploadWallpaper}
                onOpenAndroidSetup={() => setActiveTab('architecture')}
                onOpenOnboarding={() => setOnboardingOpen(true)}
                onTriggerWakeTest={() => {
                  setShellState('LOCKED');
                  setWakeTestCount((c) => c + 1);
                }}
                lumStats={lumStats}
              />
            )}

            {activeTab === 'smart-match' && (
              <SmartMatchPanel onSelectMatch={handleSmartMatchSelect} />
            )}

            {activeTab === 'architecture' && (
              <ArchitecturePanel
                onOpenKotlinFile={(fileId) => {
                  setSelectedKotlinId(fileId);
                  setActiveTab('code');
                }}
              />
            )}

            {activeTab === 'code' && (
              <KotlinCodePanel
                selectedFileId={selectedKotlinId}
                onSelectFile={setSelectedKotlinId}
              />
            )}

            {activeTab === 'roadmap' && (
              <RoadmapPanel
                config={config}
                profiles={profiles}
                onSelectPresetTab={() => setActiveTab('prototype')}
              />
            )}
          </section>
        )}
      </main>

      {onboardingOpen && (
        <OnboardingWizardModal
          config={config}
          onConfigChange={updateConfig}
          onStateChange={setShellState}
          onTriggerWakeTest={() => {
            setShellState('LOCKED');
            setWakeTestCount((c) => c + 1);
          }}
          onFinish={() => {
            updateConfig({ onboardingCompleted: true });
            setOnboardingOpen(false);
          }}
          onClose={() => setOnboardingOpen(false)}
        />
      )}
    </div>
  );
}
