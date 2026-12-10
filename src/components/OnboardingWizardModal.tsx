import React, { useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  BatteryCharging,
  Bell,
  CheckCircle2,
  Layers,
  Play,
  Sparkles,
  X,
} from 'lucide-react';
import type { LockscreenState } from '../data/catalog';
import { STYLE_PRESETS, WALLPAPER_PRESETS } from '../data/catalog';
import type { PrototypeConfig } from './AndroidPhonePrototype';

interface OnboardingWizardModalProps {
  config: PrototypeConfig;
  onConfigChange: (patch: Partial<PrototypeConfig>) => void;
  onStateChange: (next: LockscreenState) => void;
  onTriggerWakeTest: () => void;
  onFinish: () => void;
  onClose: () => void;
}

export const OnboardingWizardModal: React.FC<OnboardingWizardModalProps> = ({
  config,
  onConfigChange,
  onStateChange,
  onTriggerWakeTest,
  onFinish,
  onClose,
}) => {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [testedWake, setTestedWake] = useState(false);

  const missingCount = [
    config.systemOverlayGranted,
    config.notificationListenerGranted,
    config.batteryUnrestricted,
  ].filter((v) => !v).length;

  const permissionSteps = [
    {
      id: 'overlay',
      title: 'Показывать поверх других окон',
      plainWhy:
        'Нужно, чтобы экран блокировки появлялся мгновенно при включении дисплея.',
      granted: config.systemOverlayGranted,
      icon: Layers,
      onToggle: () =>
        onConfigChange({ systemOverlayGranted: !config.systemOverlayGranted }),
    },
    {
      id: 'notifications',
      title: 'Доступ к уведомлениям',
      plainWhy:
        'Нужно, чтобы показывать карточки сообщений и управлять мини-плеером.',
      granted: config.notificationListenerGranted,
      icon: Bell,
      onToggle: () =>
        onConfigChange({
          notificationListenerGranted: !config.notificationListenerGranted,
        }),
    },
    {
      id: 'battery',
      title: 'Работа без ограничений батареи',
      plainWhy:
        'Нужно, чтобы система не выключала экран блокировки в фоне на MIUI, OneUI и ColorOS.',
      granted: config.batteryUnrestricted,
      icon: BatteryCharging,
      onToggle: () =>
        onConfigChange({ batteryUnrestricted: !config.batteryUnrestricted }),
    },
  ];

  const handleRunTest = () => {
    setTestedWake(true);
    onStateChange('LOCKED');
    onTriggerWakeTest();
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="onboarding-title"
    >
      <div className="w-full max-w-xl rounded-2xl bg-[#11151E] border border-white/14 p-6 space-y-5 text-[#F4F5F7]">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-white/8 pb-4">
          <div>
            <div className="text-xs text-amber-400 font-medium flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Первый запуск · Шаг {step} из 3</span>
            </div>
            <h2
              id="onboarding-title"
              className="text-lg font-semibold text-white mt-1"
            >
              {step === 1 && 'Выберите стартовый стиль и обои'}
              {step === 2 && 'Выдайте ключевые разрешения по одному'}
              {step === 3 && 'Проверьте работу экрана блокировки'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-white/8 cursor-pointer"
            aria-label="Закрыть мастер настройки"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Step Indicator */}
        <div className="grid grid-cols-3 gap-2">
          {[
            { num: 1 as const, label: '1. Стиль и обои' },
            { num: 2 as const, label: '2. Разрешения' },
            { num: 3 as const, label: '3. Проверка' },
          ].map((item) => (
            <button
              key={item.num}
              type="button"
              onClick={() => setStep(item.num)}
              className={`py-2 px-3 rounded-xl text-xs font-medium text-left border transition-colors cursor-pointer ${
                step === item.num
                  ? 'bg-amber-500/15 border-amber-400 text-white'
                  : 'bg-[#0A0D14] border-white/8 text-slate-400 hover:text-slate-200'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        {/* Step 1: Style & Wallpapers */}
        {step === 1 && (
          <div className="space-y-4">
            <div className="space-y-2">
              <span className="text-xs text-slate-300 block">
                Стартовый стиль часов и света
              </span>
              <div className="grid grid-cols-2 gap-2">
                {STYLE_PRESETS.slice(0, 4).map((sp) => {
                  const selected =
                    config.clockMaterial === sp.clockMaterial &&
                    config.clockFont === sp.clockFont;
                  return (
                    <button
                      key={sp.id}
                      type="button"
                      onClick={() => {
                        onConfigChange({
                          clockVariant: sp.clockVariant,
                          clockMaterial: sp.clockMaterial,
                          clockFont: sp.clockFont,
                          clockColor: sp.clockColor,
                          clockScale: sp.clockScale,
                          clockStretchY: sp.clockStretchY,
                          frameOverlay: sp.frameOverlay,
                          specularIntensity: sp.specularIntensity,
                          timeOfDayMood: sp.timeOfDayMood,
                          calmReadingLight: sp.calmReadingLight,
                          autoPalette: false,
                        });
                        onStateChange('LOCKED');
                      }}
                      className={`p-3 rounded-xl border text-left transition-colors cursor-pointer ${
                        selected
                          ? 'bg-amber-500/15 border-amber-400 text-white'
                          : 'bg-[#0A0D14] border-white/8 text-slate-300 hover:border-white/20'
                      }`}
                    >
                      <div className="text-xs font-semibold">{sp.name}</div>
                      <div className="text-[11px] text-slate-400 mt-0.5">
                        {sp.tagline}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-2">
              <span className="text-xs text-slate-300 block">
                Обои с поддержкой глубины
              </span>
              <div className="grid grid-cols-3 gap-2">
                {WALLPAPER_PRESETS.map((w) => {
                  const active = !config.customWallpaperUrl && config.presetId === w.id;
                  return (
                    <button
                      key={w.id}
                      type="button"
                      onClick={() =>
                        onConfigChange({
                          presetId: w.id,
                          customWallpaperUrl: null,
                          depthEnabled: w.defaultDepthEnabled,
                          clockBehindSubject: w.defaultClockBehindSubject,
                          depthThreshold: w.defaultDepthThreshold,
                          depthTopCutoff: w.defaultDepthTopCutoff,
                        })
                      }
                      className={`p-2 rounded-xl border text-left transition-colors cursor-pointer ${
                        active
                          ? 'bg-amber-500/15 border-amber-400 text-white'
                          : 'bg-[#0A0D14] border-white/8 text-slate-300 hover:border-white/20'
                      }`}
                    >
                      <img
                        src={w.imageUrl}
                        alt={w.title}
                        referrerPolicy="no-referrer"
                        className="w-full h-20 object-cover rounded-lg mb-1.5 border border-white/10"
                      />
                      <div className="text-xs font-medium truncate">{w.title}</div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* Step 2: Permissions one by one */}
        {step === 2 && (
          <div className="space-y-3">
            {permissionSteps.map((perm) => {
              const Icon = perm.icon;
              return (
                <div
                  key={perm.id}
                  className="p-3.5 rounded-xl bg-[#0A0D14] border border-white/10 flex items-center justify-between gap-3"
                >
                  <div className="flex items-start gap-3 min-w-0">
                    <Icon
                      className={`w-4 h-4 mt-0.5 shrink-0 ${
                        perm.granted ? 'text-emerald-400' : 'text-amber-400'
                      }`}
                    />
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-white">
                        {perm.title}
                      </div>
                      <p className="text-[11px] text-slate-400 mt-0.5 leading-relaxed">
                        {perm.plainWhy}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={perm.onToggle}
                    className={`px-3.5 py-2 rounded-lg text-xs font-semibold shrink-0 transition-colors cursor-pointer whitespace-nowrap ${
                      perm.granted
                        ? 'bg-emerald-500/15 border border-emerald-400/50 text-emerald-300'
                        : 'bg-amber-500 hover:bg-amber-400 text-slate-950'
                    }`}
                  >
                    {perm.granted ? 'Выдано' : 'Разрешить'}
                  </button>
                </div>
              );
            })}
          </div>
        )}

        {/* Step 3: Test & Verification */}
        {step === 3 && (
          <div className="space-y-4">
            <div className="p-4 rounded-xl bg-[#0A0D14] border border-white/10 space-y-3">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <div className="text-sm font-semibold text-white">
                    Тест пробуждения и анимации
                  </div>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Проверьте появление часов и глубины прямо сейчас на макете телефона.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleRunTest}
                  className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-semibold flex items-center gap-1.5 shrink-0 cursor-pointer whitespace-nowrap"
                >
                  <Play className="w-3.5 h-3.5" />
                  <span>Проверить работу</span>
                </button>
              </div>

              {testedWake && (
                <div className="pt-2 border-t border-white/8 text-xs text-emerald-300 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>
                    Тест запущен: экран пробудился с плавным выходом обоев и часов.
                  </span>
                </div>
              )}
            </div>

            {missingCount > 0 ? (
              <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-400/40 flex items-start gap-2.5 text-xs text-amber-200">
                <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                <div>
                  <div className="font-semibold">
                    Осталось незавершённых разрешений: {missingCount}
                  </div>
                  <p className="text-amber-200/80 mt-0.5">
                    На реальном телефоне система может закрывать экран в фоне или не показывать уведомления, пока вы не выдадите все 3 доступа.
                  </p>
                </div>
              </div>
            ) : (
              <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-400/40 flex items-center gap-2.5 text-xs text-emerald-200">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>
                  Все ключевые разрешения выданы, агрессивная выгрузка батареи отключена.
                </span>
              </div>
            )}
          </div>
        )}

        {/* Footer Actions */}
        <div className="flex items-center justify-between pt-3 border-t border-white/8">
          <button
            type="button"
            onClick={() => {
              if (step > 1) setStep((s) => (s - 1) as 1 | 2 | 3);
              else onClose();
            }}
            className="px-3.5 py-2 rounded-xl bg-white/8 hover:bg-white/14 text-xs font-medium text-slate-200 cursor-pointer"
          >
            {step === 1 ? 'Позже' : 'Назад'}
          </button>

          {step < 3 ? (
            <button
              type="button"
              onClick={() => setStep((s) => (s + 1) as 1 | 2 | 3)}
              className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
            >
              <span>Дальше</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          ) : (
            <button
              type="button"
              onClick={onFinish}
              className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-semibold cursor-pointer"
            >
              Готово — открыть хаб
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
