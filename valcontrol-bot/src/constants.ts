export const ROLES = {
  BANK: "BANK",
  VED_COMPANY: "VED_COMPANY",
  CONSULTANT: "CONSULTANT",
  UNSURE: "UNSURE",
} as const;

export type RoleKey = (typeof ROLES)[keyof typeof ROLES];

export const ROLE_LABELS: Record<RoleKey, string> = {
  BANK: "🏦 Банк",
  VED_COMPANY: "📦 Компания-ВЭД",
  CONSULTANT: "⚖️ Консультант",
  UNSURE: "🤔 Не уверен",
};

export const TARIFFS = {
  FREE: "FREE",
  BASIC: "BASIC",
  PRO: "PRO",
} as const;

export type TariffKey = (typeof TARIFFS)[keyof typeof TARIFFS];

export const TARIFF_LABELS: Record<TariffKey, string> = {
  FREE: "Free",
  BASIC: "Базовый",
  PRO: "PRO",
};

// Раздел -> тарифы, которым он доступен (FR-9.1)
export const SECTION_ACCESS = {
  documents: ["FREE", "BASIC", "PRO"],
  changes: ["FREE", "BASIC", "PRO"],
  templates: ["BASIC", "PRO"],
  algorithms: ["PRO"],
  cases: ["PRO"],
  aiSearch: ["PRO"],
  digests: ["PRO"],
} as const;

export type SectionKey = keyof typeof SECTION_ACCESS;

// Порядок разделов главного меню по умолчанию
export const DEFAULT_SECTION_ORDER: SectionKey[] = [
  "documents",
  "changes",
  "algorithms",
  "templates",
  "cases",
  "aiSearch",
  "digests",
];

// Приоритетный порядок разделов по роли (FR-1.2)
export const ROLE_SECTION_ORDER: Record<RoleKey, SectionKey[]> = {
  BANK: ["changes", "documents", "algorithms", "templates", "cases", "aiSearch", "digests"],
  VED_COMPANY: ["algorithms", "templates", "changes", "documents", "cases", "aiSearch", "digests"],
  CONSULTANT: ["cases", "changes", "documents", "algorithms", "templates", "aiSearch", "digests"],
  UNSURE: DEFAULT_SECTION_ORDER,
};

export const SECTION_LABELS: Record<SectionKey, string> = {
  documents: "📚 НПА-база",
  changes: "🕐 Хронология изменений",
  algorithms: "🧭 Алгоритмы проверки",
  templates: "📄 Шаблоны писем",
  cases: "💼 База кейсов",
  aiSearch: "🔎 AI-поиск",
  digests: "🗞 Ежемесячные разборы",
};
