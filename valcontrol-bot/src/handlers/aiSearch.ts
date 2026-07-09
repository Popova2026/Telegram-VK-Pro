import type { Telegraf } from "telegraf";
import { prisma } from "../db";
import { getCurrentUser } from "../userContext";
import { hasAccess, upsellText } from "../access";
import { backToMenuKeyboard } from "../keyboards/mainMenu";
import type { BotContext } from "../types";
import type { TariffKey } from "../constants";

// FR-7.x: полноценный RAG (векторизация + LLM-инференс) — вне текущего каркаса
// (требует выбора LLM-провайдера и API-ключа, см. prd.md §6, §11).
// Ниже — MVP-поиск: обычный full-text retrieval по внутренней базе с обязательной
// ссылкой на источник и явным ответом «не найдено», без обращения к LLM.

export function registerAiSearchHandlers(bot: Telegraf<BotContext>) {
  bot.action("section:aiSearch", async (ctx) => {
    await ctx.answerCbQuery();
    const user = await getCurrentUser(ctx);
    if (!user || !hasAccess(user.tariff as TariffKey, "aiSearch")) {
      await ctx.reply(upsellText("aiSearch"), backToMenuKeyboard());
      return;
    }
    ctx.session.awaiting = "ai_search";
    await ctx.reply(
      "🔎 AI-поиск (MVP-режим: поиск по внутренней базе без LLM).\nВведите вопрос или ключевые слова:",
    );
  });

  bot.on("text", async (ctx, next) => {
    if (ctx.session.awaiting !== "ai_search") return next();
    ctx.session.awaiting = undefined;
    const q = ctx.message.text.trim();
    const user = await getCurrentUser(ctx);
    if (user) {
      await prisma.searchQuery.create({ data: { userId: user.id, query: q } });
    }

    const [docs, changes, cases] = await Promise.all([
      prisma.document.findMany({
        where: { OR: [{ title: { contains: q } }, { tags: { contains: q } }, { summary: { contains: q } }] },
        take: 3,
      }),
      prisma.change.findMany({
        where: {
          OR: [{ before: { contains: q } }, { after: { contains: q } }, { practicalConclusion: { contains: q } }, { tags: { contains: q } }],
        },
        include: { document: true },
        take: 3,
      }),
      prisma.caseItem.findMany({
        where: { OR: [{ question: { contains: q } }, { answer: { contains: q } }, { tags: { contains: q } }] },
        take: 3,
      }),
    ]);

    if (docs.length === 0 && changes.length === 0 && cases.length === 0) {
      await ctx.reply(
        "Источник не найден во внутренней базе по вашему запросу. Уточните формулировку или посмотрите разделы «НПА-база» / «База кейсов» вручную.",
        backToMenuKeyboard(),
      );
      return;
    }

    const lines: string[] = [`Результаты по запросу «${q}»:`, ""];
    for (const d of docs) {
      lines.push(`📚 Источник: ${d.title} (${d.number})`);
      if (d.summary) lines.push(d.summary);
      lines.push("");
    }
    for (const c of changes) {
      lines.push(`🕐 Источник: ${c.document.title} (${c.document.number}), изменение`);
      lines.push(`Что делать: ${c.practicalConclusion}`);
      lines.push("");
    }
    for (const c of cases) {
      lines.push(`💼 Источник: кейс «${c.question}»`);
      lines.push(c.answer);
      lines.push("");
    }

    await ctx.reply(lines.join("\n"), backToMenuKeyboard());
  });
}
