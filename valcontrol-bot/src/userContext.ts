import { prisma } from "./db";
import type { BotContext } from "./types";

export async function getCurrentUser(ctx: BotContext) {
  if (!ctx.session.userId) {
    if (!ctx.from) return null;
    const user = await prisma.user.upsert({
      where: { telegramId: BigInt(ctx.from.id) },
      update: {},
      create: { telegramId: BigInt(ctx.from.id), username: ctx.from.username },
    });
    ctx.session.userId = user.id;
    return user;
  }
  return prisma.user.findUnique({ where: { id: ctx.session.userId } });
}
