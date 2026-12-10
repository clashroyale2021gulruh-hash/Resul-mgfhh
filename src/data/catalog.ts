export type LockscreenState = 'LOCKED' | 'EDIT_MODE' | 'UNLOCKING' | 'HOME_PLACEHOLDER';

export type ClockVariant = 'obsidian-glass' | 'titanium-condensed' | 'mineral-light' | 'stacked-editorial';

export type ClockMaterial =
  | 'liquid-glass'
  | 'frosted-satin'
  | 'brushed-chrome'
  | 'ghost-rim'
  | 'adaptive-tint';

export type ClockFontFamily =
  | 'condensed'
  | 'rounded'
  | 'neo-grotesk'
  | 'editorial-serif'
  | 'tech-modular';

export type AuthMethod = 'none' | 'pattern' | 'pin' | 'biometric';

export type WidgetId = 'event' | 'battery' | 'weather' | 'steps' | 'music' | 'commute';

export type TimeOfDayMood = 'auto' | 'morning' | 'day' | 'evening' | 'night';

export type ShortcutId =
  | 'flashlight'
  | 'camera'
  | 'notes'
  | 'timer'
  | 'calculator'
  | 'music'
  | 'maps'
  | 'voice'
  | 'app'
  | 'mute';

export interface WallpaperPreset {
  id: string;
  title: string;
  subtitle: string;
  imageUrl: string;
  accentColor: string;
  specularColor: string;
  clockColor: string;
  clockVariant: ClockVariant;
  defaultScale: number;
  defaultStretchY: number;
  defaultDepthEnabled: boolean;
  defaultClockBehindSubject: boolean;
  defaultDepthThreshold: number;
  defaultDepthTopCutoff: number;
  defaultParallaxPx: number;
  defaultStiffness: number;
  defaultDamping: number;
  description: string;
}

export type FrameOverlayMode = 'none' | 'arch' | 'sphere' | 'wave';

export interface LockscreenProfile {
  id: string;
  name: string;
  presetId: string;
  customWallpaperUrl: string | null;
  clockVariant: ClockVariant;
  clockColor: string;
  clockScale: number;
  clockStretchY: number;
  depthEnabled: boolean;
  clockBehindSubject: boolean;
  depthMode: 'auto-subject' | 'dark-silhouette' | 'light-subject';
  depthThreshold: number;
  depthTopCutoff: number;
  specularIntensity: number;
  parallaxPx: number;
  frameOverlay: FrameOverlayMode;
  microGrain: boolean;
  adaptiveContrast: boolean;
  widgets: WidgetId[];
  leftShortcut: ShortcutId;
  rightShortcut: ShortcutId;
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
}

export interface ClockMaterialSpec {
  id: ClockMaterial;
  name: string;
  subtitle: string;
}

export interface ClockFontSpec {
  id: ClockFontFamily;
  name: string;
  googleFontsNote: string;
  cssFamily: string;
  weight: number;
  letterSpacing: string;
}

export interface ClockComboPreset {
  id: string;
  name: string;
  subtitle: string;
  font: ClockFontFamily;
  material: ClockMaterial;
  clockVariant: ClockVariant;
  clockColor: string;
  clockScale: number;
  clockStretchY: number;
  clockBehindSubject: boolean;
}

export interface StylePreset {
  id: string;
  name: string;
  tagline: string;
  clockVariant: ClockVariant;
  clockMaterial: ClockMaterial;
  clockFont: ClockFontFamily;
  clockColor: string;
  clockScale: number;
  clockStretchY: number;
  frameOverlay: FrameOverlayMode;
  specularIntensity: number;
  microGrain: boolean;
  adaptiveContrast: boolean;
  timeOfDayMood: TimeOfDayMood;
  dndEnabled: boolean;
  calmReadingLight: boolean;
  showMiniPlayer: boolean;
  hideNotificationText: boolean;
  leftShortcut: ShortcutId;
  rightShortcut: ShortcutId;
  widgets: WidgetId[];
}

export interface SmartNotificationItem {
  id: string;
  app: string;
  sender: string;
  summary: string;
  fullText: string;
  time: string;
  accentColor: string;
}

export interface MiniPlayerTrack {
  id: string;
  title: string;
  artist: string;
  durationSec: number;
  coverFrom: string;
  coverTo: string;
  accentColor: string;
}

export interface KotlinStarterFile {
  id: string;
  path: string;
  filename: string;
  layerTag: string;
  summary: string;
  code: string;
}

export interface AndroidPermissionSpec {
  id: string;
  permission: string;
  title: string;
  purpose: string;
  integrationNote: string;
  criticality: 'Required' | 'Optional Launcher' | 'System Safe';
}

export interface ArchitectureNode {
  id: string;
  name: string;
  path: string;
  role: string;
  gpuBudget: string;
}

export interface RoadmapCapability {
  id: string;
  title: string;
  modelOrApi: string;
  layerTarget: string;
  summary: string;
  implementationNote: string;
}

export interface SmartCatalogItem {
  id: string;
  kind: 'preset' | 'kotlin' | 'permission' | 'architecture' | 'capability';
  title: string;
  subtitle: string;
  summary: string;
  searchDocument: string;
  imagePath?: string;
  targetTab: 'prototype' | 'architecture' | 'code' | 'roadmap';
  presetId?: string;
  fileId?: string;
}

export const WALLPAPER_PRESETS: WallpaperPreset[] = [
  {
    id: 'titanium-arch',
    title: 'Титановая арка',
    subtitle: 'Монолит · Глубина объекта',
    imageUrl: '/src/assets/images/wallpaper_titanium_arch_1796918613926.jpg',
    accentColor: '#94B4D4',
    specularColor: 'rgba(186, 214, 245, 0.34)',
    clockColor: '#F4F7FB',
    clockVariant: 'titanium-condensed',
    defaultScale: 1.06,
    defaultStretchY: 1.14,
    defaultDepthEnabled: true,
    defaultClockBehindSubject: true,
    defaultDepthThreshold: 62,
    defaultDepthTopCutoff: 0.14,
    defaultParallaxPx: 8,
    defaultStiffness: 320,
    defaultDamping: 28,
    description: 'Изогнутый матовый титановый монолит перекрывает нижнюю часть часов в Слое 3 с мягким студийным бликом.',
  },
  {
    id: 'basalt-peak',
    title: 'Базальтовый пик',
    subtitle: 'Сумерки · Серебро и янтарь',
    imageUrl: '/src/assets/images/wallpaper_basalt_peak_1796918613424.jpg',
    accentColor: '#E08E45',
    specularColor: 'rgba(242, 184, 120, 0.36)',
    clockColor: '#FAF6F0',
    clockVariant: 'obsidian-glass',
    defaultScale: 1.0,
    defaultStretchY: 1.04,
    defaultDepthEnabled: true,
    defaultClockBehindSubject: true,
    defaultDepthThreshold: 74,
    defaultDepthTopCutoff: 0.44,
    defaultParallaxPx: 7,
    defaultStiffness: 300,
    defaultDamping: 26,
    description: 'Вулканическая вершина в дымке рассвета с читаемыми стеклянными цифрами и глубинным параллаксом.',
  },
  {
    id: 'dune-ridge',
    title: 'Силуэт дюны',
    subtitle: 'Рассвет · Тёплый горизонт',
    imageUrl: '/src/assets/images/wallpaper_dune_ridge_1796918613698.jpg',
    accentColor: '#E5A25D',
    specularColor: 'rgba(255, 214, 165, 0.32)',
    clockColor: '#FFFBF5',
    clockVariant: 'mineral-light',
    defaultScale: 0.98,
    defaultStretchY: 1.08,
    defaultDepthEnabled: true,
    defaultClockBehindSubject: true,
    defaultDepthThreshold: 68,
    defaultDepthTopCutoff: 0.36,
    defaultParallaxPx: 6,
    defaultStiffness: 280,
    defaultDamping: 25,
    description: 'Плавный гребень тени на фоне тёплого горизонта с тонкой типографикой и сбалансированным контрастом.',
  },
];

