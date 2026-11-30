import React, { useState, useEffect } from 'react';
import {
  Wind, Flame, Cigarette,
  Heart, Droplet, Sparkles, Utensils,
  Smile, Activity, ShieldCheck, Zap,
  RotateCcw, CheckCircle, AlertTriangle,
  TrendingDown,
} from 'lucide-react';
import { HEALTH_MILESTONES } from '../data/healthMilestones';
import GoalCard from './GoalCard';
import { SlipModal, SlipAnalytics, getStoredSlips, saveStoredSlips } from './SlipTracker';

const ICON_MAP = {
  Heart, Droplet, Sparkles, Utensils, Wind,
  Smile, Activity, ShieldCheck, Zap,
};

// Маленькая статкарточка
function StatCard({ label, value, unit, sub, accent }) {
  return (
    <div className="bg-white/[0.04] border border-white/8 rounded-2xl p-4 flex flex-col gap-1">
      <span className="text-[11px] text-white/35 uppercase tracking-wider">{label}</span>
      <div className="flex items-baseline gap-1 mt-0.5">
        <span className={`text-[22px] font-semibold tabular leading-none ${accent || 'text-white'}`}>
          {value}
        </span>
        {unit && <span className="text-xs text-white/35">{unit}</span>}
      </div>
      {sub && <span className="text-[11px] text-white/30 leading-tight">{sub}</span>}
    </div>
  );
}

// Секция заголовка
function SectionTitle({ children }) {
  return (
    <p className="text-[11px] uppercase tracking-widest text-white/25 font-medium px-1 pt-2">
      {children}
    </p>
  );
}

