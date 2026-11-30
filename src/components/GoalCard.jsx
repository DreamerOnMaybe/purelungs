import React, { useState } from 'react';
import { Target, Plus, Pencil, X } from 'lucide-react';

const STORAGE_KEY = 'purelungs_goal';

function formatDate(date) {
  return date.toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' });
}

export default function GoalCard({ savedRubles, dailyCost }) {
  const [goal, setGoal] = useState(() => {
    try { return JSON.parse(localStorage.getItem(STORAGE_KEY)) || null; }
    catch { return null; }
  });
  const [showModal, setShowModal] = useState(false);
  const [inputName, setInputName] = useState('');
  const [inputAmount, setInputAmount] = useState('');
  const [error, setError] = useState('');

  const saved = Number(savedRubles) || 0;
  const daily = Number(dailyCost) || 0;

  // --- Расчёты ---
  const progress = goal
    ? Math.min(100, Math.round((saved / goal.amount) * 100))
    : 0;

  const remaining = goal ? Math.max(0, goal.amount - saved) : 0;

  const getTargetDate = () => {
    if (!goal || daily <= 0 || remaining <= 0) return null;
    const daysLeft = Math.ceil(remaining / daily);
    const date = new Date();
    date.setDate(date.getDate() + daysLeft);
    return { date, days: daysLeft };
  };
  const targetInfo = goal ? getTargetDate() : null;

  // --- Сохранение ---
  const saveGoal = () => {
    const name = inputName.trim();
    const amount = Number(inputAmount);
    if (!name) { setError('Введи название цели'); return; }
    if (!amount || amount <= 0) { setError('Введи корректную сумму'); return; }
    const newGoal = { name, amount };
    setGoal(newGoal);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(newGoal));
    setShowModal(false);
    setError('');
  };

  const openEdit = () => {
    setInputName(goal?.name || '');
    setInputAmount(goal?.amount?.toString() || '');
    setError('');
    setShowModal(true);
  };

  const removeGoal = () => {
    setGoal(null);
    localStorage.removeItem(STORAGE_KEY);
  };

  // --- Вид: цель не задана ---
  if (!goal) {
    return (
      <>
        <button
          onClick={() => { setInputName(''); setInputAmount(''); setError(''); setShowModal(true); }}
          className="
            w-full flex items-center gap-3 px-4 py-3.5 rounded-2xl
            bg-white/[0.03] border border-dashed border-white/12
            hover:border-white/20 hover:bg-white/[0.05]
            transition-all group cursor-pointer text-left
          "
        >
          <div className="w-9 h-9 rounded-xl bg-violet-500/10 border border-violet-500/20 flex items-center justify-center shrink-0 group-hover:bg-violet-500/15 transition-colors">
            <Plus className="w-4 h-4 text-violet-400" strokeWidth={2} />
          </div>
          <div>
            <div className="text-sm font-medium text-white/60 group-hover:text-white/80 transition-colors">Добавить цель</div>
            <div className="text-[11px] text-white/25">Трать экономию на что-то важное</div>
          </div>
        </button>

        {showModal && <GoalModal
          name={inputName} setName={setInputName}
          amount={inputAmount} setAmount={setInputAmount}
          error={error} onSave={saveGoal}
          onClose={() => setShowModal(false)}
        />}
      </>
    );
  }

  // --- Вид: цель задана ---
  const isReached = saved >= goal.amount;

  return (
    <>
      <div className={`
        rounded-2xl border p-4 space-y-3 transition-all
        ${isReached
          ? 'bg-violet-500/8 border-violet-500/25'
          : 'bg-white/[0.04] border-white/8'}
      `}>
        {/* Заголовок карточки */}
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <div className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${
              isReached ? 'bg-violet-500/20 text-violet-300' : 'bg-violet-500/10 text-violet-400'
            }`}>
              <Target className="w-4 h-4" strokeWidth={1.5} />
            </div>
            <div className="min-w-0">
              <p className="text-[11px] uppercase tracking-widest text-white/25">Цель</p>
              <p className="text-sm font-medium text-white leading-tight truncate">{goal.name}</p>
            </div>
          </div>
          {/* Кнопки */}
          <div className="flex gap-1 shrink-0">
            <button
              onClick={openEdit}
              className="w-7 h-7 rounded-lg bg-white/5 hover:bg-white/10 border border-white/8 flex items-center justify-center text-white/30 hover:text-white/60 transition-all cursor-pointer"
            >
              <Pencil className="w-3 h-3" strokeWidth={2} />
            </button>
            <button
              onClick={removeGoal}
              className="w-7 h-7 rounded-lg bg-white/5 hover:bg-rose-500/15 border border-white/8 hover:border-rose-500/30 flex items-center justify-center text-white/30 hover:text-rose-400 transition-all cursor-pointer"
            >
              <X className="w-3 h-3" strokeWidth={2} />
            </button>
          </div>
        </div>

        {/* Прогресс-бар */}
        <div>
          <div className="flex justify-between items-baseline mb-1.5">
            <span className="text-[11px] text-white/35">
              {saved.toLocaleString('ru-RU')} ₽ из {goal.amount.toLocaleString('ru-RU')} ₽
            </span>
            <span className={`text-sm font-semibold tabular ${isReached ? 'text-violet-300' : 'text-white/80'}`}>
              {progress}%
            </span>
          </div>
          <div className="h-2 rounded-full bg-white/[0.06] overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-700 ${
                isReached
                  ? 'bg-gradient-to-r from-violet-500 to-violet-400'
                  : 'bg-gradient-to-r from-violet-600 to-violet-400'
              }`}
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        {/* Нижняя строка: осталось / дата */}
        {isReached ? (
          <p className="text-[12px] text-violet-300 font-medium">
            🎉 Цель достигнута! Ты справился(лась).
          </p>
        ) : (
          <div className="flex items-center justify-between gap-2">
            <p className="text-[12px] text-white/40">
              Осталось накопить:{' '}
              <span className="text-white/70 font-medium">
                {remaining.toLocaleString('ru-RU')} ₽
              </span>
            </p>
            {targetInfo && (
              <p className="text-[11px] text-white/25 text-right shrink-0">
                ~{formatDate(targetInfo.date)}
              </p>
            )}
          </div>
        )}
      </div>

      {showModal && <GoalModal
        name={inputName} setName={setInputName}
        amount={inputAmount} setAmount={setInputAmount}
        error={error} onSave={saveGoal}
        onClose={() => setShowModal(false)}
        isEdit
      />}
    </>
  );
}