export const CLOCK_COLORS = [
  { id: 'ice', label: 'Titanium White', value: '#F4F7FB' },
  { id: 'amber', label: 'Warm Amber', value: '#F5C18A' },
  { id: 'slate', label: 'Cool Mist', value: '#B4D0EE' },
  { id: 'sage', label: 'Alpine Sage', value: '#BBE0CB' },
  { id: 'rose', label: 'Dusk Copper', value: '#EAB5A8' },
];

export const WIDGET_CATALOG: Array<{ id: WidgetId; label: string; sampleTitle: string; sampleValue: string }> = [
  { id: 'event', label: 'Календарь', sampleTitle: 'Событие', sampleValue: '10:30 · Синк' },
  { id: 'battery', label: 'Батарея', sampleTitle: 'Заряд', sampleValue: '84% · Быстрая' },
  { id: 'weather', label: 'Погода', sampleTitle: 'Сейчас', sampleValue: '19° Ясно' },
  { id: 'steps', label: 'Активность', sampleTitle: 'Шаги', sampleValue: '6 420 / 8k' },
  { id: 'music', label: 'Плеер', sampleTitle: 'Музыка', sampleValue: 'Ambient · Play' },
  { id: 'commute', label: 'Маршрут', sampleTitle: 'В офис', sampleValue: '18 мин · Свободно' },
];

export const SHORTCUT_CATALOG: Array<{ id: ShortcutId; label: string }> = [
  { id: 'flashlight', label: 'Фонарик' },
  { id: 'camera', label: 'Камера' },
  { id: 'notes', label: 'Заметка' },
  { id: 'timer', label: 'Таймер' },
  { id: 'calculator', label: 'Калькулятор' },
  { id: 'music', label: 'Музыка' },
  { id: 'maps', label: 'Карты' },
  { id: 'voice', label: 'Голос ИИ' },
  { id: 'app', label: 'Telegram' },
  { id: 'mute', label: 'Без звука' },
];

export const CLOCK_MATERIALS: ClockMaterialSpec[] = [
  { id: 'liquid-glass', name: 'Liquid Glass', subtitle: 'Прозрачное стекло + блик по краю' },
  { id: 'frosted-satin', name: 'Матовый сатин', subtitle: 'Плотная заливка с микро-зерном' },
  { id: 'brushed-chrome', name: 'Жидкий металл', subtitle: 'Хром с наклоняемым переливом' },
  { id: 'ghost-rim', name: 'Контурный свет', subtitle: 'Светящийся кант без заливки' },
  { id: 'adaptive-tint', name: 'Умный тон', subtitle: 'Контраст под яркость обоев' },
];

export const CLOCK_FONT_FAMILIES: ClockFontSpec[] = [
  {
    id: 'condensed',
    name: 'Вытянутый',
    googleFontsNote: 'Barlow Condensed · Bebas Neue',
    cssFamily: "'Barlow Condensed', 'Bebas Neue', sans-serif",
    weight: 700,
    letterSpacing: '-0.02em',
  },
  {
    id: 'rounded',
    name: 'Округлый',
    googleFontsNote: 'Rubik · Nunito',
    cssFamily: "'Rubik', sans-serif",
    weight: 600,
    letterSpacing: '-0.03em',
  },
  {
    id: 'neo-grotesk',
    name: 'Нео-гротеск',
    googleFontsNote: 'Outfit · Plus Jakarta',
    cssFamily: "'Outfit', 'Plus Jakarta Sans', sans-serif",
    weight: 600,
    letterSpacing: '-0.04em',
  },
  {
    id: 'editorial-serif',
    name: 'Антиква',
    googleFontsNote: 'Cormorant Garamond',
    cssFamily: "'Cormorant Garamond', serif",
    weight: 700,
    letterSpacing: '-0.02em',
  },
  {
    id: 'tech-modular',
    name: 'Техно',
    googleFontsNote: 'Chakra Petch',
    cssFamily: "'Chakra Petch', sans-serif",
    weight: 700,
    letterSpacing: '-0.02em',
  },
];

export const CLOCK_COMBO_PRESETS: ClockComboPreset[] = [
  {
    id: 'combo-obsidian-glass',
    name: 'Obsidian Glass',
    subtitle: 'Вытянутый · Жидкое стекло',
    font: 'condensed',
    material: 'liquid-glass',
    clockVariant: 'titanium-condensed',
    clockColor: '#F4F7FB',
    clockScale: 1.06,
    clockStretchY: 1.16,
    clockBehindSubject: true,
  },
  {
    id: 'combo-solar-chrome',
    name: 'Solar Chrome',
    subtitle: 'Высокий · Жидкий металл',
    font: 'condensed',
    material: 'brushed-chrome',
    clockVariant: 'titanium-condensed',
    clockColor: '#F5C18A',
    clockScale: 1.08,
    clockStretchY: 1.24,
    clockBehindSubject: true,
  },
  {
    id: 'combo-soft-mist',
    name: 'Soft Mist',
    subtitle: 'Округлый · Матовый сатин',
    font: 'rounded',
    material: 'frosted-satin',
    clockVariant: 'obsidian-glass',
    clockColor: '#EEF2F8',
    clockScale: 1.0,
    clockStretchY: 1.06,
    clockBehindSubject: false,
  },
  {
    id: 'combo-editorial-depth',
    name: 'Editorial Depth',
    subtitle: 'Антиква · Умный тон за объектом',
    font: 'editorial-serif',
    material: 'adaptive-tint',
    clockVariant: 'mineral-light',
    clockColor: '#FAF6F0',
    clockScale: 1.04,
    clockStretchY: 1.1,
    clockBehindSubject: true,
  },
];