export default function Dashboard({ userData, onReset, onUpdateUserData }) {
  const [elapsed, setElapsed]         = useState(0); // seconds
  const [showSos, setShowSos]         = useState(false);
  const [sosPhase, setSosPhase]       = useState('inhale');
  const [sosCount, setSosCount]       = useState(4);
  const [slips, setSlips]             = useState(() => getStoredSlips());
  const [showSlipModal, setShowSlipModal] = useState(false);

  const handleRecordSlip = (newEntry) => {
    setSlips((prev) => {
      const updated = [newEntry, ...prev];
      saveStoredSlips(updated);
      return updated;
    });
  };

  const handleDeleteSlip = (id) => {
    setSlips((prev) => {
      const updated = prev.filter(s => s.id !== id);
      saveStoredSlips(updated);
      return updated;
    });
  };

  const handleRelapseReset = () => {
    const nowIso = new Date().toISOString();
    onUpdateUserData?.({
      ...userData,
      quitTimestamp: nowIso
    });
  };

  // Живой таймер
  useEffect(() => {
    const update = () => {
      const diff = Math.max(0, Math.floor((Date.now() - new Date(userData.quitTimestamp).getTime()) / 1000));
      setElapsed(diff);
    };
    update();
    const id = setInterval(update, 1000);
    return () => clearInterval(id);
  }, [userData.quitTimestamp]);

  // SOS 4-7-8 дыхание
  useEffect(() => {
    if (!showSos) return;
    const id = setInterval(() => {
      setSosCount(prev => {
        if (prev > 1) return prev - 1;
        setSosPhase(p => {
          if (p === 'inhale') { setSosCount(7); return 'hold'; }
          if (p === 'hold')   { setSosCount(8); return 'exhale'; }
          setSosCount(4); return 'inhale';
        });
        return prev;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [showSos, sosPhase]);

  // Временные единицы
  const days    = Math.floor(elapsed / 86400);
  const hours   = Math.floor((elapsed % 86400) / 3600);
  const minutes = Math.floor((elapsed % 3600) / 60);
  const seconds = elapsed % 60;
  const pad     = (n) => String(n).padStart(2, '0');

  // Деньги
  const saved = ((elapsed / 86400) * (userData.dailyCost || 0)).toFixed(0);

  // Пропущено / счётчик
  const getAvoided = () => {
    const daysFloat = elapsed / 86400;
    if (userData.habitType === 'cigarettes') {
      const n = Math.floor(daysFloat * userData.cigsPerDay);
      return { value: n, unit: 'сиг.', sub: `~${(n / 20).toFixed(1)} пачки не выкурено` };
    }
    if (userData.habitType === 'sticks') {
      const n = Math.floor(daysFloat * userData.sticksPerDay);
      return { value: n, unit: 'стиков', sub: `~${(n / 20).toFixed(1)} пачки` };
    }
    // Вейп: устройства не куплены
    const devices = Math.floor(daysFloat / userData.vapeDays);
    return { value: devices, unit: `${units(devices, 'устройство', 'устройства', 'устройств')}`, sub: 'одноразок / картриджей' };
  };

  function units(n, one, few, many) {
    const mod10 = n % 10, mod100 = n % 100;
    if (mod10 === 1 && mod100 !== 11) return one;
    if ([2,3,4].includes(mod10) && ![12,13,14].includes(mod100)) return few;
    return many;
  }

  const avoided = getAvoided();
  const elapsedMin = Math.floor(elapsed / 60);

  // Иконка привычки
  const HabitIcon = userData.habitType === 'vape' ? Wind : userData.habitType === 'sticks' ? Flame : Cigarette;

  // SOS фаза
  const sosMeta = {
    inhale:  { label: 'Вдох через нос',         seconds: 4, colorClass: 'text-[#1aff8a]', borderClass: 'border-[#1aff8a]/40', bgClass: 'bg-[#1aff8a]/8',  scaleClass: 'scale-100' },
    hold:    { label: 'Задержи дыхание',         seconds: 7, colorClass: 'text-amber-300',  borderClass: 'border-amber-400/40',  bgClass: 'bg-amber-500/8',   scaleClass: 'scale-110' },
    exhale:  { label: 'Медленный выдох',         seconds: 8, colorClass: 'text-sky-300',    borderClass: 'border-sky-400/40',    bgClass: 'bg-sky-500/8',     scaleClass: 'scale-75'  },
  };
  const phase = sosMeta[sosPhase];

  return (
    <div className="max-w-sm mx-auto px-4 pt-6 pb-24 space-y-4">

      {/* Шапка */}
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-[#1aff8a]/10 border border-[#1aff8a]/20 flex items-center justify-center">
            <Wind className="w-4 h-4 text-[#1aff8a]" strokeWidth={1.5} />
          </div>
          <div>
            <span className="text-sm font-semibold text-white">PureLungs</span>
            <div className="flex items-center gap-1 mt-0.5">
              <HabitIcon className="w-3 h-3 text-white/30" strokeWidth={1.5} />
              <span className="text-[11px] text-white/30 capitalize">
                {userData.habitType === 'vape' ? 'Вейп' : userData.habitType === 'sticks' ? 'Стики' : 'Сигареты'}
              </span>
            </div>
          </div>
        </div>
        <button
          onClick={onReset}
          className="w-8 h-8 rounded-xl bg-white/[0.04] border border-white/8 flex items-center justify-center text-white/30 hover:text-white/60 transition-colors cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Главный счётчик */}
      <div className="bg-white/[0.04] border border-white/8 rounded-3xl p-6 text-center space-y-1">
        <p className="text-[11px] uppercase tracking-widest text-white/25">Без никотина</p>

        {/* Дни */}
        <div className="mt-3 mb-1">
          <span className="text-6xl font-bold text-white tabular tracking-tight leading-none">{days}</span>
          <span className="text-lg text-white/30 ml-1.5">
            {units(days, 'день', 'дня', 'дней')}
          </span>
        </div>

        {/* Часы : Минуты : Секунды */}
        <div className="flex items-center justify-center gap-1 text-white/30 tabular font-medium text-base">
          <span>{pad(hours)}</span>
          <span className="opacity-40">:</span>
          <span>{pad(minutes)}</span>
          <span className="opacity-40">:</span>
          <span className="text-[#1aff8a]">{pad(seconds)}</span>
        </div>

        <p className="text-[11px] text-white/20 pt-2">
          Начал(а) {new Date(userData.quitTimestamp).toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' })}
        </p>
      </div>

      {/* Метрики */}
      <SectionTitle>Прогресс</SectionTitle>
      <div className="grid grid-cols-2 gap-2.5">
        <StatCard
          label="Сэкономлено"
          value={Number(saved).toLocaleString('ru-RU')}
          unit="₽"
          sub={`${(userData.dailyCost * 30).toLocaleString('ru-RU')} ₽ / мес`}
          accent="text-[#1aff8a]"
        />
        <StatCard
          label={userData.habitType === 'vape' ? 'Не куплено' : 'Не выкурено'}
          value={avoided.value.toLocaleString('ru-RU')}
          unit={avoided.unit}
          sub={avoided.sub}
          accent="text-white"
        />
      </div>

      {/* Карточка цели */}
      <GoalCard savedRubles={saved} dailyCost={userData.dailyCost} />

      {/* Кнопки действий: SOS и Была затяжка */}
      <div className="grid grid-cols-2 gap-2.5">
        <button
          onClick={() => { setSosPhase('inhale'); setSosCount(4); setShowSos(true); }}
          className="
            flex items-center gap-2.5 px-3.5 py-3
            bg-white/[0.04] border border-white/8 hover:border-white/16
            rounded-2xl transition-all group cursor-pointer text-left
          "
        >
          <div className="w-8 h-8 rounded-xl bg-rose-500/10 border border-rose-500/20 flex items-center justify-center shrink-0">
            <AlertTriangle className="w-4 h-4 text-rose-400" strokeWidth={1.5} />
          </div>
          <div className="min-w-0">
            <div className="text-xs font-semibold text-white/90 group-hover:text-white truncate">SOS Дыхание</div>
            <div className="text-[10px] text-white/35 truncate">Снять тягу 4-7-8</div>
          </div>
        </button>

        <button
          onClick={() => setShowSlipModal(true)}
          className="
            flex items-center gap-2.5 px-3.5 py-3
            bg-white/[0.04] border border-white/8 hover:border-white/16
            rounded-2xl transition-all group cursor-pointer text-left
          "
        >
          <div className="w-8 h-8 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center shrink-0">
            <Flame className="w-4 h-4 text-amber-400" strokeWidth={1.5} />
          </div>
          <div className="min-w-0">
            <div className="text-xs font-semibold text-white/90 group-hover:text-white truncate">Была затяжка</div>
            <div className="text-[10px] text-white/35 truncate">Записать в дневник</div>
          </div>
        </button>
      </div>

      {/* Аналитика срывов */}
      <SlipAnalytics slips={slips} onDeleteSlip={handleDeleteSlip} />

      {/* Таймлайн здоровья */}
      <SectionTitle>Восстановление организма</SectionTitle>
      <div className="space-y-2">
        {HEALTH_MILESTONES.map((item) => {
          const done     = elapsedMin >= item.minutes;
          const progress = done ? 100 : Math.min(100, Math.round((elapsedMin / item.minutes) * 100));
          const inProg   = !done && progress > 0;
          const Icon     = ICON_MAP[item.icon] || Heart;

          return (
            <div
              key={item.id}
              className={`
                rounded-2xl border p-4 transition-all
                ${done
                  ? 'bg-[#1aff8a]/5 border-[#1aff8a]/15'
                  : inProg
                    ? 'bg-white/[0.04] border-white/8'
                    : 'bg-white/[0.02] border-white/5 opacity-50'}
              `}
            >
              <div className="flex items-start gap-3">
                {/* Иконка */}
                <div className={`
                  mt-0.5 w-8 h-8 rounded-xl flex items-center justify-center shrink-0
                  ${done ? 'bg-[#1aff8a]/10 text-[#1aff8a]' : inProg ? 'bg-white/8 text-white/50' : 'bg-white/5 text-white/20'}
                `}>
                  <Icon className="w-4 h-4" strokeWidth={1.5} />
                </div>

                <div className="flex-1 min-w-0">
                  {/* Строка заголовка */}
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span className={`text-sm font-medium truncate ${done ? 'text-white' : 'text-white/60'}`}>
                      {item.title}
                    </span>
                    {done
                      ? <CheckCircle className="w-4 h-4 text-[#1aff8a] shrink-0" strokeWidth={1.5} />
                      : <span className="text-[11px] text-white/25 shrink-0 tabular">{progress}%</span>}
                  </div>

                  <p className={`text-[12px] leading-relaxed ${done ? 'text-white/50' : 'text-white/30'}`}>
                    {item.description}
                  </p>

                  {/* Прогресс-бар */}
                  {!done && (
                    <div className="mt-2.5 h-[3px] rounded-full bg-white/[0.06] overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-700 ${inProg ? 'bg-white/30' : 'bg-transparent'}`}
                        style={{ width: `${progress}%` }}
                      />
                    </div>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* SOS Модальное окно */}
      {showSos && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-5 bg-black/70 backdrop-blur-xl">
          <div className="w-full max-w-xs bg-[#111418] border border-white/10 rounded-3xl p-6 text-center space-y-5 shadow-2xl">

            <div>
              <p className="text-xs uppercase tracking-widest text-white/25 mb-1.5">Дыхание 4–7–8</p>
              <p className="text-[13px] text-white/40 leading-snug">
                Позыв проходит за 2–3 минуты.<br/>Дыши медленно вместе с кругом.
              </p>
            </div>

            {/* Круг дыхания */}
            <div className="flex items-center justify-center py-2">
              <div className="relative w-44 h-44 flex items-center justify-center">
                {/* Внешнее кольцо — анимированное */}
                <div
                  className={`
                    absolute inset-0 rounded-full border-2 transition-all duration-1000
                    ${phase.borderClass} ${phase.bgClass} ${phase.scaleClass}
                  `}
                />
                {/* Содержимое */}
                <div className="relative z-10 flex flex-col items-center gap-1">
                  <span className={`text-[42px] font-bold tabular leading-none ${phase.colorClass}`}>
                    {sosCount}
                  </span>
                  <span className="text-[11px] text-white/35 font-medium">
                    {phase.label}
                  </span>
                </div>
              </div>
            </div>

            {/* Шаги (визуальный индикатор фазы) */}
            <div className="flex justify-center gap-1.5">
              {['inhale','hold','exhale'].map((p) => (
                <div
                  key={p}
                  className={`h-1 rounded-full transition-all duration-300 ${
                    sosPhase === p ? `w-6 ${phase.bgClass} border ${phase.borderClass}` : 'w-2 bg-white/10'
                  }`}
                />
              ))}
            </div>

            <button
              onClick={() => setShowSos(false)}
              className="w-full py-3 rounded-xl bg-white/[0.06] hover:bg-white/[0.1] border border-white/8 text-sm text-white/60 hover:text-white/80 transition-all cursor-pointer"
            >
              Стало легче — закрыть
            </button>
          </div>
        </div>
      )}

      {/* Модалка записи затяжки / срыва */}
      <SlipModal
        isOpen={showSlipModal}
        onClose={() => setShowSlipModal(false)}
        onRecordSlip={handleRecordSlip}
        onRelapseReset={handleRelapseReset}
      />
    </div>
  );
}
