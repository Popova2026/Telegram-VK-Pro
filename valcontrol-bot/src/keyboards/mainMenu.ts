import { Markup } from "telegraf";
import { ROLE_SECTION_ORDER, SECTION_LABELS, type RoleKey } from "../constants";

export function roleSelectKeyboard() {
  return Markup.inlineKeyboard([
    [Markup.button.callback("🏦 Банк", "role:BANK")],
    [Markup.button.callback("📦 Компания-ВЭД", "role:VED_COMPANY")],
    [Markup.button.callback("⚖️ Консультант", "role:CONSULTANT")],
    [Markup.button.callback("🤔 Не уверен", "role:UNSURE")],
  ]);
}

export function mainMenuKeyboard(role: RoleKey) {
  const order = ROLE_SECTION_ORDER[role];
  const rows = order.map((section) => [
    Markup.button.callback(SECTION_LABELS[section], `section:${section}`),
  ]);
  rows.push([Markup.button.callback("💳 Тариф и подписка", "tariff:open")]);
  return Markup.inlineKeyboard(rows);
}

export function backToMenuKeyboard() {
  return Markup.inlineKeyboard([[Markup.button.callback("⬅️ В главное меню", "menu:open")]]);
}
