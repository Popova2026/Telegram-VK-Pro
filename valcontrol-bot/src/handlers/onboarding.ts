import type { Telegraf } from "telegraf";
import { prisma } from "../db";
import { mainMenuKeyboard, roleSelectKeyboard } from "../keyboards/mainMenu";
import { ROLE_LABELS, TARIFF_LABELS, type RoleKey, type TariffKey } from "../constants";
import type { BotContext } from "../types";

const WELCOME_TEXT = [
  "👋 Добро пожаловать в «Валютный контроль PRO»!",
  "",
  "Это рабочий инструмент для специалистов по валютному законодательству РК:",
  "НПА-база, хронология изменений, алгоритмы проверки операций, шаблоны писем,",
  "база кейсов, AI-поиск и ежемесячные разборы.",
  "",
  "Чтобы настроить порядок разделов под вашу задачу, выберите роль:",
].join("\n");

async function getOrCreateUser(telegramId: number, username: string | undefined) {
  return prisma.user.upsert({
    where: { telegramId: BigInt(telegramId) },
    update: {},
    create: { telegramId: BigInt(telegramId), username },
  });
}

export function registerOnboardingHandlers(bot: Telegraf<BotContext>) {
  bot.start(async (ctx) => {
    const user = await getOrCreateUser(ctx.from.id, ctx.from.username);
    ctx.session.userId = user.id;

    if (user.role && user.role !== "UNSURE") {
      ctx.session.role = user.role as RoleKey;
      await sendMainMenu(ctx, user.role as RoleKey, user.tariff as TariffKey);
      return;
    }

    await ctx.reply(WELCOME_TEXT, roleSelectKeyboard());
  });

  bot.action(/role:(BANK|VED_COMPANY|CONSULTANT|UNSURE)/, async (ctx) => {
    const role = ctx.match[1] as RoleKey;
    await ctx.answerCbQuery();

    let userId = ctx.session.userId;
    if (!userId) {
      const user = await getOrCreateUser(ctx.from!.id, ctx.from?.username);
      userId = user.id;
      ctx.session.userId = userId;
    }
    const user = await prisma.user.update({ where: { id: userId }, data: { role } });
    ctx.session.role = role;

    await ctx.editMessageText(
      `Роль сохранена: ${ROLE_LABELS[role]}\n\nТекущий тариф: ${TARIFF_LABELS[user.tariff as TariffKey]}\n\nГлавное меню:`,
      { reply_markup: mainMenuKeyboard(role).reply_markup },
    );
  });

  bot.action("menu:open", async (ctx) => {
    await ctx.answerCbQuery();
    const role = ctx.session.role ?? "UNSURE";
    await ctx.editMessageText("Главное меню:", { reply_markup: mainMenuKeyboard(role).reply_markup });
  });
}

export async function sendMainMenu(ctx: BotContext, role: RoleKey, tariff: TariffKey) {
  await ctx.reply(
    `С возвращением! Роль: ${ROLE_LABELS[role]}. Тариф: ${TARIFF_LABELS[tariff]}\n\nГлавное меню:`,
    mainMenuKeyboard(role),
  );
}
