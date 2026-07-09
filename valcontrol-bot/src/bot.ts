import "dotenv/config";
import { Telegraf, session } from "telegraf";
import type { BotContext, SessionData } from "./types";
import { registerOnboardingHandlers } from "./handlers/onboarding";
import { registerDocumentHandlers } from "./handlers/documents";
import { registerChangeHandlers } from "./handlers/changes";
import { registerAlgorithmHandlers } from "./handlers/algorithms";
import { registerTemplateHandlers } from "./handlers/templates";
import { registerCaseHandlers } from "./handlers/cases";
import { registerAiSearchHandlers } from "./handlers/aiSearch";
import { registerDigestHandlers } from "./handlers/digests";
import { registerTariffHandlers } from "./handlers/tariff";

const token = process.env.BOT_TOKEN;
if (!token) {
  throw new Error("BOT_TOKEN не задан. Укажите его в .env (см. .env.example).");
}

const bot = new Telegraf<BotContext>(token);

bot.use(session({ defaultSession: (): SessionData => ({}) }));

registerOnboardingHandlers(bot);
registerDocumentHandlers(bot);
registerChangeHandlers(bot);
registerAlgorithmHandlers(bot);
registerTemplateHandlers(bot);
registerCaseHandlers(bot);
registerAiSearchHandlers(bot);
registerDigestHandlers(bot);
registerTariffHandlers(bot);

// Фолбэк на любой не распознанный текст, если пользователь не в режиме поиска
bot.on("text", async (ctx) => {
  await ctx.reply("Не понял команду. Введите /start, чтобы открыть главное меню.");
});

bot.catch((err, ctx) => {
  console.error(`Ошибка при обработке апдейта ${ctx.updateType}:`, err);
});

bot.launch();
console.log("Бот «Валютный контроль PRO» запущен.");

process.once("SIGINT", () => bot.stop("SIGINT"));
process.once("SIGTERM", () => bot.stop("SIGTERM"));
