import React, { useState, useEffect } from 'react';
import Onboarding from './components/Onboarding';
import Dashboard from './components/Dashboard';
import RelapseSummary from './components/RelapseSummary';

const USER_KEY = 'purelungs_user';
const RELAPSE_SUMMARY_KEY = 'purelungs_relapse_summary';
const SLIPS_KEY = 'purelungs_slips';

export default function App() {
  const [userData, setUserData] = useState(() => {
    try {
      const saved = localStorage.getItem(USER_KEY);
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [relapseSummary, setRelapseSummary] = useState(() => {
    try {
      const saved = localStorage.getItem(RELAPSE_SUMMARY_KEY);
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  // Инициализация Telegram Web App (если открыто внутри Telegram)
  useEffect(() => {
    if (window.Telegram?.WebApp) {
      const tg = window.Telegram.WebApp;
      tg.ready();
      tg.expand();
      try {
        tg.setHeaderColor('#080c10');
        tg.setBackgroundColor('#080c10');
      } catch {
        // Fallback если старая версия Telegram
      }
    }
  }, []);

  const handleCompleteOnboarding = (data) => {
    setUserData(data);
    try {
      localStorage.setItem(USER_KEY, JSON.stringify(data));
    } catch (e) {
      console.error('Failed to save to localStorage', e);
    }
  };

  const handleFinishRelapse = (summary) => {
    setRelapseSummary(summary);
    try {
      localStorage.setItem(RELAPSE_SUMMARY_KEY, JSON.stringify(summary));
    } catch (e) {
      console.error('Failed to save relapse summary', e);
    }
  };

  const handleCloseRelapseSummary = () => {
    localStorage.removeItem(RELAPSE_SUMMARY_KEY);
    localStorage.removeItem(USER_KEY);
    localStorage.removeItem(SLIPS_KEY);
    setRelapseSummary(null);
    setUserData(null);
  };

  const handleReset = () => {
    if (window.confirm('Сбросить текущие настройки и пройти опрос заново?')) {
      localStorage.removeItem(USER_KEY);
      setUserData(null);
    }
  };

  return (
    <main className="min-h-screen bg-[#080c10] flex flex-col justify-start">
      {relapseSummary ? (
        <RelapseSummary summary={relapseSummary} onClose={handleCloseRelapseSummary} />
      ) : userData ? (
        <Dashboard userData={userData} onReset={handleReset} onFinishRelapse={handleFinishRelapse} />
      ) : (
        <Onboarding onComplete={handleCompleteOnboarding} />
      )}
    </main>
  );
}