export const STYLE_PRESETS: StylePreset[] = [
  {
    id: 'dark-minimal',
    name: 'Тёмный минимал',
    tagline: 'Строго · Приватность',
    clockVariant: 'mineral-light',
    clockMaterial: 'ghost-rim',
    clockFont: 'neo-grotesk',
    clockColor: '#F4F7FB',
    clockScale: 0.96,
    clockStretchY: 1.04,
    frameOverlay: 'none',
    specularIntensity: 0.38,
    microGrain: true,
    adaptiveContrast: true,
    timeOfDayMood: 'night',
    dndEnabled: false,
    calmReadingLight: true,
    showMiniPlayer: false,
    hideNotificationText: true,
    leftShortcut: 'flashlight',
    rightShortcut: 'camera',
    widgets: ['event', 'battery'],
  },
  {
    id: 'glass-highlights',
    name: 'Стекло и блики',
    tagline: 'Глубина · Арка · Блики',
    clockVariant: 'titanium-condensed',
    clockMaterial: 'liquid-glass',
    clockFont: 'condensed',
    clockColor: '#F4F7FB',
    clockScale: 1.06,
    clockStretchY: 1.14,
    frameOverlay: 'arch',
    specularIntensity: 0.85,
    microGrain: true,
    adaptiveContrast: true,
    timeOfDayMood: 'day',
    dndEnabled: false,
    calmReadingLight: false,
    showMiniPlayer: true,
    hideNotificationText: false,
    leftShortcut: 'flashlight',
    rightShortcut: 'camera',
    widgets: ['weather', 'battery'],
  },
  {
    id: 'light-accent',
    name: 'Светлый акцент',
    tagline: 'Утро · Тёплый металл',
    clockVariant: 'obsidian-glass',
    clockMaterial: 'brushed-chrome',
    clockFont: 'editorial-serif',
    clockColor: '#F5C18A',
    clockScale: 1.02,
    clockStretchY: 1.08,
    frameOverlay: 'wave',
    specularIntensity: 0.72,
    microGrain: false,
    adaptiveContrast: true,
    timeOfDayMood: 'morning',
    dndEnabled: false,
    calmReadingLight: false,
    showMiniPlayer: true,
    hideNotificationText: false,
    leftShortcut: 'notes',
    rightShortcut: 'timer',
    widgets: ['event', 'weather'],
  },
  {
    id: 'night-focus',
    name: 'Фокус и ночь',
    tagline: 'Не беспокоить · Бережно',
    clockVariant: 'mineral-light',
    clockMaterial: 'frosted-satin',
    clockFont: 'rounded',
    clockColor: '#B4D0EE',
    clockScale: 0.94,
    clockStretchY: 1.0,
    frameOverlay: 'none',
    specularIntensity: 0.28,
    microGrain: true,
    adaptiveContrast: true,
    timeOfDayMood: 'night',
    dndEnabled: true,
    calmReadingLight: true,
    showMiniPlayer: false,
    hideNotificationText: true,
    leftShortcut: 'timer',
    rightShortcut: 'notes',
    widgets: ['battery'],
  },
  {
    id: 'compact-music',
    name: 'Компакт и музыка',
    tagline: 'Плеер · Техно · Быстро',
    clockVariant: 'stacked-editorial',
    clockMaterial: 'adaptive-tint',
    clockFont: 'tech-modular',
    clockColor: '#BBE0CB',
    clockScale: 0.92,
    clockStretchY: 0.96,
    frameOverlay: 'sphere',
    specularIntensity: 0.65,
    microGrain: true,
    adaptiveContrast: true,
    timeOfDayMood: 'evening',
    dndEnabled: false,
    calmReadingLight: false,
    showMiniPlayer: true,
    hideNotificationText: false,
    leftShortcut: 'music',
    rightShortcut: 'calculator',
    widgets: ['weather', 'steps'],
  },
];

export const TIME_MOOD_THEMES: Record<
  Exclude<TimeOfDayMood, 'auto'>,
  {
    label: string;
    tintGradient: string;
    hotspotOpacityMul: number;
    dimOverlayOpacity: number;
    accentColor: string;
  }
> = {
  morning: {
    label: 'Утро',
    tintGradient: 'linear-gradient(180deg, rgba(255,214,160,0.20) 0%, rgba(255,188,125,0.06) 55%, rgba(12,16,24,0.22) 100%)',
    hotspotOpacityMul: 1.05,
    dimOverlayOpacity: 0.02,
    accentColor: '#F5C18A',
  },
  day: {
    label: 'День',
    tintGradient: 'linear-gradient(180deg, rgba(190,225,255,0.12) 0%, rgba(255,255,255,0.02) 55%, rgba(8,12,18,0.18) 100%)',
    hotspotOpacityMul: 1.0,
    dimOverlayOpacity: 0.0,
    accentColor: '#94B4D4',
  },
  evening: {
    label: 'Вечер',
    tintGradient: 'linear-gradient(180deg, rgba(224,126,76,0.22) 0%, rgba(86,58,118,0.14) 52%, rgba(8,10,16,0.34) 100%)',
    hotspotOpacityMul: 0.85,
    dimOverlayOpacity: 0.14,
    accentColor: '#E08E45',
  },
  night: {
    label: 'Ночь',
    tintGradient: 'linear-gradient(180deg, rgba(16,24,48,0.36) 0%, rgba(8,12,24,0.28) 55%, rgba(4,6,10,0.52) 100%)',
    hotspotOpacityMul: 0.45,
    dimOverlayOpacity: 0.34,
    accentColor: '#8B9CF6',
  },
};

export const SAMPLE_NOTIFICATIONS: SmartNotificationItem[] = [
  {
    id: 'notif-tg',
    app: 'Telegram',
    sender: 'Артём К.',
    summary: 'Новое сообщение',
    fullText: 'Скинул макет экрана и палитру — проверь на телефоне перед созвоном.',
    time: '2 мин',
    accentColor: '#60A5FA',
  },
  {
    id: 'notif-cal',
    app: 'Календарь',
    sender: 'Встреча через 25 мин',
    summary: 'Напоминание о событии',
    fullText: 'Синк по лаунчеру и анимациям перехода · Переговорка 3B.',
    time: '10:30',
    accentColor: '#F59E0B',
  },
  {
    id: 'notif-pkg',
    app: 'Доставка',
    sender: 'Курьер в пути',
    summary: 'Обновление статуса заказа',
    fullText: 'Заказ #4821 передан курьеру, ориентировочно будет у подъезда в 13:15.',
    time: '14 мин',
    accentColor: '#34D399',
  },
];

