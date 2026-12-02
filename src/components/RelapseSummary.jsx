import React from 'react';
import {
  Activity,
  CheckCircle,
  Clock,
  Heart,
  Droplet,
  Sparkles,
  Utensils,
  Wind,
  Smile,
  ShieldCheck,
  Zap,
  RotateCcw,
} from 'lucide-react';
import { HEALTH_MILESTONES } from '../data/healthMilestones';
import { SlipAnalytics } from './SlipTracker';
import { pluralize, splitElapsedTime } from '../utils/stats';

const ICON_MAP = {
  Heart,
  Droplet,
  Sparkles,
  Utensils,
  Wind,
  Smile,
  Activity,
  ShieldCheck,
  Zap,
};

export default function RelapseSummary({ summary, onClose }) {
  const { elapsedSeconds, moneySaved, avoided, slips } = summary;
  const { days, hours, minutes, seconds } = splitElapsedTime(elapsedSeconds);
  const pad = (n) => String(n).padStart(2, '0');
  const elapsedMin = Math.floor(elapsedSeconds / 60);

  const completedMilestones = HEALTH_MILESTONES.filter((m) => elapsedMin >= m.minutes);
  const lastReached = completedMilestones[completedMilestones.length - 1] || null;
  const nextMilestone = HEALTH_MILESTONES.find((m) => elapsedMin < m.minutes) || null;
  const nextProgress = nextMilestone
    ? Math.min(99, Math.round((elapsedMin / nextMilestone.minutes) * 100))
    : 100;

  const LastIcon = lastReached ? ICON_MAP[lastReached.icon] || Heart : Clock;

  return (
    <div className="max-w-sm mx-auto px-4 pt-6 pb-12 space-y-4">
      {/* Заголовок */}
      <div className="text-center space-y-1.5 pt-2">
        <div className="inline-flex items-center justify-center w-11 h-11 rounded-2xl bg-rose-500/10 border border-rose-500/20 mb-1">
          <RotateCcw className="w-5 h-5 text-rose-400" strokeWidth={1.5} />
        </div>
        <h1 className="text-xl font-semibold text-white tracking-tight">Итоги попытки</h1>
        <p className="text-xs text-white/40 leading-relaxed max-w-[280px] mx-auto">
          Срыв не обнуляет опыт. Вот какой результат ты уже успел(а) показать:
        </p>
      </div>

      {/* Сколько продержался */}
      <div className="bg-white/[0.04] border border-white/8 rounded-3xl p-5 text-center space-y-1">
        <p className="text-[11px] uppercase tracking-widest text-white/25">Продержался(лась)</p>
        <div className="mt-2 mb-1">
          <span className="text-5xl font-bold text-white tabular tracking-tight leading-none">{days}</span>
          <span className="text-base text-white/35 ml-1.5">
            {pluralize(days, 'день', 'дня', 'дней')}
          </span>
        </div>
        <div className="flex items-center justify-center gap-1 text-white/40 tabular font-medium text-sm">
          <span>{pad(hours)}</span>
          <span className="opacity-40">:</span>
          <span>{pad(minutes)}</span>
          <span className="opacity-40">:</span>
          <span className="text-[#1aff8a]">{pad(seconds)}</span>
        </div>
      </div>

      {/* Сэкономлено и Не выкурено */}
      <div className="grid grid-cols-2 gap-2.5">
        <div className="bg-white/[0.04] border border-white/8 rounded-2xl p-4 flex flex-col gap-1">
          <span className="text-[11px] text-white/35 uppercase tracking-wider">Сэкономлено</span>
          <div className="flex items-baseline gap-1 mt-0.5">
            <span className="text-[22px] font-semibold tabular leading-none text-[#1aff8a]">
              {Number(moneySaved).toLocaleString('ru-RU')}
            </span>
            <span className="text-xs text-white/35">₽</span>
          </div>
          <span className="text-[11px] text-white/30 leading-tight">за эту попытку</span>
        </div>

        <div className="bg-white/[0.04] border border-white/8 rounded-2xl p-4 flex flex-col gap-1">
          <span className="text-[11px] text-white/35 uppercase tracking-wider">{avoided.label}</span>
          <div className="flex items-baseline gap-1 mt-0.5">
            <span className="text-[22px] font-semibold tabular leading-none text-white">
              {avoided.value.toLocaleString('ru-RU')}
            </span>
            <span className="text-xs text-white/35">{avoided.unit}</span>
          </div>
          <span className="text-[11px] text-white/30 leading-tight">{avoided.sub}</span>
        </div>
      </div>

      {/* До какого момента восстановления организма дошёл */}
      <div className="bg-white/[0.04] border border-white/8 rounded-2xl p-4 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-xl bg-[#1aff8a]/10 border border-[#1aff8a]/20 flex items-center justify-center">
              <Activity className="w-3.5 h-3.5 text-[#1aff8a]" strokeWidth={1.5} />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-white">Восстановление организма</h3>
              <p className="text-[11px] text-white/30">
                Пройдено этапов: {completedMilestones.length} из {HEALTH_MILESTONES.length}
              </p>
            </div>
          </div>
        </div>

        {lastReached ? (
          <div className="p-3 rounded-xl bg-[#1aff8a]/5 border border-[#1aff8a]/15 flex items-start gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-[#1aff8a]/10 text-[#1aff8a] flex items-center justify-center shrink-0 mt-0.5">
              <LastIcon className="w-4 h-4" strokeWidth={1.5} />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-white truncate">
                  Максимум: {lastReached.title}
                </span>
                <CheckCircle className="w-3.5 h-3.5 text-[#1aff8a] shrink-0" strokeWidth={1.5} />
              </div>
              <p className="text-[11px] text-white/45 leading-relaxed mt-0.5">
                {lastReached.description}
              </p>
            </div>
          </div>
        ) : (
          <div className="p-3 rounded-xl bg-white/[0.02] border border-white/5 text-xs text-white/45 leading-relaxed">
            До первого этапа восстановления (<span className="text-white/70">{HEALTH_MILESTONES[0].title}</span>) оставалось чуть-чуть — пройдено {nextProgress}%.
          </div>
        )}

        {lastReached && nextMilestone && (
          <div className="space-y-1.5 pt-1">
            <div className="flex items-center justify-between text-[11px] text-white/35">
              <span>Следующий этап: {nextMilestone.title}</span>
              <span className="tabular">{nextProgress}%</span>
            </div>
            <div className="h-1.5 rounded-full bg-white/[0.06] overflow-hidden">
              <div
                className="h-full rounded-full bg-white/30 transition-all"
                style={{ width: `${nextProgress}%` }}
              />
            </div>
          </div>
        )}
      </div>

      {/* Аналитика срывов */}
      <SlipAnalytics slips={slips} readOnly />

      {/* Кнопка Закрыть и возврат к первому экрану */}
      <button
        type="button"
        onClick={onClose}
        className="
          w-full py-3.5 rounded-2xl
          bg-[#1aff8a] hover:bg-[#00f07a] text-[#080c10]
          font-semibold text-sm tracking-tight
          active:scale-[0.98] transition-all cursor-pointer
        "
      >
        Закрыть и начать заново
      </button>
    </div>
  );
}
