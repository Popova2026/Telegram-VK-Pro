import type { Telegraf } from "telegraf";
import { Markup } from "telegraf";
import { prisma } from "../db";
import { getCurrentUser } from "../userContext";
import { hasAccess, upsellText } from "../access";
import { backToMenuKeyboard } from "../keyboards/mainMenu";
import type { AlgorithmTree } from "../algorithms/types";
import type { BotContext } from "../types";
import type { TariffKey } from "../constants";

async function renderStep(ctx: BotContext, algorithmId: number, stepId: string) {
  const algo = await prisma.algorithm.findUnique({
    where: { id: algorithmId },
    include: {
      documents: { include: { document: true } },
      cases: { include: { caseItem: true } },
    },
  });
  if (!algo) {
    await ctx.reply("Алгоритм не найден.", backToMenuKeyboard());
    return;
  }
  const tree: AlgorithmTree = JSON.parse(algo.stepsJson);
  const step = tree.steps[stepId];
  if (!step) {
    await ctx.reply("Шаг алгоритма не найден.", backToMenuKeyboard());
    return;
  }

  if (!step.options || step.options.length === 0) {
    // Терминальный шаг (FR-4.3): ссылка на НПА и похожий кейс
    const docsList = algo.documents.map((d) => `• ${d.document.title} (${d.document.number})`).join("\n") || "—";
    const casesList =
      algo.cases.map((c) => `• ${c.caseItem.question}`).join("\n") || "похожих кейсов пока нет";

    const text = [
      `✅ Результат:\n${step.result}`,
      "",
      "Релевантные НПА:",
      docsList,
      "",
      "Похожие кейсы:",
      casesList,
    ].join("\n");

    await ctx.reply(text, backToMenuKeyboard());
    return;
  }

  const rows = step.options.map((opt) => [
    Markup.button.callback(opt.label, `algostep:${algorithmId}:${opt.nextStepId}`),
  ]);
  rows.push([Markup.button.callback("⬅️ В меню", "menu:open")]);
  await ctx.reply(step.text, Markup.inlineKeyboard(rows));
}

export function registerAlgorithmHandlers(bot: Telegraf<BotContext>) {
  bot.action("section:algorithms", async (ctx) => {
    await ctx.answerCbQuery();
    const user = await getCurrentUser(ctx);
    if (!user || !hasAccess(user.tariff as TariffKey, "algorithms")) {
      await ctx.reply(upsellText("algorithms"), backToMenuKeyboard());
      return;
    }
    const algorithms = await prisma.algorithm.findMany();
    const rows = algorithms.map((a) => [Markup.button.callback(a.title, `algo:${a.id}`)]);
    rows.push([Markup.button.callback("⬅️ В меню", "menu:open")]);
    await ctx.reply("🧭 Алгоритмы проверки операций — выберите сценарий:", Markup.inlineKeyboard(rows));
  });

  bot.action(/^algo:(\d+)$/, async (ctx) => {
    await ctx.answerCbQuery();
    const algorithmId = Number(ctx.match[1]);
    const algo = await prisma.algorithm.findUnique({ where: { id: algorithmId } });
    if (!algo) return;
    const tree: AlgorithmTree = JSON.parse(algo.stepsJson);
    await renderStep(ctx, algorithmId, tree.startStepId);
  });

  bot.action(/^algostep:(\d+):(.+)$/, async (ctx) => {
    await ctx.answerCbQuery();
    const algorithmId = Number(ctx.match[1]);
    const stepId = ctx.match[2];
    await renderStep(ctx, algorithmId, stepId);
  });
}