export const SAMPLE_TRACKS: MiniPlayerTrack[] = [
  {
    id: 'trk-1',
    title: 'Obsidian Horizon',
    artist: 'Kiasmos · Ambient Edit',
    durationSec: 238,
    coverFrom: '#2C4968',
    coverTo: '#0F172A',
    accentColor: '#94B4D4',
  },
  {
    id: 'trk-2',
    title: 'Solaris Drift',
    artist: 'Nils Frahm · Live',
    durationSec: 274,
    coverFrom: '#9C5528',
    coverTo: '#1E1410',
    accentColor: '#F5B87A',
  },
  {
    id: 'trk-3',
    title: 'Nocturne Glass',
    artist: 'Ólafur Arnalds',
    durationSec: 212,
    coverFrom: '#2D5248',
    coverTo: '#0E1716',
    accentColor: '#86D3BA',
  },
];

export const PROJECT_TREE: ArchitectureNode[] = [
  {
    id: 'node-root',
    name: 'AetherShellRoot.kt',
    path: 'app/src/main/java/com/aether/shell/ui/root/AetherShellRoot.kt',
    role: 'Единый корневой Box со Слоем 1 (общие обои) для LOCKED, EDIT_MODE, UNLOCKING и HOME_PLACEHOLDER.',
    gpuBudget: '0.0 ms relayout (graphicsLayer)',
  },
  {
    id: 'node-fsm',
    name: 'LockscreenStateMachine.kt',
    path: 'app/src/main/java/com/aether/shell/state/LockscreenStateMachine.kt',
    role: 'Стейт-машина 4 состояний + переключение порядка глубины (clockBehindSubject) и пружинная физика свайпа.',
    gpuBudget: 'StateFlow + Animatable',
  },
  {
    id: 'node-subject',
    name: 'SubjectDepthExtractor.kt',
    path: 'app/src/main/java/com/aether/shell/depth/SubjectDepthExtractor.kt',
    role: 'Google ML Kit SubjectSegmentation: однократно вырезает человека или объект с любого фото для Слоя 3.',
    gpuBudget: '1 раз при смене обоев (~180 ms)',
  },
  {
    id: 'node-clock',
    name: 'DepthClockLayer.kt',
    path: 'app/src/main/java/com/aether/shell/ui/lockscreen/DepthClockLayer.kt',
    role: 'Слой 2 (часы) и Слой 3 (маска объекта) с кнопкой-переключателем «за объектом / поверх объекта» и смещением виджетов.',
    gpuBudget: 'Только scale / translationY',
  },
  {
    id: 'node-auth',
    name: 'LockAuthGate.kt',
    path: 'app/src/main/java/com/aether/shell/security/LockAuthGate.kt',
    role: 'Графический ключ (3x3 Pattern), PIN-клавиатура и BiometricPrompt (отпечаток пальца) + интеграция с KeyguardManager.',
    gpuBudget: 'Canvas + RenderNode alpha',
  },
  {
    id: 'node-tilt',
    name: 'TiltParallaxSensor.kt',
    path: 'app/src/main/java/com/aether/shell/sensor/TiltParallaxSensor.kt',
    role: 'Датчик TYPE_GAME_ROTATION_VECTOR с low-pass фильтром для плавного параллакса без нагрузки на CPU.',
    gpuBudget: '60–120 Hz без рекомпозиций',
  },
];

export const ANDROID_PERMISSIONS: AndroidPermissionSpec[] = [
  {
    id: 'perm-overlay',
    permission: 'android.permission.SYSTEM_ALERT_WINDOW',
    title: 'Поверх других окон',
    purpose: 'Показывает кастомный экран блокировки при пробуждении экрана на любом Android-устройстве, даже до включения роли лаунчера.',
    integrationNote: 'Запрос через Settings.ACTION_MANAGE_OVERLAY_PERMISSION. Не перекрывает системный экстренный вызов.',
    criticality: 'Required',
  },
  {
    id: 'perm-notifications',
    permission: 'android.permission.BIND_NOTIFICATION_LISTENER_SERVICE',
    title: 'Доступ к уведомлениям',
    purpose: 'Передаёт компактные карточки сообщений, плеера и событий в Слой 4 без чтения экрана.',
    integrationNote: 'Регистрируется через NotificationListenerService в AndroidManifest.xml.',
    criticality: 'Required',
  },
  {
    id: 'perm-battery',
    permission: 'android.permission.REQUEST_IGNORE_BATTERY_OPTIMIZATIONS',
    title: 'Работа в фоне без выгрузки',
    purpose: 'Защищает сервис экрана блокировки и уведомлений от агрессивного закрытия в MIUI / HyperOS / OneUI / ColorOS.',
    integrationNote: 'Проверка PowerManager.isIgnoringBatteryOptimizations() + ссылка на автозапуск OEM.',
    criticality: 'Required',
  },
  {
    id: 'perm-media',
    permission: 'android.permission.READ_MEDIA_IMAGES',
    title: 'Доступ к галерее и обоям',
    purpose: 'Загружает фото пользователя в Слой 1 и один раз прогоняет ML Kit SubjectSegmentation для выреза человека/предмета.',
    integrationNote: 'На Android 13+ рекомендуется системный Photo Picker (PickVisualMedia).',
    criticality: 'Required',
  },
  {
    id: 'perm-home',
    permission: 'android.intent.category.HOME / RoleManager.ROLE_HOME',
    title: 'Роль домашнего экрана (Launcher)',
    purpose: 'Позволяет AetherShellRoot держать и экран блокировки, и рабочий стол в одном контейнере с общими обоями.',
    integrationNote: 'Подключается через RoleManager.createRequestRoleIntent(RoleManager.ROLE_HOME).',
    criticality: 'Optional Launcher',
  },
  {
    id: 'perm-keyguard',
    permission: 'KeyguardManager + BiometricPrompt + USE_BIOMETRIC',
    title: 'Системная защита (PIN / Графический ключ / Отпечаток)',
    purpose: 'Поддерживает отпечаток пальца, PIN и графический ключ внутри безопасного шлюза и корректно сотрудничает с системным KeyguardManager.',
    integrationNote: 'Никогда не обходит аппаратный Keystore: вызывает BiometricPrompt и requestDismissKeyguard().',
    criticality: 'System Safe',
  },
];

