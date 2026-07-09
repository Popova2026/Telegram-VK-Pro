import type { Telegraf } from "telegraf";
import { Markup } from "telegraf";
import { prisma } from "../db";
import { getCurrentUser } from "../userContext";
import { hasAccess, upsellText } from "../access";
import { backToMenuKeyboard } from "../keyboards/mainMenu";
import type { BotContext } from "../types";
import type { TariffKey } from "../constants";

const STATUS_LABELS: Record<string, string> = {
  ACTIVE: "✅ действует",
  AMENDED: "🟡 изменён",
  REPEALED: "⛔ утратил силу",
};

function formatDate(d: Date): string {
  return d.toLocaleDateString("ru-RU", { year: "numeric", month: "2-digit", day: "2-digit" });
}

async function renderDocumentList(ctx: BotContext, docs: Awaited<ReturnType<typeof prisma.document.findMany>>) {
  if (docs.length === 0) {
    await ctx.reply("Ничего не найдено. Попробуйте другой запрос.", backToMenuKeyboard());
    return;
  }
  const rows = docs.map((d) => [Markup.button.callback(`${d.title} (${d.number})`, `doc:${d.id}`)]);
  rows.push([Markup.button.callback("🔍 Поиск", "doc:search"), Markup.button.callback("⬅️ В меню", "menu:open")]);
  await ctx.reply("📚 НПА-база — выберите документ:", Markup.inlineKeyboard(rows));
}

export function registerDocumentHandlers(bot: Telegraf<BotContext>) {
  bot.action("section:documents", async (ctx) => {
    await ctx.answerCbQuery();
    const user = await getCurrentUser(ctx);
    if (!user || !hasAccess(user.tariff as TariffKey, "documents")) {
      await ctx.reply(upsellText("documents"), backToMenuKeyboard());
      return;
    }
    const docs = await prisma.document.findMany({ orderBy: { effectiveDate: "desc" } });
    await renderDocumentList(ctx, docs);
  });

  bot.action("doc:search", async (ctx) => {
    await ctx.answerCbQuery();
    ctx.session.awaiting = "search_documents";
    await ctx.reply("Введите название, номер акта или тег для поиска по НПА-базе:");
  });

  bot.action(/doc:(\d+)/, async (ctx) => {
    await ctx.answerCbQuery();
    const id = Number(ctx.match[1]);
    const doc = await prisma.document.findUnique({
      where: { id },
      include: { relatedTo: { include: { to: true } } },
    });
    if (!doc) {
      await ctx.reply("Документ не найден.", backToMenuKeyboard());
      return;
    }
    const related = doc.relatedTo.map((r) => `• ${r.to.title} (${r.to.number})`).join("\n") || "—";
    const text = [
      `📄 *${doc.title}*`,
      `Номер: ${doc.number}`,
      `Дата акта: ${formatDate(doc.actDate)}`,
      `Статус: ${STATUS_LABELS[doc.status] ?? doc.status}`,
      `Действующая редакция с: ${formatDate(doc.effectiveDate)}`,
      `Теги: ${doc.tags}`,
      "",
      doc.summary ?? "",
      "",
      "Связанные документы:",
      related,
      "",
      doc.sourceUrl ? `Источник: ${doc.sourceUrl}` : "Источник: не указан",
    ].join("\n");
    await ctx.reply(text, { parse_mode: "Markdown", ...backToMenuKeyboard() });
  });

  bot.on("text", async (ctx, next) => {
    if (ctx.session.awaiting !== "search_documents") return next();
    ctx.session.awaiting = undefined;
    const q = ctx.message.text.trim();
    const docs = await prisma.document.findMany({
      where: {
        OR: [
          { title: { contains: q } },
          { number: { contains: q } },
          { tags: { contains: q } },
        ],
      },
      orderBy: { effectiveDate: "desc" },
    });
    await renderDocumentList(ctx, docs);
  });
}
