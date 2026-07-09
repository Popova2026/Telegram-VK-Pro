import type { Telegraf } from "telegraf";
import { prisma } from "../db";
import { getCurrentUser } from "../userContext";
import { hasAccess, upsellText } from "../access";
import { backToMenuKeyboard } from "../keyboards/mainMenu";
import type { BotContext } from "../types";
import type { TariffKey } from "../constants";

function formatDate(d: Date): string {
  return d.toLocaleDateString("ru-RU", { year: "numeric", month: "2-digit", day: "2-digit" });
}

export function registerChangeHandlers(bot: Telegraf<BotContext>) {
  bot.action("section:changes", async (ctx) => {
    await ctx.answerCbQuery();
    const user = await getCurrentUser(ctx);
    if (!user || !hasAccess(user.tariff as TariffKey, "changes")) {
      await ctx.reply(upsellText("changes"), backToMenuKeyboard());
      return;
    }

    const changes = await prisma.change.findMany({
      include: { document: true },
      orderBy: { effectiveDate: "asc" },
    });

    if (changes.length === 0) {
      await ctx.reply("Хронология пока пуста.", backToMenuKeyboard());
      return;
    }

    const now = new Date();
    const blocks = changes.map((c) => {
      let status: string;
      if (c.suspendedUntil && c.suspendedUntil > now) {
        status = `⏸ приостановлено до ${formatDate(c.suspendedUntil)}`;
      } else if (c.effectiveDate > now) {
        status = `🔜 вступит: ${formatDate(c.effectiveDate)}`;
      } else {
        status = `✅ действует с ${formatDate(c.effectiveDate)}`;
      }
      return [
        `📌 ${c.document.title} (${c.document.number}) — ${status}`,
        `Было: ${c.before}`,
        `Стало: ${c.after}`,
        `Что делать: ${c.practicalConclusion}`,
        c.sourceUrl ? `Источник: ${c.sourceUrl}` : null,
      ]
        .filter(Boolean)
        .join("\n");
    });

    await ctx.reply(
      "🕐 Хронология изменений (по дате вступления в силу):\n\n" + blocks.join("\n\n"),
      backToMenuKeyboard(),
    );
  });
}
