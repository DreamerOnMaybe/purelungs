import React, { useState } from 'react';
import {
  Zap,
  Coffee,
  Wine,
  Users,
  Moon,
  Utensils,
  RotateCcw,
  X,
  Trash2,
  BarChart2,
  CheckCircle2
} from 'lucide-react';

export const TRIGGERS = [
  { id: 'stress', label: 'Стресс', icon: Zap, color: 'text-amber-400 bg-amber-500/10 border-amber-500/20' },
  { id: 'coffee', label: 'Кофе', icon: Coffee, color: 'text-orange-400 bg-orange-500/10 border-orange-500/20' },
  { id: 'alcohol', label: 'Алкоголь', icon: Wine, color: 'text-rose-400 bg-rose-500/10 border-rose-500/20' },
  { id: 'company', label: 'За компанию', icon: Users, color: 'text-sky-400 bg-sky-500/10 border-sky-500/20' },
  { id: 'boredom', label: 'Скука', icon: Moon, color: 'text-purple-400 bg-purple-500/10 border-purple-500/20' },
  { id: 'meal', label: 'После еды', icon: Utensils, color: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20' },
];

const SLIPS_KEY = 'purelungs_slips';

export function getStoredSlips() {
  try {
    const raw = localStorage.getItem(SLIPS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function saveStoredSlips(slips) {
  try {
    localStorage.setItem(SLIPS_KEY, JSON.stringify(slips));
  } catch (e) {
    console.error('Failed to save slips', e);
  }
}

// --- МОДАЛКА ЗАПИСИ ЗАТЯЖКИ / СРЫВА ---
export function SlipModal({ isOpen, onClose, onRecordSlip, onRelapseReset }) {
  const [slipType, setSlipType] = useState('slip'); // 'slip' (затяжка) | 'relapse' (полный срыв)
  const [successNotice, setSuccessNotice] = useState(false);

  if (!isOpen) return null;

  const handleSelectTrigger = (triggerLabel) => {
    if (successNotice) return;

    const newEntry = {
      id: 'slip_' + Date.now(),
      timestamp: new Date().toISOString(),
      type: slipType,
      trigger: triggerLabel,
    };

    if (slipType === 'relapse') {
      onRecordSlip(newEntry);
      onClose();
      onRelapseReset(newEntry);
      return;
    }

    onRecordSlip(newEntry);
    setSuccessNotice(true);
    setTimeout(() => {
      setSuccessNotice(false);
      onClose();
    }, 1100);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4 bg-black/75 backdrop-blur-xl">
      <div className="w-full max-w-sm bg-[#111418] border border-white/10 rounded-3xl p-5 space-y-4 shadow-2xl">
        
        {/* Заголовок */}
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-sm font-semibold text-white">Была затяжка?</h3>
            <p className="text-[11px] text-white/40">Фиксация триггера помогает не повторять ошибку</p>
          </div>
          <button
            onClick={onClose}
            className="w-7 h-7 rounded-lg bg-white/5 hover:bg-white/10 border border-white/8 flex items-center justify-center text-white/40 hover:text-white/70 transition-all cursor-pointer"
          >
            <X className="w-3.5 h-3.5" strokeWidth={2} />
          </button>
        </div>

        {/* Выбор типа: Случайная затяжка VS Полный срыв */}
        <div className="grid grid-cols-2 gap-2 p-1 bg-white/[0.03] border border-white/8 rounded-2xl">
          <button
            type="button"
            onClick={() => setSlipType('slip')}
            className={`py-2 px-2.5 rounded-xl text-left transition-all cursor-pointer ${
              slipType === 'slip'
                ? 'bg-amber-500/15 border border-amber-500/30 text-amber-300 shadow-sm'
                : 'text-white/40 hover:text-white/60 border border-transparent'
            }`}
          >
            <div className="text-xs font-semibold leading-tight flex items-center gap-1.5">
              <span>Случайная затяжка</span>
            </div>
            <div className="text-[10px] opacity-70 mt-0.5">Таймер не сбрасывается</div>
          </button>

          <button
            type="button"
            onClick={() => setSlipType('relapse')}
            className={`py-2 px-2.5 rounded-xl text-left transition-all cursor-pointer ${
              slipType === 'relapse'
                ? 'bg-rose-500/15 border border-rose-500/30 text-rose-300 shadow-sm'
                : 'text-white/40 hover:text-white/60 border border-transparent'
            }`}
          >
            <div className="text-xs font-semibold leading-tight flex items-center gap-1.5">
              <RotateCcw className="w-3 h-3" />
              <span>Полный срыв</span>
            </div>
            <div className="text-[10px] opacity-70 mt-0.5">Итоги и новый старт</div>
          </button>
        </div>

        {/* Выбор триггера в 1 тап */}
        <div className="space-y-2">
          <p className="text-[11px] uppercase tracking-wider text-white/30 font-medium">
            Что спровоцировало? (выбери в 1 тап):
          </p>
          <div className="grid grid-cols-3 gap-2">
            {TRIGGERS.map((t) => {
              const Icon = t.icon;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => handleSelectTrigger(t.label)}
                  className="flex flex-col items-center justify-center gap-1.5 p-3 rounded-2xl bg-white/[0.03] hover:bg-white/[0.08] border border-white/8 hover:border-white/20 transition-all cursor-pointer active:scale-95 group text-center"
                >
                  <div className={`w-8 h-8 rounded-xl flex items-center justify-center border ${t.color}`}>
                    <Icon className="w-4 h-4" strokeWidth={1.5} />
                  </div>
                  <span className="text-[11px] font-medium text-white/70 group-hover:text-white leading-tight">
                    {t.label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Уведомление об успешной записи */}
        {successNotice && (
          <div className="flex items-center justify-center gap-2 py-2 px-3 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs font-medium animate-in fade-in zoom-in duration-200">
            <CheckCircle2 className="w-4 h-4" />
            <span>Записано в дневник. Продолжаем путь!</span>
          </div>
        )}
      </div>
    </div>
  );
}

// --- БЛОК АНАЛИТИКИ СРЫВОВ ---
export function SlipAnalytics({ slips, onDeleteSlip, readOnly = false }) {
  const totalSlips = slips.length;

  // Подсчёт статистики по триггерам
  const triggerCounts = slips.reduce((acc, curr) => {
    acc[curr.trigger] = (acc[curr.trigger] || 0) + 1;
    return acc;
  }, {});

  // Сортировка по частоте
  const sortedStats = Object.entries(triggerCounts)
    .map(([trigger, count]) => ({
      trigger,
      count,
      percent: Math.round((count / totalSlips) * 100),
      meta: TRIGGERS.find(t => t.label === trigger) || TRIGGERS[0]
    }))
    .sort((a, b) => b.count - a.count);

  const topTrigger = sortedStats[0];

  const formatDate = (isoString) => {
    try {
      const d = new Date(isoString);
      return d.toLocaleDateString('ru-RU', {
        day: 'numeric',
        month: 'short',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return '';
    }
  };

  return (
    <div className="bg-white/[0.04] border border-white/8 rounded-2xl p-4 space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center">
            <BarChart2 className="w-3.5 h-3.5 text-amber-400" strokeWidth={1.5} />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-white">Аналитика срывов</h3>
            <p className="text-[11px] text-white/30">
              {totalSlips === 0 ? 'Чистый результат' : `Всего записей: ${totalSlips}`}
            </p>
          </div>
        </div>

        {topTrigger && (
          <span className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-amber-500/15 border border-amber-500/30 text-amber-300">
            Частый: {topTrigger.trigger} ({topTrigger.percent}%)
          </span>
        )}
      </div>

      {totalSlips === 0 ? (
        <div className="py-4 px-3 rounded-xl bg-white/[0.02] border border-white/5 text-center space-y-1">
          <p className="text-xs font-medium text-emerald-400">🌱 Срывов не зафиксировано</p>
          <p className="text-[11px] text-white/30 leading-relaxed">
            Ты отлично справляешься. Если возникнет тяга — используй кнопку SOS!
          </p>
        </div>
      ) : (
        <>
          {/* Визуальная статистика в процентах */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-[11px] uppercase tracking-wider text-white/25 font-medium">
              <span>Распределение триггеров:</span>
              {sortedStats.length > 3 && (
                <span className="text-[10px] normal-case tracking-normal text-white/30">
                  топ-3 • скролл ({sortedStats.length})
                </span>
              )}
            </div>
            <div className={`space-y-1.5 ${sortedStats.length > 3 ? 'max-h-[96px] overflow-y-auto pr-1.5 thin-scroll' : ''}`}>
              {sortedStats.map((item) => {
                const Icon = item.meta.icon;
                return (
                  <div key={item.trigger} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <div className="flex items-center gap-1.5 text-white/80">
                        <Icon className="w-3.5 h-3.5 opacity-60" strokeWidth={1.5} />
                        <span>{item.trigger}</span>
                      </div>
                      <span className="text-[11px] text-white/40 tabular">
                        {item.count} раз ({item.percent}%)
                      </span>
                    </div>
                    {/* Тонкий прогресс-бар */}
                    <div className="h-1.5 rounded-full bg-white/[0.06] overflow-hidden">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-amber-500 to-amber-300 transition-all duration-500"
                        style={{ width: `${item.percent}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Журнал записей */}
          <div className="space-y-2 pt-2 border-t border-white/6">
            <div className="flex items-center justify-between text-[11px] uppercase tracking-wider text-white/25 font-medium">
              <span>Журнал записей</span>
              {totalSlips > 3 && (
                <span className="text-[10px] normal-case tracking-normal text-white/30">
                  всего {totalSlips} • скролл
                </span>
              )}
            </div>

            <div className={`space-y-1.5 ${totalSlips > 3 ? 'max-h-[176px] overflow-y-auto pr-1.5 thin-scroll' : ''}`}>
              {slips.map((slip) => {
                const isRelapse = slip.type === 'relapse';
                const triggerMeta = TRIGGERS.find(t => t.label === slip.trigger) || TRIGGERS[0];
                const Icon = triggerMeta.icon;

                return (
                  <div
                    key={slip.id}
                    className="flex items-center justify-between p-2.5 rounded-xl bg-white/[0.02] border border-white/5 hover:border-white/10 transition-colors"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 border ${triggerMeta.color}`}>
                        <Icon className="w-3.5 h-3.5" strokeWidth={1.5} />
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span className="text-xs font-medium text-white/90">{slip.trigger}</span>
                          <span className={`text-[9px] px-1.5 py-0.2 rounded font-medium ${
                            isRelapse
                              ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                              : 'bg-amber-500/15 text-amber-300 border border-amber-500/20'
                          }`}>
                            {isRelapse ? 'Полный срыв' : 'Затяжка'}
                          </span>
                        </div>
                        <div className="text-[10px] text-white/30">{formatDate(slip.timestamp)}</div>
                      </div>
                    </div>

                    {!readOnly && onDeleteSlip && (
                      <button
                        type="button"
                        onClick={() => onDeleteSlip(slip.id)}
                        title="Удалить запись"
                        className="w-6 h-6 rounded-md flex items-center justify-center text-white/20 hover:text-rose-400 hover:bg-rose-500/10 transition-all cursor-pointer"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
