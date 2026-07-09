import type { Telegraf } from "telegraf";
import { Markup } from "telegraf";
import { prisma } from "../db";
import { getCurrentUser } from "../userContext";
import { TARIFF_LABELS, type RoleKey, type TariffKey } from "../constants";
import { backToMenuKeyboard, mainMenuKeyboard } from "../keyboards/mainMenu";
import type { BotContext } from "../types";

// FR-9.x: реальная интеграция платёжного провайдера (Kaspi Pay / Freedom Pay / epay)
// не входит в текущий каркас — выбор провайдера открытый вопрос PRD (§11, п.1).
// Ниже — demo-переключатель тарифа для проверки логики доступа к разделам.

const TARIFF_DESCRIPTIONS: Record<TariffKey, string> = {
  FREE: "Открытый канал, ознакомительный доступ.",
  BASIC: "НПА-база + Хронология изменений + Шаблоны писем.",
  PRO: "Всё из Базового + Алгоритмы проверки + AI-поиск + База кейсов + Ежемесячные разборы.",
};

export function registerTariffHandlers(bot: Telegraf<BotContext>) {
  bot.action("tariff:open", async (ctx) => {
    await ctx.answerCbQuery();
    const user = await getCurrentUser(ctx);
    if (!user) return;
    const text = [
      `💳 Текущий тариф: ${TARIFF_LABELS[user.tariff as TariffKey]}`,
      "",
      "Доступные тарифы:",
      `• Free — ${TARIFF_DESCRIPTIONS.FREE}`,
      `• Базовый — ${TARIFF_DESCRIPTIONS.BASIC}`,
      `• PRO — ${TARIFF_DESCRIPTIONS.PRO}`,
      "",
      "⚠️ Оплата через реального провайдера ещё не подключена (demo-режим).",
    ].join("\n");
    await ctx.reply(
      text,
      Markup.inlineKeyboard([
        [Markup.button.callback("Переключить на Базовый (demo)", "tariff:set:BASIC")],
        [Markup.button.callback("Переключить на PRO (demo)", "tariff:set:PRO")],
        [Markup.button.callback("⬅️ В меню", "menu:open")],
      ]),
    );
  });

  bot.action(/tariff:set:(BASIC|PRO)/, async (ctx) => {
    await ctx.answerCbQuery();
    const tariff = ctx.match[1] as TariffKey;
    const user = await getCurrentUser(ctx);
    if (!user) return;
    const updated = await prisma.user.update({
      where: { id: user.id },
      data: {
        tariff,
        subscriptionEnds: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
      },
    });
    const role = ctx.session.role ?? (updated.role as RoleKey) ?? "UNSURE";
    await ctx.reply(
      `Тариф изменён на «${TARIFF_LABELS[tariff]}» (demo, 30 дней).`,
      mainMenuKeyboard(role),
    );
  });
}
