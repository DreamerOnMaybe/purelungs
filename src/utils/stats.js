export function pluralize(n, one, few, many) {
  const mod10 = n % 10;
  const mod100 = n % 100;
  if (mod10 === 1 && mod100 !== 11) return one;
  if ([2, 3, 4].includes(mod10) && ![12, 13, 14].includes(mod100)) return few;
  return many;
}

export function getElapsedSeconds(quitTimestamp) {
  if (!quitTimestamp) return 0;
  return Math.max(0, Math.floor((Date.now() - new Date(quitTimestamp).getTime()) / 1000));
}

export function splitElapsedTime(elapsedSeconds) {
  const days = Math.floor(elapsedSeconds / 86400);
  const hours = Math.floor((elapsedSeconds % 86400) / 3600);
  const minutes = Math.floor((elapsedSeconds % 3600) / 60);
  const seconds = elapsedSeconds % 60;
  return { days, hours, minutes, seconds };
}

export function calculateMoneySaved(elapsedSeconds, dailyCost) {
  return Math.floor((elapsedSeconds / 86400) * (Number(dailyCost) || 0));
}

export function getAvoidedStats(elapsedSeconds, userData) {
  const daysFloat = elapsedSeconds / 86400;

  if (userData.habitType === 'cigarettes') {
    const n = Math.floor(daysFloat * userData.cigsPerDay);
    return {
      label: 'Не выкурено',
      value: n,
      unit: 'сиг.',
      sub: `~${(n / 20).toFixed(1)} пачки не выкурено`,
    };
  }

  if (userData.habitType === 'sticks') {
    const n = Math.floor(daysFloat * userData.sticksPerDay);
    return {
      label: 'Не выкурено',
      value: n,
      unit: 'стиков',
      sub: `~${(n / 20).toFixed(1)} пачки`,
    };
  }

  const devices = userData.vapeDays > 0 ? Math.floor(daysFloat / userData.vapeDays) : 0;
  return {
    label: 'Не куплено',
    value: devices,
    unit: pluralize(devices, 'устройство', 'устройства', 'устройств'),
    sub: 'одноразок / картриджей',
  };
}
