import { Telegraf, Markup } from 'telegraf';
import dotenv from 'dotenv';

dotenv.config();

const BOT_TOKEN = process.env.BOT_TOKEN;
const WEBAPP_URL = process.env.WEBAPP_URL || 'https://purelungs.vercel.app';

if (!BOT_TOKEN) {
  console.error('❌ ОШИБКА: Переменная BOT_TOKEN не найдена в файле .env!');
  console.log('Создайте файл .env и добавьте туда токен от @BotFather:');
  console.log('BOT_TOKEN=123456789:ABCdefGHIjklMNOpqrsTUVwxyz');
  console.log('WEBAPP_URL=https://ваша-ссылка-на-приложение');
  process.exit(1);
}

const bot = new Telegraf(BOT_TOKEN);

// Команда /start
bot.start(async (ctx) => {
  const userName = ctx.from.first_name || 'друг';

  // Настраиваем кнопку меню в левом нижнем углу чата
  try {
    await ctx.setChatMenuButton({
      type: 'web_app',
      text: '🌿 PureLungs',
      web_app: { url: WEBAPP_URL }
    });
  } catch (err) {
    console.error('Не удалось установить MenuButton:', err.message);
  }

  const message = 
    `Привет, ${userName}! 🌿\n\n` +
    `Добро пожаловать в **PureLungs** — твой персональный трекер свободы от никотина.\n\n` +
    `Здесь ты можешь:\n` +
    `• Отслеживать точное время без затяжек и дыма\n` +
    `• Видеть растущую сумму сэкономленных денег\n` +
    `• Наблюдать за научно обоснованным восстановлением организма\n` +
    `• Использовать SOS-дыхание 4-7-8 в моменты сильной тяги\n\n` +
    `Нажми на кнопку ниже, чтобы открыть трекер 👇`;

  return ctx.reply(message, {
    parse_mode: 'Markdown',
    ...Markup.inlineKeyboard([
      [Markup.button.webApp('🌿 Открыть PureLungs', WEBAPP_URL)]
    ])
  });
});

// Команда /sos
bot.command('sos', (ctx) => {
  return ctx.reply(
    `⚡️ **Срочная помощь при позыве покурить:**\n\n` +
    `1. Приступ тяги длится всего **2–3 минуты**, затем отступает.\n` +
    `2. Медленно выпей стакан холодной воды.\n` +
    `3. Сделай 4 цикла дыхания 4-7-8 (вдох 4 сек — задержка 7 сек — выдох 8 сек).\n` +
    `4. Смени обстановку или сделай 15 приседаний.\n\n` +
    `Ты сильнее импульса! Дыши глубже.`,
    {
      parse_mode: 'Markdown',
      ...Markup.inlineKeyboard([
        [Markup.button.webApp('🫁 Открыть SOS-дыхание в приложении', WEBAPP_URL)]
      ])
    }
  );
});

// Команда /help
bot.help((ctx) => {
  return ctx.reply(
    `ℹ️ **Команды PureLungs:**\n\n` +
    `/start — Открыть трекер и меню\n` +
    `/sos — Экстренная психологическая помощь при тяге\n` +
    `/help — Список команд`,
    { parse_mode: 'Markdown' }
  );
});

// Запуск бота
bot.launch().then(() => {
  console.log('====================================');
  console.log('🚀 Бот PureLungs успешно запущен!');
  console.log(`🔗 WebApp URL: ${WEBAPP_URL}`);
  console.log('Нажмите Ctrl+C для остановки.');
  console.log('====================================');
}).catch((err) => {
  console.error('Ошибка запуска бота:', err);
});

// Остановка при выключении процесса
process.once('SIGINT', () => bot.stop('SIGINT'));
process.once('SIGTERM', () => bot.stop('SIGTERM'));
