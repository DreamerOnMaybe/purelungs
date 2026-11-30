import React, { useState } from 'react';
import { Wind, Flame, Cigarette, Calendar, CheckCircle2 } from 'lucide-react';

// Маленькая вспомогательная кнопка выбора
function ChipButton({ active, onClick, children }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`
        px-3 py-1.5 rounded-lg text-xs font-medium border transition-all cursor-pointer
        ${active
          ? 'bg-[#1aff8a]/10 border-[#1aff8a]/40 text-[#1aff8a]'
          : 'bg-transparent border-white/8 text-white/40 hover:border-white/20 hover:text-white/60'}
      `}
    >
      {children}
    </button>
  );
}

// Поле ввода с меткой
function Field({ label, value, onChange, min, max, step, suffix }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <span className="text-sm text-white/50 flex-1">{label}</span>
      <div className="flex items-center gap-1.5">
        <input
          type="number"
          inputMode="numeric"
          min={min}
          max={max}
          step={step || 1}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="
            w-24 bg-white/5 border border-white/10 rounded-lg
            px-2.5 py-1.5 text-sm text-right font-medium text-white
            focus:outline-none focus:border-[#1aff8a]/50
            [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none
          "
        />
        {suffix && <span className="text-xs text-white/35 w-5">{suffix}</span>}
      </div>
    </div>
  );
}

// Карточка выбора типа привычки
function HabitCard({ value, current, onClick, Icon, label }) {
  const active = current === value;
  return (
    <button
      type="button"
      onClick={() => onClick(value)}
      className={`
        flex flex-col items-center justify-center gap-2 p-4 rounded-2xl border transition-all cursor-pointer
        ${active
          ? 'bg-[#1aff8a]/8 border-[#1aff8a]/30 text-[#1aff8a]'
          : 'bg-white/[0.03] border-white/8 text-white/40 hover:border-white/15 hover:text-white/60'}
      `}
    >
      <Icon className="w-5 h-5" strokeWidth={1.5} />
      <span className="text-[11px] font-medium leading-tight text-center">{label}</span>
    </button>
  );
}

export default function Onboarding({ onComplete }) {
  const [habitType, setHabitType]   = useState('vape');
  const [vapePrice, setVapePrice]   = useState(1200);
  const [vapeDays, setVapeDays]     = useState(5);
  const [stickPrice, setStickPrice] = useState(230);
  const [sticksPerDay, setSticksPerDay] = useState(20);
  const [cigPrice, setCigPrice]     = useState(210);
  const [cigsPerDay, setCigsPerDay] = useState(15);
  const [isNow, setIsNow]           = useState(true);
  const [customDate, setCustomDate] = useState(
    new Date(Date.now() - 3 * 3600 * 1000).toISOString().slice(0, 16)
  );

  const dailyCost = (() => {
    if (habitType === 'vape')        return vapeDays > 0 ? Math.round(vapePrice / vapeDays) : 0;
    if (habitType === 'sticks')      return Math.round((stickPrice / 20) * sticksPerDay);
    if (habitType === 'cigarettes')  return Math.round((cigPrice / 20) * cigsPerDay);
    return 0;
  })();

  const handleSubmit = (e) => {
    e.preventDefault();
    onComplete({
      habitType,
      vapePrice: +vapePrice, vapeDays: +vapeDays,
      stickPrice: +stickPrice, sticksPerDay: +sticksPerDay,
      cigPrice: +cigPrice, cigsPerDay: +cigsPerDay,
      dailyCost,
      quitTimestamp: isNow ? new Date().toISOString() : new Date(customDate).toISOString(),
      createdAt: new Date().toISOString(),
    });
  };

  const divider = <div className="h-px bg-white/6 -mx-5" />;

  return (
    <div className="min-h-screen flex items-start justify-center px-4 pb-10 pt-8">
      <div className="w-full max-w-sm">

        {/* Лого и заголовок */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-[18px] bg-[#1aff8a]/10 border border-[#1aff8a]/20 mb-4">
            <Wind className="w-7 h-7 text-[#1aff8a]" strokeWidth={1.5} />
          </div>
          <h1 className="text-[26px] font-semibold text-white tracking-tight">PureLungs</h1>
          <p className="text-sm text-white/40 mt-1">Настроим твой личный трекер</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">

          {/* Блок 1: Тип привычки */}
          <section className="bg-white/[0.04] border border-white/8 rounded-2xl p-5 space-y-4">
            <p className="text-xs uppercase tracking-widest text-white/30 font-medium">Что употребляешь</p>
            <div className="grid grid-cols-3 gap-2">
              <HabitCard value="vape"       current={habitType} onClick={setHabitType} Icon={Wind}      label="Вейп / Одноразка" />
              <HabitCard value="sticks"     current={habitType} onClick={setHabitType} Icon={Flame}     label={`Стики\nIQOS / glo`} />
              <HabitCard value="cigarettes" current={habitType} onClick={setHabitType} Icon={Cigarette} label="Классические сигареты" />
            </div>
          </section>

          {/* Блок 2: Расходы */}
          <section className="bg-white/[0.04] border border-white/8 rounded-2xl p-5 space-y-4">
            <p className="text-xs uppercase tracking-widest text-white/30 font-medium">Расходы</p>

            {habitType === 'vape' && (
              <>
                <Field label="Цена устройства / жидкости" value={vapePrice} onChange={setVapePrice} min={1} max={50000} step={1} suffix="₽" />
                {divider}
                <div className="space-y-2">
                  <span className="text-sm text-white/50">Хватает на (дней)</span>
                  <div className="flex gap-2 flex-wrap">
                    {[2, 3, 4, 5, 7, 10].map(d => (
                      <ChipButton key={d} active={+vapeDays === d} onClick={() => setVapeDays(d)}>{d} дн.</ChipButton>
                    ))}
                  </div>
                </div>
              </>
            )}

            {habitType === 'sticks' && (
              <>
                <Field label="Цена пачки стиков" value={stickPrice} onChange={setStickPrice} min={1} max={10000} step={1} suffix="₽" />
                {divider}
                <div className="space-y-2">
                  <span className="text-sm text-white/50">Стиков в день</span>
                  <div className="flex gap-2 flex-wrap">
                    {[5, 10, 15, 20, 25, 30].map(c => (
                      <ChipButton key={c} active={+sticksPerDay === c} onClick={() => setSticksPerDay(c)}>{c}</ChipButton>
                    ))}
                  </div>
                </div>
              </>
            )}

            {habitType === 'cigarettes' && (
              <>
                <Field label="Цена пачки" value={cigPrice} onChange={setCigPrice} min={1} max={10000} step={1} suffix="₽" />
                {divider}
                <div className="space-y-2">
                  <span className="text-sm text-white/50">Сигарет в день</span>
                  <div className="flex gap-2 flex-wrap">
                    {[5, 10, 15, 20, 25, 30].map(c => (
                      <ChipButton key={c} active={+cigsPerDay === c} onClick={() => setCigsPerDay(c)}>{c}</ChipButton>
                    ))}
                  </div>
                </div>
              </>
            )}

            {divider}

            {/* Превью экономии */}
            <div className="flex items-center justify-between pt-1">
              <span className="text-sm text-white/40">Экономия в день</span>
              <span className="text-sm font-semibold text-[#1aff8a] tabular">
                {dailyCost.toLocaleString('ru-RU')} ₽
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-white/40">В месяц (~30 дней)</span>
              <span className="text-sm font-semibold text-white/80 tabular">
                {(dailyCost * 30).toLocaleString('ru-RU')} ₽
              </span>
            </div>
          </section>

          {/* Блок 3: Дата отказа */}
          <section className="bg-white/[0.04] border border-white/8 rounded-2xl p-5 space-y-4">
            <p className="text-xs uppercase tracking-widest text-white/30 font-medium">Точка отсчёта</p>
            <div className="grid grid-cols-2 gap-2">
              <ChipButton active={isNow} onClick={() => setIsNow(true)}>
                Прямо сейчас
              </ChipButton>
              <ChipButton active={!isNow} onClick={() => setIsNow(false)}>
                <Calendar className="inline w-3.5 h-3.5 mr-1 -mt-0.5" />
                Указать время
              </ChipButton>
            </div>
            {!isNow && (
              <input
                type="datetime-local"
                value={customDate}
                onChange={(e) => setCustomDate(e.target.value)}
                className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2.5 text-sm text-white/80 focus:outline-none focus:border-[#1aff8a]/40"
              />
            )}
          </section>

          {/* CTA */}
          <button
            type="submit"
            className="
              w-full py-3.5 rounded-2xl mt-1
              bg-[#1aff8a] text-[#080c10]
              font-semibold text-sm tracking-tight
              hover:bg-[#00f07a] active:scale-[0.98]
              transition-all cursor-pointer
              flex items-center justify-center gap-2
            "
          >
            <CheckCircle2 className="w-4 h-4" strokeWidth={2.5} />
            Начать путь
          </button>
        </form>
      </div>
    </div>
  );
}
