import type { Telegraf } from "telegraf";
import { Markup } from "telegraf";
import { prisma } from "../db";
import { getCurrentUser } from "../userContext";
import { hasAccess, upsellText } from "../access";
import { backToMenuKeyboard } from "../keyboards/mainMenu";
import type { BotContext } from "../types";
import type { TariffKey } from "../constants";

async function renderCaseList(ctx: BotContext, cases: Awaited<ReturnType<typeof prisma.caseItem.findMany>>) {
  if (cases.length === 0) {
    await ctx.reply("Ничего не найдено. Попробуйте другой запрос.", backToMenuKeyboard());
    return;
  }
  const rows = cases.map((c) => [Markup.button.callback(c.question.slice(0, 60), `case:${c.id}`)]);
  rows.push([Markup.button.callback("🔍 Поиск", "case:search"), Markup.button.callback("⬅️ В меню", "menu:open")]);
  await ctx.reply("💼 База кейсов — выберите вопрос:", Markup.inlineKeyboard(rows));
}

export function registerCaseHandlers(bot: Telegraf<BotContext>) {
  bot.action("section:cases", async (ctx) => {
    await ctx.answerCbQuery();
    const user = await getCurrentUser(ctx);
    if (!user || !hasAccess(user.tariff as TariffKey, "cases")) {
      await ctx.reply(upsellText("cases"), backToMenuKeyboard());
      return;
    }
    const cases = await prisma.caseItem.findMany({
      where: { approved: true },
      orderBy: { publishedAt: "desc" },
    });
    await renderCaseList(ctx, cases);
  });

  bot.action("case:search", async (ctx) => {
    await ctx.answerCbQuery();
    ctx.session.awaiting = "search_cases";
    await ctx.reply("Введите ключевое слово, тег или отрасль для поиска по базе кейсов:");
  });

  bot.action(/^case:(\d+)$/, async (ctx) => {
    await ctx.answerCbQuery();
    const id = Number(ctx.match[1]);
    const item = await prisma.caseItem.findUnique({ where: { id } });
    if (!item) {
      await ctx.reply("Кейс не найден.", backToMenuKeyboard());
      return;
    }
    const text = [
      `❓ ${item.question}`,
      "",
      `💬 ${item.answer}`,
      "",
      `Теги: ${item.tags}${item.industry ? ` | Отрасль: ${item.industry}` : ""}`,
      item.sourceUrl ? `Источник: ${item.sourceUrl}` : null,
    ]
      .filter(Boolean)
      .join("\n");
    await ctx.reply(text, backToMenuKeyboard());
  });

  bot.on("text", async (ctx, next) => {
    if (ctx.session.awaiting !== "search_cases") return next();
    ctx.session.awaiting = undefined;
    const q = ctx.message.text.trim();
    const cases = await prisma.caseItem.findMany({
      where: {
        approved: true,
        OR: [
          { question: { contains: q } },
          { answer: { contains: q } },
          { tags: { contains: q } },
          { industry: { contains: q } },
        ],
      },
      orderBy: { publishedAt: "desc" },
    });
    await renderCaseList(ctx, cases);
  });
}