export const KOTLIN_FILES: KotlinStarterFile[] = [
  {
    id: 'kt-subject',
    path: 'app/src/main/java/com/aether/shell/depth/SubjectDepthExtractor.kt',
    filename: 'SubjectDepthExtractor.kt',
    layerTag: 'Layer 3 · ML Kit Subject Segmentation',
    summary: 'Автоматически вырезает человека или предмет с любых обоев из галереи один раз и кэширует PNG/Bitmap.',
    code: `package com.aether.shell.depth

import android.graphics.Bitmap
import androidx.palette.graphics.Palette
import com.google.mlkit.vision.common.InputImage
import com.google.mlkit.vision.segmentation.subject.SubjectSegmentation
import com.google.mlkit.vision.segmentation.subject.SubjectSegmentationOptions
import kotlinx.coroutines.tasks.await

data class WallpaperPaletteResult(
    val accentHex: Int,
    val clockTintHex: Int,
    val secondaryHex: Int
)

/**
 * Gradle: implementation("com.google.android.gms:play-services-mlkit-subject-segmentation:16.0.0-beta1")
 *         implementation("androidx.palette:palette-ktx:1.0.0")
 * Вызывается ОДИН РАЗ при выборе обоев; маска и автопалитра кэшируются,
 * чтобы анимация Слоя 3 работала на 120 FPS без нагрузки на CPU/GPU.
 */
class SubjectDepthExtractor {
    private val client = SubjectSegmentation.getClient(
        SubjectSegmentationOptions.Builder()
            .enableForegroundBitmap()
            .build()
    )

    suspend fun extractForegroundSubject(wallpaper: Bitmap): Bitmap? {
        return try {
            val image = InputImage.fromBitmap(wallpaper, 0)
            val result = client.process(image).await()
            result.foregroundBitmap
        } catch (e: Exception) {
            null
        }
    }

    fun extractPalette(wallpaper: Bitmap): WallpaperPaletteResult {
        val palette = Palette.from(wallpaper).maximumColorCount(12).generate()
        val accent = palette.getLightVibrantColor(palette.getDominantColor(0xFFE08E45.toInt()))
        val secondary = palette.getMutedColor(0xFF94B4D4.toInt())
        val clockTint = palette.getLightMutedColor(0xFFF4F7FB.toInt())
        return WallpaperPaletteResult(
            accentHex = accent,
            clockTintHex = clockTint,
            secondaryHex = secondary
        )
    }
}`,
  },
  {
    id: 'kt-auth',
    path: 'app/src/main/java/com/aether/shell/security/LockAuthGate.kt',
    filename: 'LockAuthGate.kt',
    layerTag: 'Security · Pattern + PIN + Biometric',
    summary: 'Интерактивный графический ключ 3x3, PIN-код и отпечаток пальца (BiometricPrompt) с проверкой через Keyguard.',
    code: `package com.aether.shell.security

import androidx.biometric.BiometricManager
import androidx.biometric.BiometricPrompt
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.gestures.detectDragGestures
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.size
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.unit.dp
import androidx.core.content.ContextCompat
import androidx.fragment.app.FragmentActivity
import kotlin.math.hypot

enum class AuthMode { NONE, PATTERN, PIN, BIOMETRIC }

fun launchSystemBiometric(
    activity: FragmentActivity,
    onSuccess: () -> Unit,
    onFallbackPinOrPattern: () -> Unit
) {
    val executor = ContextCompat.getMainExecutor(activity)
    val prompt = BiometricPrompt(
        activity,
        executor,
        object : BiometricPrompt.AuthenticationCallback() {
            override fun onAuthenticationSucceeded(result: BiometricPrompt.AuthenticationResult) {
                onSuccess()
            }
            override fun onAuthenticationError(errorCode: Int, errString: CharSequence) {
                onFallbackPinOrPattern()
            }
        }
    )
    val info = BiometricPrompt.PromptInfo.Builder()
        .setTitle("Разблокировка Aether Shell")
        .setSubtitle("Приложите палец или выберите резервный способ")
        .setAllowedAuthenticators(
            BiometricManager.Authenticators.BIOMETRIC_STRONG or
                BiometricManager.Authenticators.DEVICE_CREDENTIAL
        )
        .build()
    prompt.authenticate(info)
}

@Composable
fun PatternLockGrid(
    expectedPattern: List<Int>,
    onUnlocked: () -> Unit,
    onMismatch: () -> Unit
) {
    var selectedNodes by remember { mutableStateOf(listOf<Int>()) }
    var dragFinger by remember { mutableStateOf<Offset?>(null) }

    Box(modifier = Modifier.size(240.dp)) {
        Canvas(
            modifier = Modifier
                .matchParentSize()
                .pointerInput(expectedPattern) {
                    val cell = size.width / 3f
                    fun hitNode(pos: Offset): Int? {
                        for (i in 0 until 9) {
                            val cx = (i % 3 + 0.5f) * cell
                            val cy = (i / 3 + 0.5f) * cell
                            if (hypot(pos.x - cx, pos.y - cy) < cell * 0.34f) return i
                        }
                        return null
                    }
                    detectDragGestures(
                        onDragStart = { start ->
                            selectedNodes = hitNode(start)?.let(::listOf) ?: emptyList()
                            dragFinger = start
                        },
                        onDrag = { change, _ ->
                            change.consume()
                            dragFinger = change.position
                            hitNode(change.position)?.let { node ->
                                if (node !in selectedNodes) selectedNodes = selectedNodes + node
                            }
                        },
                        onDragEnd = {
                            if (selectedNodes == expectedPattern) onUnlocked() else onMismatch()
                            selectedNodes = emptyList()
                            dragFinger = null
                        },
                        onDragCancel = {
                            selectedNodes = emptyList()
                            dragFinger = null
                        }
                    )
                }
        ) {
            val cell = size.width / 3f
            fun centerOf(i: Int) = Offset((i % 3 + 0.5f) * cell, (i / 3 + 0.5f) * cell)

            for (k in 0 until selectedNodes.size - 1) {
                drawLine(
                    color = Color(0xFFE08E45),
                    start = centerOf(selectedNodes[k]),
                    end = centerOf(selectedNodes[k + 1]),
                    strokeWidth = 8f,
                    cap = StrokeCap.Round
                )
            }
            val last = selectedNodes.lastOrNull()
            val finger = dragFinger
            if (last != null && finger != null) {
                drawLine(
                    color = Color(0x99E08E45),
                    start = centerOf(last),
                    end = finger,
                    strokeWidth = 6f,
                    cap = StrokeCap.Round
                )
            }
            for (i in 0 until 9) {
                val active = i in selectedNodes
                drawCircle(
                    color = if (active) Color(0xFFE08E45) else Color.White.copy(alpha = 0.45f),
                    radius = if (active) 18f else 11f,
                    center = centerOf(i)
                )
            }
        }
    }
}`,
  },
  {
    id: 'kt-depth',
    path: 'app/src/main/java/com/aether/shell/ui/lockscreen/DepthClockLayer.kt',
    filename: 'DepthClockLayer.kt',
    layerTag: 'Layers 2, 3, 4 · Behind / Above Toggle',
    summary: 'Переключение «часы за объектом / часы поверх объекта» через порядок композиции и GPU graphicsLayer.',
    code: `package com.aether.shell.ui.lockscreen

import androidx.compose.foundation.Image
import androidx.compose.foundation.layout.*
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.*
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.ui.util.lerp
import com.aether.shell.state.LockscreenStyleConfig

@Composable
fun DepthClockLayer(
    style: LockscreenStyleConfig,
    foregroundMaskBitmap: ImageBitmap?,
    clockBehindSubject: Boolean, // Кнопка «За объектом / Вперёд»
    unlockProgressProvider: () -> Float,
    editProgressProvider: () -> Float,
    tiltOffsetProvider: () -> Pair<Float, Float>,
    formattedTime: String = "08:46",
    formattedDate: String = "Чт, 10 дек.",
    clockColor: Color = Color(0xFFEAF2FF)
) {
    // Кэшируем Brush и TextStyle вне graphicsLayer, чтобы не аллоцировать на 120 Гц кадрах
    val clockStyle = remember(clockColor) {
        TextStyle(
            fontSize = 96.sp,
            fontWeight = FontWeight.ExtraBold,
            letterSpacing = (-4).sp,
            brush = Brush.verticalGradient(0f to Color.White, 1f to clockColor.copy(alpha = 0.78f))
        )
    }

    Box(
        modifier = Modifier
            .fillMaxSize()
            .graphicsLayer {
                val u = unlockProgressProvider()
                val e = editProgressProvider()
                val editScale = lerp(1f, 0.86f, e)
                val unlockScale = lerp(1f, 1.08f, u)
                scaleX = editScale * unlockScale
                scaleY = editScale * unlockScale
                translationY = -u * size.height * 0.28f
                alpha = (1f - u * 1.45f).coerceIn(0f, 1f)
            }
    ) {
        val renderSubjectMask: @Composable () -> Unit = {
            if (style.depthEnabled && foregroundMaskBitmap != null) {
                Image(
                    bitmap = foregroundMaskBitmap,
                    contentDescription = null,
                    contentScale = ContentScale.Crop,
                    modifier = Modifier
                        .fillMaxSize()
                        .graphicsLayer {
                            val (tx, ty) = tiltOffsetProvider()
                            scaleX = 1.06f
                            scaleY = 1.06f
                            translationX = tx * 1.35f
                            translationY = ty * 1.35f
                        }
                )
            }
        }

        val renderClock: @Composable () -> Unit = {
            Column(
                horizontalAlignment = Alignment.CenterHorizontally,
                modifier = Modifier
                    .align(Alignment.TopCenter)
                    .padding(top = 84.dp)
                    .graphicsLayer {
                        val (tx, ty) = tiltOffsetProvider()
                        transformOrigin = TransformOrigin(0.5f, 0f)
                        scaleX = style.clockScale
                        scaleY = style.clockScale * style.clockStretchY
                        translationX = tx * 0.65f
                        translationY = ty * 0.65f
                    }
            ) {
                Text(text = formattedDate, fontSize = 15.sp, color = Color.White.copy(alpha = 0.88f))
                Text(text = formattedTime, style = clockStyle)
            }
        }

        // Если clockBehindSubject == true, объект рисуется ПОСЛЕ часов (перекрывает их).
        // Если false — часы переносятся вперёд поверх объекта!
        if (clockBehindSubject) {
            renderClock()
            renderSubjectMask()
        } else {
            renderSubjectMask()
            renderClock()
        }
    }
}`,
  },
  {
    id: 'kt-fsm',
    path: 'app/src/main/java/com/aether/shell/state/LockscreenStateMachine.kt',
    filename: 'LockscreenStateMachine.kt',
    layerTag: 'State Machine · 120 FPS Spring',
    summary: 'Детерминированная стейт-машина (LOCKED, EDIT_MODE, UNLOCKING, HOME_PLACEHOLDER) с пружинной физикой свайпа.',
    code: `package com.aether.shell.state

import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.Spring
import androidx.compose.animation.core.spring
import androidx.compose.runtime.Immutable
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch

enum class ShellState { LOCKED, EDIT_MODE, UNLOCKING, HOME_PLACEHOLDER }
enum class TimeOfDayMood { AUTO, MORNING, DAY, EVENING, NIGHT }

@Immutable
data class LockscreenStyleConfig(
    val clockScale: Float = 1.04f,
    val clockStretchY: Float = 1.12f,
    val depthEnabled: Boolean = true,
    val clockBehindSubject: Boolean = true,
    val stiffness: Float = Spring.StiffnessMediumLow,
    val dampingRatio: Float = 0.78f,
    val timeOfDayMood: TimeOfDayMood = TimeOfDayMood.AUTO,
    val dndEnabled: Boolean = false,
    val hideNotificationText: Boolean = true,
    val powerSaveMode: Boolean = false,
    val autoPalette: Boolean = true
)

class LockscreenStateMachine(private val scope: CoroutineScope) {
    private val _state = MutableStateFlow(ShellState.LOCKED)
    val state: StateFlow<ShellState> = _state.asStateFlow()

    private val _style = MutableStateFlow(LockscreenStyleConfig())
    val style: StateFlow<LockscreenStyleConfig> = _style.asStateFlow()

    val unlockProgress = Animatable(0f)
    val editProgress = Animatable(0f)

    fun toggleClockLayerOrder() {
        _style.value = _style.value.copy(
            clockBehindSubject = !_style.value.clockBehindSubject
        )
    }

    fun toggleDnd() {
        _style.value = _style.value.copy(dndEnabled = !_style.value.dndEnabled)
    }

    fun togglePowerSaveMode() {
        _style.value = _style.value.copy(powerSaveMode = !_style.value.powerSaveMode)
    }

    /** Экстренный безопасный сброс при сбое или нечитаемой комбинации цветов. */
    fun safeResetToDefaults() {
        _style.value = LockscreenStyleConfig()
        _state.value = ShellState.LOCKED
    }

    fun settleUnlockGesture(velocityPerSecond: Float, onRequireAuth: (Float) -> Unit) {
        val current = unlockProgress.value
        val normalizedVelocity = (-velocityPerSecond / 1800f).coerceIn(0f, 6f)
        val shouldUnlock = velocityPerSecond < -1200f || current > 0.36f
        val cfg = _style.value
        scope.launch {
            if (shouldUnlock) {
                onRequireAuth(normalizedVelocity)
            } else {
                unlockProgress.animateTo(
                    targetValue = 0f,
                    initialVelocity = normalizedVelocity,
                    animationSpec = spring(dampingRatio = 0.78f, stiffness = cfg.stiffness)
                )
                _state.value = ShellState.LOCKED
            }
        }
    }

    fun completeUnlock(initialVelocity: Float = 0f) {
        val cfg = _style.value
        scope.launch {
            _state.value = ShellState.UNLOCKING
            unlockProgress.animateTo(
                targetValue = 1f,
                initialVelocity = initialVelocity,
                animationSpec = spring(dampingRatio = cfg.dampingRatio, stiffness = cfg.stiffness)
            )
            _state.value = ShellState.HOME_PLACEHOLDER
        }
    }
}`,
  },
  {
    id: 'kt-root',
    path: 'app/src/main/java/com/aether/shell/ui/root/AetherShellRoot.kt',
    filename: 'AetherShellRoot.kt',
    layerTag: 'Unified Root · Wake + Pause + Rim Light',
    summary: 'Единый контейнер с анимацией пробуждения (Wake), адаптивным контрастом, световыми точками и полной остановкой анимаций при выключении экрана.',
    code: `package com.aether.shell.ui.root

import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.spring
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.*
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalLifecycleOwner
import androidx.compose.ui.unit.dp
import androidx.compose.ui.util.lerp
import androidx.lifecycle.Lifecycle
import androidx.lifecycle.LifecycleEventObserver
import com.aether.shell.state.LockscreenStateMachine
import com.aether.shell.ui.lockscreen.DepthClockLayer

@Composable
fun AetherShellRoot(
    fsm: LockscreenStateMachine,
    wallpaperBitmap: ImageBitmap,
    foregroundMaskBitmap: ImageBitmap?,
    isScreenAwake: Boolean,
    isLightClockZone: Boolean,
    tiltOffsetProvider: () -> Pair<Float, Float>,
    homeContent: @Composable (() -> Float) -> Unit
) {
    val style by fsm.style.collectAsState()
    val lifecycleOwner = LocalLifecycleOwner.current
    var isForeground by remember { mutableStateOf(true) }

    // Пауза всех фоновых анимаций и датчиков при уходе в фон / выключении экрана
    DisposableEffect(lifecycleOwner) {
        val observer = LifecycleEventObserver { _, event ->
            isForeground = event != Lifecycle.Event.ON_STOP && event != Lifecycle.Event.ON_PAUSE
        }
        lifecycleOwner.lifecycle.addObserver(observer)
        onDispose { lifecycleOwner.lifecycle.removeObserver(observer) }
    }

    // Wake animation: фон плавно выходит из 1.09 -> 1.0 и проявляет часы/блики
    val wakeProgress = remember { Animatable(1f) }
    LaunchedEffect(isScreenAwake, isForeground) {
        if (isScreenAwake && isForeground) {
            wakeProgress.snapTo(0f)
            wakeProgress.animateTo(1f, spring(dampingRatio = 0.84f, stiffness = 220f))
        } else {
            wakeProgress.stop()
        }
    }

    Box(modifier = Modifier.fillMaxSize().background(Color(0xFF050609))) {
        // Слой 1 (общий фон для экрана блокировки И рабочего стола — без перезагрузки!)
        Image(
            bitmap = wallpaperBitmap,
            contentDescription = null,
            contentScale = ContentScale.Crop,
            modifier = Modifier.fillMaxSize().graphicsLayer {
                val u = fsm.unlockProgress.value
                val w = wakeProgress.value
                val (tx, ty) = if (style.powerSaveMode) 0f to 0f else tiltOffsetProvider()
                val s = lerp(1.07f, 1.0f, u) + (1f - w) * 0.04f
                scaleX = s
                scaleY = s
                alpha = lerp(0.12f, 1f, w)
                translationX = tx * (1f - u * 0.6f)
                translationY = ty * (1f - u * 0.6f)
            }
        )

        // Бесшовный перенос части глубины на будущий домашний экран
        if (style.depthEnabled && foregroundMaskBitmap != null) {
            Image(
                bitmap = foregroundMaskBitmap,
                contentDescription = null,
                contentScale = ContentScale.Crop,
                modifier = Modifier.fillMaxSize().graphicsLayer {
                    val u = fsm.unlockProgress.value
                    alpha = lerp(0f, 0.28f, u)
                    scaleX = lerp(1.07f, 1.0f, u)
                    scaleY = lerp(1.07f, 1.0f, u)
                }
            )
        }

        homeContent { fsm.unlockProgress.value }

        DepthClockLayer(
            style = style,
            foregroundMaskBitmap = foregroundMaskBitmap,
            clockBehindSubject = style.clockBehindSubject,
            unlockProgressProvider = { fsm.unlockProgress.value },
            editProgressProvider = { fsm.editProgress.value },
            tiltOffsetProvider = { if (style.powerSaveMode) 0f to 0f else tiltOffsetProvider() }
        )
    }
}

/** Тонкий 1dp Rim-Light ободок для виджетов, мини-плеера и уведомлений. */
fun Modifier.aetherRimLight(radiusDp: Int = 20): Modifier = this.border(
    width = 1.dp,
    brush = Brush.linearGradient(
        0f to Color.White.copy(alpha = 0.30f),
        0.5f to Color.White.copy(alpha = 0.08f),
        1f to Color.White.copy(alpha = 0.18f)
    ),
    shape = RoundedCornerShape(radiusDp.dp)
)`,
  },
  {
    id: 'kt-sensor',
    path: 'app/src/main/java/com/aether/shell/sensor/TiltParallaxSensor.kt',
    filename: 'TiltParallaxSensor.kt',
    layerTag: 'Sensors · 60Hz Cap + Screen-Off Pause',
    summary: 'Ограничение частоты гироскопа (16ms / 60Hz), сглаживание lerp и автоматическая остановка при выключении экрана.',
    code: `package com.aether.shell.sensor

import android.content.Context
import android.hardware.Sensor
import android.hardware.SensorEvent
import android.hardware.SensorEventListener
import android.hardware.SensorManager
import kotlin.math.abs

class TiltParallaxSensor(
    context: Context,
    private val maxOffsetPx: Float = 24f,
    private val smoothingAlpha: Float = 0.12f,
    private val minIntervalNs: Long = 16_000_000L // Жёсткий лимит ~60Hz для экономии батареи
) : SensorEventListener {

    private val sensorManager = context.getSystemService(Context.SENSOR_SERVICE) as SensorManager
    private val rotationSensor = sensorManager.getDefaultSensor(Sensor.TYPE_GAME_ROTATION_VECTOR)

    private val rotationMatrix = FloatArray(9)
    private val orientation = FloatArray(3)
    private var basePitch: Float? = null
    private var baseRoll: Float? = null
    private var lastUpdateNs: Long = 0L

    @Volatile
    var currentOffset: Pair<Float, Float> = 0f to 0f
        private set

    fun resume() {
        basePitch = null
        baseRoll = null
        rotationSensor?.let {
            sensorManager.registerListener(this, it, SensorManager.SENSOR_DELAY_GAME)
        }
    }

    /** Обязательно вызывать при ACTION_SCREEN_OFF или ON_STOP. */
    fun pause() {
        sensorManager.unregisterListener(this)
    }

    override fun onSensorChanged(event: SensorEvent) {
        if (event.timestamp - lastUpdateNs < minIntervalNs) return
        lastUpdateNs = event.timestamp

        SensorManager.getRotationMatrixFromVector(rotationMatrix, event.values)
        SensorManager.getOrientation(rotationMatrix, orientation)

        val pitch = orientation[1]
        val roll = orientation[2]

        if (basePitch == null || baseRoll == null) {
            basePitch = pitch
            baseRoll = roll
            return
        }

        val targetX = ((roll - (baseRoll ?: roll)) * 2.2f).coerceIn(-1f, 1f) * maxOffsetPx
        val targetY = ((pitch - (basePitch ?: pitch)) * 2.2f).coerceIn(-1f, 1f) * maxOffsetPx

        val (prevX, prevY) = currentOffset
        val nextX = prevX + smoothingAlpha * (targetX - prevX)
        val nextY = prevY + smoothingAlpha * (targetY - prevY)

        if (abs(nextX - prevX) > 0.05f || abs(nextY - prevY) > 0.05f) {
            currentOffset = nextX to nextY
        }
    }

    override fun onAccuracyChanged(sensor: Sensor?, accuracy: Int) = Unit
}`,
  },
  {
    id: 'kt-manifest',
    path: 'app/src/main/AndroidManifest.xml',
    filename: 'AndroidManifest.xml',
    layerTag: 'Manifest · ML Kit + Biometric + Launcher',
    summary: 'Все разрешения Android, включая ML Kit SubjectSegmentation, Biometric, Overlay, NotificationListener и ROLE_HOME.',
    code: `<?xml version="1.0" encoding="utf-8"?>
<manifest xmlns:android="http://schemas.android.com/apk/res/android">

    <uses-permission android:name="android.permission.SYSTEM_ALERT_WINDOW" />
    <uses-permission android:name="android.permission.REQUEST_IGNORE_BATTERY_OPTIMIZATIONS" />
    <uses-permission android:name="android.permission.READ_MEDIA_IMAGES" />
    <uses-permission android:name="android.permission.USE_BIOMETRIC" />

    <application
        android:name=".AetherApplication"
        android:hardwareAccelerated="true"
        android:label="Aether Shell">

        <!-- Автоматическая модель выреза людей/предметов ML Kit -->
        <meta-data
            android:name="com.google.mlkit.vision.DEPENDENCIES"
            android:value="subject_segment" />

        <activity
            android:name=".MainShellActivity"
            android:exported="true"
            android:launchMode="singleTask"
            android:showWhenLocked="true"
            android:turnScreenOn="true">
            <intent-filter>
                <action android:name="android.intent.action.MAIN" />
                <category android:name="android.intent.category.LAUNCHER" />
                <category android:name="android.intent.category.HOME" />
                <category android:name="android.intent.category.DEFAULT" />
            </intent-filter>
        </activity>

        <service
            android:name=".service.AetherNotificationListener"
            android:exported="true"
            android:permission="android.permission.BIND_NOTIFICATION_LISTENER_SERVICE">
            <intent-filter>
                <action android:name="android.service.notification.NotificationListenerService" />
            </intent-filter>
        </service>
    </application>
</manifest>`,
  },
];