// Модальное окно добавления / редактирования
function GoalModal({ name, setName, amount, setAmount, error, onSave, onClose, isEdit }) {
  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4 bg-black/70 backdrop-blur-xl">
      <div className="w-full max-w-xs bg-[#111418] border border-white/10 rounded-3xl p-6 space-y-4 shadow-2xl">
        <div className="flex items-center justify-between">
          <p className="text-sm font-semibold text-white">
            {isEdit ? 'Редактировать цель' : 'Новая цель'}
          </p>
          <button
            onClick={onClose}
            className="w-7 h-7 rounded-lg bg-white/5 hover:bg-white/10 border border-white/8 flex items-center justify-center text-white/40 hover:text-white/70 transition-all cursor-pointer"
          >
            <X className="w-3.5 h-3.5" strokeWidth={2} />
          </button>
        </div>

        {/* Название */}
        <div className="space-y-1.5">
          <label className="text-xs text-white/40 uppercase tracking-wider">Название</label>
          <input
            type="text"
            placeholder="Новый iPhone, поездка в Турцию…"
            value={name}
            onChange={e => setName(e.target.value)}
            maxLength={40}
            autoFocus
            className="
              w-full bg-white/5 border border-white/10 rounded-xl
              px-3 py-2.5 text-sm text-white placeholder-white/20
              focus:outline-none focus:border-violet-500/50
            "
          />
        </div>

        {/* Сумма */}
        <div className="space-y-1.5">
          <label className="text-xs text-white/40 uppercase tracking-wider">Сумма (₽)</label>
          <input
            type="number"
            inputMode="numeric"
            placeholder="50 000"
            value={amount}
            onChange={e => setAmount(e.target.value)}
            min={1}
            className="
              w-full bg-white/5 border border-white/10 rounded-xl
              px-3 py-2.5 text-sm text-white placeholder-white/20
              focus:outline-none focus:border-violet-500/50
              [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none
            "
          />
        </div>

        {error && (
          <p className="text-xs text-rose-400">{error}</p>
        )}

        <button
          onClick={onSave}
          className="
            w-full py-3 rounded-xl
            bg-violet-500 hover:bg-violet-400
            text-white text-sm font-semibold
            transition-all active:scale-[0.98] cursor-pointer
          "
        >
          {isEdit ? 'Сохранить' : 'Добавить цель'}
        </button>
      </div>
    </div>
  );
}
