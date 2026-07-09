import type { Telegraf } from "telegraf";
import { Markup } from "telegraf";
import path from "node:path";
import { prisma } from "../db";
import { getCurrentUser } from "../userContext";
import { hasAccess, upsellText } from "../access";
import { backToMenuKeyboard } from "../keyboards/mainMenu";
import type { BotContext } from "../types";
import type { TariffKey } from "../constants";

const TEMPLATES_DIR = path.join(__dirname, "..", "..", "content", "templates");

function formatDate(d: Date): string {
  return d.toLocaleDateString("ru-RU", { year: "numeric", month: "2-digit", day: "2-digit" });
}

export function registerTemplateHandlers(bot: Telegraf<BotContext>) {
  bot.action("section:templates", async (ctx) => {
    await ctx.answerCbQuery();
    const user = await getCurrentUser(ctx);
    if (!user || !hasAccess(user.tariff as TariffKey, "templates")) {
      await ctx.reply(upsellText("templates"), backToMenuKeyboard());
      return;
    }
    const templates = await prisma.template.findMany({ orderBy: { updatedAt: "desc" } });
    const rows = templates.map((t) => [
      Markup.button.callback(`${t.title} (обновлён ${formatDate(t.updatedAt)})`, `tpl:${t.id}`),
    ]);
    rows.push([Markup.button.callback("⬅️ В меню", "menu:open")]);
    await ctx.reply("📄 Шаблоны писем и документов:", Markup.inlineKeyboard(rows));
  });

  bot.action(/^tpl:(\d+)$/, async (ctx) => {
    await ctx.answerCbQuery();
    const id = Number(ctx.match[1]);
    const tpl = await prisma.template.findUnique({ where: { id } });
    if (!tpl) {
      await ctx.reply("Шаблон не найден.", backToMenuKeyboard());
      return;
    }
    const sourceLine = tpl.sourceUrl ? `\n\nИсточник: ${tpl.sourceUrl}` : "";
    await ctx.reply(
      `📄 *${tpl.title}*\nКатегория: ${tpl.category}\nОбновлён: ${formatDate(tpl.updatedAt)}\n\n${tpl.description ?? ""}${sourceLine}`,
      { parse_mode: "Markdown" },
    );
    const localPath = path.join(TEMPLATES_DIR, `${tpl.fileName}.txt`);
    await ctx.replyWithDocument({ source: localPath, filename: tpl.fileName });
    await ctx.reply("⬇️ Файл выше — черновик шаблона на основе структуры реальной формы, требует финального оформления экспертом.", backToMenuKeyboard());
  });
}
