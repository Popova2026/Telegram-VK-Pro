import type { Telegraf } from "telegraf";
import { prisma } from "../db";
import { getCurrentUser } from "../userContext";
import { hasAccess, upsellText } from "../access";
import { backToMenuKeyboard } from "../keyboards/mainMenu";
import type { BotContext } from "../types";
import type { TariffKey } from "../constants";

export function registerDigestHandlers(bot: Telegraf<BotContext>) {
  bot.action("section:digests", async (ctx) => {
    await ctx.answerCbQuery();
    const user = await getCurrentUser(ctx);
    if (!user || !hasAccess(user.tariff as TariffKey, "digests")) {
      await ctx.reply(upsellText("digests"), backToMenuKeyboard());
      return;
    }
    const digests = await prisma.digest.findMany({ orderBy: { publishedAt: "desc" } });
    if (digests.length === 0) {
      await ctx.reply("Архив разборов пока пуст.", backToMenuKeyboard());
      return;
    }
    const text = digests
      .map((d) => `🗞 *${d.title}* (${d.period})\n${d.content}`)
      .join("\n\n");
    await ctx.reply(`Ежемесячные разборы:\n\n${text}`, { parse_mode: "Markdown", ...backToMenuKeyboard() });
  });
}
