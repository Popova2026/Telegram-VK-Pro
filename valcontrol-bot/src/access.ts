import { SECTION_ACCESS, TARIFF_LABELS, type SectionKey, type TariffKey } from "./constants";

export function hasAccess(tariff: TariffKey, section: SectionKey): boolean {
  return (SECTION_ACCESS[section] as readonly string[]).includes(tariff);
}

export function minTariffFor(section: SectionKey): TariffKey {
  const allowed = SECTION_ACCESS[section] as readonly string[];
  if (allowed.includes("FREE")) return "FREE";
  if (allowed.includes("BASIC")) return "BASIC";
  return "PRO";
}

export function upsellText(section: SectionKey): string {
  const min = minTariffFor(section);
  return `Раздел доступен начиная с тарифа «${TARIFF_LABELS[min]}». Оформите подписку в разделе «Тариф и подписка».`;
}
