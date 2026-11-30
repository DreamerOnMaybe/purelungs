import React, { useState, useEffect } from 'react';
import Onboarding from './components/Onboarding';
import Dashboard from './components/Dashboard';

export default function App() {
  const [userData, setUserData] = useState(() => {
    try {
      const saved = localStorage.getItem('purelungs_user');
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
        tg.setHeaderColor('#0f172a');
        tg.setBackgroundColor('#020617');
      } catch {
        // Fallback если старая версия Telegram
      }
    }
  }, []);

  const handleCompleteOnboarding = (data) => {
    setUserData(data);
    try {
      localStorage.setItem('purelungs_user', JSON.stringify(data));
    } catch (e) {
      console.error('Failed to save to localStorage', e);
    }
  };

  const handleUpdateUserData = (updatedData) => {
    setUserData(updatedData);
    try {
      localStorage.setItem('purelungs_user', JSON.stringify(updatedData));
    } catch (e) {
      console.error('Failed to update localStorage', e);
    }
  };

  const handleReset = () => {
    if (window.confirm('Сбросить текущие настройки и пройти опрос заново?')) {
      localStorage.removeItem('purelungs_user');
      setUserData(null);
    }
  };

  return (
    <main className="min-h-screen bg-slate-950 flex flex-col justify-start">
      {userData ? (
        <Dashboard userData={userData} onReset={handleReset} onUpdateUserData={handleUpdateUserData} />
      ) : (
        <Onboarding onComplete={handleCompleteOnboarding} />
      )}
    </main>
  );
}