export const ROADMAP_CAPABILITIES: RoadmapCapability[] = [
  {
    id: 'cap-nano-banana',
    title: 'AI-обои и маска глубины (Nano Banana 3)',
    modelOrApi: 'gemini-nano-banana-3',
    layerTarget: 'Слой 1 + Слой 3',
    summary: 'Генерация 4K-обоев прямо в режиме редактирования с контрастным объектом на переднем плане под часы.',
    implementationNote: 'Создаёт чистую сцену, где объект легко отделяется ML Kit SubjectSegmentation.',
  },
  {
    id: 'cap-maps',
    title: 'Живой виджет маршрута и мест',
    modelOrApi: 'Google Maps Grounding',
    layerTarget: 'Слой 4 (Виджеты)',
    summary: 'Показывает время до работы, пробки и ближайшие места прямо на заблокированном экране.',
    implementationNote: 'Использует координаты устройства через Maps Grounding без запуска тяжелой карты.',
  },
  {
    id: 'cap-live-voice',
    title: 'Голосовой ассистент без разблокировки',
    modelOrApi: 'gemini-4-live',
    layerTarget: 'Слой 4 (Быстрая кнопка)',
    summary: 'Удержание кнопки запускает голосовой диалог в реальном времени с защитой личных данных через BiometricPrompt.',
    implementationNote: 'Потоковый PCM 16kHz с минимальной задержкой.',
  },
  {
    id: 'cap-lyria',
    title: 'Адаптивные звуки разблокировки',
    modelOrApi: 'lyria-3-clip-preview',
    layerTarget: 'Слой 1 (Атмосфера)',
    summary: 'Генерирует фоновые эмбиент-переливы под палитру и настроение выбранных обоев.',
    implementationNote: 'Кэшируется локально для мгновенного отклика при пробуждении экрана.',
  },
  {
    id: 'cap-digest',
    title: 'Умная сводка уведомлений',
    modelOrApi: 'gemini-4-hydrogen',
    layerTarget: 'Слой 4 (Уведомления)',
    summary: 'Сворачивает десятки уведомлений из NotificationListenerService в 1–2 компактные строки.',
    implementationNote: 'Структурированный JSON-дайджест с приоритезацией важных контактов.',
  },
];

