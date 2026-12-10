import React, { useMemo, useState } from 'react';
import { Check, Copy, Sparkles } from 'lucide-react';
import {
  CLOCK_FONT_FAMILIES,
  CLOCK_MATERIALS,
  ROADMAP_CAPABILITIES,
  type LockscreenProfile,
} from '../data/catalog';
import type { PrototypeConfig } from './AndroidPhonePrototype';

interface RoadmapPanelProps {
  config: PrototypeConfig;
  profiles: LockscreenProfile[];
  onSelectPresetTab: () => void;
}

export const RoadmapPanel: React.FC<RoadmapPanelProps> = ({
  config,
  profiles,
  onSelectPresetTab,
}) => {
  const [copied, setCopied] = useState(false);

  const activeMaterial =
    CLOCK_MATERIALS.find((m) => m.id === config.clockMaterial)?.name ?? config.clockMaterial;
  const activeFont =
    CLOCK_FONT_FAMILIES.find((f) => f.id === config.clockFont)?.name ?? config.clockFont;
  const activeProfile = profiles.find((p) => p.id === config.activeProfileId);

  const assembledPrompt = useMemo(() => {
    const safeParallax = Math.max(4, Math.min(10, config.parallaxPx));
    return `Развивай единый Android-shell (Jetpack Compose) для экрана блокировки и будущего рабочего стола (лаунчера) без копирования iOS в лоб, сохраняя собственную глубину, световые точки и 60–120 FPS:

ТРЕБОВАНИЯ К МАКСИМАЛЬНОЙ ПЛАВНОСТИ И ОПТИМИЗАЦИИ (60–120 FPS, 6 ГБ ОЗУ):
1. Только GPU-свойства в анимациях: translateX/translateY, scaleX/scaleY, alpha (в graphicsLayer). Никаких анимаций width, height, padding, margin или fontSize в реальном времени.
2. Запрет на тяжёлый Live-Blur (RenderEffect): вместо размытия в реальном времени используй предпросчитанный сжатый размытый слой (1/6–1/8 разрешения в RGB_565) и плавно меняй его прозрачность (alpha) при переходах, редактировании и вводе пароля.
3. Пружинная физика с инерцией: свайпы, пробуждение и отклик интерфейса строятся на spring-анимациях с сохранением скорости пальца (stiffness=${config.stiffness}, damping=${config.damping}, VelocityTracker).
4. Оптимизация под 6 ГБ ОЗУ: масштабируй обои строго до разрешения экрана (inSampleSize / setTargetSize) без загрузки 12–50 МП оригиналов в память. Используй RGB_565 для плотного фона и ARGB_8888 только для маски глубины переднего плана.
5. Ноль аллокаций в цикле анимации: не создавай Paint, Brush, Path, TextStyle или списки внутри Canvas/onDraw/graphicsLayer — кэшируй через remember; ставь на паузу датчики и фоновые эффекты при выключенном экране и в Эко-режиме.
6. Экономия датчиков: ограничивай частоту обновления параллакса от гироскопа (<= 60 Гц), сглаживай через lerp, отсекай микро-дрожание (< 0.2 px) и держи сдвиг в пределах ${safeParallax} px.

2. 3-ОСЕВАЯ СИСТЕМА ЧАСОВ И КАДРИРОВАНИЕ
- Текущий профиль: «${activeProfile?.name ?? 'Основной'}».
- Шрифт: ${activeFont} | Материал: ${activeMaterial} | Масштаб: ${config.clockScale.toFixed(2)}x | Высота: ${config.clockStretchY.toFixed(2)}x | Сдвиг Y: ${config.clockOffsetY}px.
- В EDIT_MODE: перетаскивание блока часов вверх/вниз меняет баланс неба/глубины (строго через translateY), уголок масштабирует и растягивает цифры, нижние виджеты и уведомления синхронно сдвигаются по пружине.
- Защита читаемости: при глубине «За объектом» перекрытие не превышает ~25–30%.

3. СВЕТОВАЯ СРЕДА И СПОКОЙНЫЙ СВЕТ
- Композиционные световые точки и ореолы: мягкое свечение верхней кромки, акцент на гребне формы («${config.frameOverlay}»), тонкий блик на стыке слоёв за цифрами (кэшированный радиальный Brush).
- Поддержка «Спокойного света» (сейчас: ${config.calmReadingLight ? 'Вкл' : 'Выкл'}) — приглушение бликов и ночная палитра без удара по глазам.

4. БЕСШОВНЫЙ ПЕРЕХОД В ДОМАШНИЙ ЭКРАН (LAUNCHER)
- Экран блокировки (LOCKED, EDIT_MODE, UNLOCKING) и рабочий стол (HOME_PLACEHOLDER) находятся в одном корневом Box с общим Слоем 1 (обои и маска глубины не перезагружаются).
- Единый язык материалов: папки, карточки виджетов, док и строка поиска на рабочем столе автоматически наследуют стиль «${activeMaterial}» и текущие парные пресеты экрана блокировки.
- Разрешения Android: SYSTEM_ALERT_WINDOW, BIND_NOTIFICATION_LISTENER_SERVICE, REQUEST_IGNORE_BATTERY_OPTIMIZATIONS, Photo Picker / READ_MEDIA_IMAGES, RoleManager.ROLE_HOME и BiometricPrompt + KeyguardManager.

5. АРХИТЕКТУРА САМОГО ПРИЛОЖЕНИЯ (ЦЕНТР УПРАВЛЕНИЯ, РАЗРЕШЕНИЯ И НАСТРОЙКИ)
1) Главный экран управления (Dashboard):
   - Карточка статуса системы с переключателем активности («Экран блокировки: Вкл/Выкл») и быстрыми кнопками «Исправить» прямого перехода к выдаче разрешений (поверх других окон, доступ к уведомлениям, снятие ограничений батареи).
   - Быстрая лента пресетов оформления с кнопками предпросмотра/редактирования и применения.
   - Задел под будущий домашний экран (модуль/раздел на будущее подключение лаунчера).
2) Понятный онбординг (первый запуск):
   - Пошаговая настройка: выбор базового стиля и обоев -> выдача разрешений с простым объяснением зачем каждое нужно -> быстрая проверка работы («Проверить работу») с предупреждением при агрессивных ограничениях системы.
3) Структурированные разделы настроек:
   - Отдельные блоки для дизайна часов/слоёв/виджетов («Экран блокировки»), «Плавность и батарея», «Уведомления и медиа» (фильтры приложений, скрытие текста, мини-плеер), «Система и лаунчер».
   - Обязательная кнопка «Безопасный сброс» для быстрого возврата к стабильному пресету по умолчанию при любых ошибках или неудачных настройках.`;
  }, [config, activeFont, activeMaterial, activeProfile]);

  const handleCopyPrompt = async () => {
    try {
      await navigator.clipboard.writeText(assembledPrompt);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback ignored in sandboxed iframes if clipboard permission is blocked
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold text-white tracking-tight">
            Живой промпт для развития лаунчера через ИИ
          </h2>
          <p className="text-sm text-slate-400 mt-1 max-w-2xl">
            Автоматически собирает ваши текущие настройки часов, световой среды, 120 FPS правил,
            разрешений и единого стиля карточек для следующего этапа разработки рабочего стола.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onSelectPresetTab}
            className="px-3 py-2 rounded-xl bg-white/8 hover:bg-white/14 text-xs font-medium text-slate-200 cursor-pointer transition-colors"
          >
            К настройке экрана
          </button>
          <button
            type="button"
            onClick={handleCopyPrompt}
            className="px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-colors"
          >
            {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? 'Скопировано' : 'Скопировать промпт'}</span>
          </button>
        </div>
      </div>

      {/* Live Master Prompt Card */}
      <section className="rounded-2xl bg-[#11151E] border border-amber-400/30 p-4 space-y-3">
        <div className="flex items-center justify-between gap-2 text-xs">
          <span className="flex items-center gap-1.5 font-semibold text-amber-300">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Актуальная спецификация (синхронизирована с макетом)</span>
          </span>
          <span className="font-mono text-[11px] text-slate-400">
            {activeProfile?.name} · {activeMaterial} · {activeFont}
          </span>
        </div>

        <pre className="whitespace-pre-wrap font-mono text-xs text-slate-200 leading-relaxed bg-[#0A0D14] border border-white/8 rounded-xl p-4 select-all">
          {assembledPrompt}
        </pre>
      </section>

      {/* Capabilities Roadmap */}
      <div className="rounded-2xl bg-[#11151E] border border-white/10 divide-y divide-white/8">
        {ROADMAP_CAPABILITIES.map((cap, idx) => (
          <div key={cap.id} className="p-5 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-semibold text-white">
                0{idx + 1}. {cap.title}
              </h3>
              <div className="flex items-center gap-2 text-xs text-slate-400">
                <span className="font-mono text-amber-400">{cap.modelOrApi}</span>
                <span aria-hidden="true">·</span>
                <span>{cap.layerTarget}</span>
              </div>
            </div>
            <p className="text-xs text-slate-200 leading-relaxed">{cap.summary}</p>
            <p className="text-xs text-slate-400 leading-relaxed">
              Architecture fit: {cap.implementationNote}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
};
