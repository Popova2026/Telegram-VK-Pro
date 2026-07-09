# Валютный контроль PRO

Продукт: прикладная база знаний и Telegram-бот для специалистов по валютному
законодательству Казахстана. Полное описание требований — в [prd.md](prd.md).

- Исходный код бота: [`valcontrol-bot/`](valcontrol-bot)
- Инструкция по запуску: [`valcontrol-bot/README.md`](valcontrol-bot/README.md)
- Страница проекта (GitHub Pages): `docs/index.html` — публикуется по адресу
  `https://popova2026.github.io/Telegram-VK-Pro/` после включения Pages в
  настройках репозитория (Settings → Pages → Source: Deploy from a branch →
  `main` / `/docs`).

## Статус

Каркас MVP: Telegram-бот на Node.js/Telegraf/Prisma, наполненный реальными
данными по валютному законодательству РК (см. `valcontrol-bot/prisma/seed.ts`).
Без реальной оплаты и без LLM-поиска — подробности в README бота.