export const SMART_CATALOG: SmartCatalogItem[] = [
  ...WALLPAPER_PRESETS.map((p) => ({
    id: `preset-${p.id}`,
    kind: 'preset' as const,
    title: p.title,
    subtitle: p.subtitle,
    summary: p.description,
    searchDocument: `Lockscreen wallpaper preset: ${p.title}. ${p.subtitle}. ${p.description}. Clock variant ${p.clockVariant}, accent ${p.accentColor}, depth occlusion ${p.defaultDepthEnabled ? 'enabled' : 'off'}.`,
    imagePath: p.imageUrl,
    targetTab: 'prototype' as const,
    presetId: p.id,
  })),
  ...KOTLIN_FILES.map((f) => ({
    id: `file-${f.id}`,
    kind: 'kotlin' as const,
    title: f.filename,
    subtitle: f.layerTag,
    summary: f.summary,
    searchDocument: `Android Kotlin Jetpack Compose starter file ${f.filename} (${f.path}). ${f.layerTag}. ${f.summary}. Uses GPU graphicsLayer, spring physics, ML Kit SubjectSegmentation, Pattern/PIN/Biometric unlock, 120 FPS rendering. ${f.code.slice(0, 600)}`,
    targetTab: 'code' as const,
    fileId: f.id,
  })),
  ...ANDROID_PERMISSIONS.map((perm) => ({
    id: `perm-${perm.id}`,
    kind: 'permission' as const,
    title: perm.title,
    subtitle: perm.permission,
    summary: perm.purpose,
    searchDocument: `Android system permission and security architecture: ${perm.title} (${perm.permission}). ${perm.purpose} ${perm.integrationNote}`,
    targetTab: 'architecture' as const,
  })),
  ...ROADMAP_CAPABILITIES.map((cap) => ({
    id: `cap-${cap.id}`,
    kind: 'capability' as const,
    title: cap.title,
    subtitle: cap.modelOrApi,
    summary: cap.summary,
    searchDocument: `Future feature capability for lockscreen & launcher: ${cap.title} powered by ${cap.modelOrApi} on ${cap.layerTarget}. ${cap.summary} ${cap.implementationNote}`,
    targetTab: 'roadmap' as const,
  })),
];
