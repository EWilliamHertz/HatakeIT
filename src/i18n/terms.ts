import type { Locale } from "./locales";

/**
 * The four commercial rules Hatake IT works by. Shown on the store and on the
 * inquiry form, in all three languages, so the same terms are visible whichever
 * page a buyer lands on.
 */

export interface TermsCopy {
  eyebrow: string;
  heading: string;
  rules: string[];
  retainerLabel: string;
  retainerValue: string;
}

export const TERMS_COPY: Record<Locale, TermsCopy> = {
  en: {
    eyebrow: "Terms of engagement",
    heading: "Four rules, in writing, before anything is built.",
    rules: [
      "All prices exclude 25 % Swedish VAT, which is added at checkout.",
      "Fixed-scope items are paid 50 % up front, 50 % on delivery.",
      "A fixed-scope item includes two rounds of changes; more is 950 kr/h.",
      "If a project is bigger than the fixed scope, I say so in writing before any work starts, and you can walk away at that point.",
    ],
    retainerLabel: "Retainer / additional work",
    retainerValue: "€95 per hour",
  },
  sv: {
    eyebrow: "Villkor för uppdrag",
    heading: "Fyra regler, skriftligt, innan något byggs.",
    rules: [
      "Alla priser är exklusive 25 % svensk moms, som läggs på i kassan.",
      "Fastprisuppdrag betalas 50 % i förskott och 50 % vid leverans.",
      "Ett fastprisuppdrag omfattar två ändringsrundor; därefter 950 kr/h.",
      "Är projektet större än fastpriset säger jag det skriftligt innan något arbete börjar, och du kan hoppa av där.",
    ],
    retainerLabel: "Löpande / tilläggsarbete",
    retainerValue: "95 € per timme",
  },
  zh: {
    eyebrow: "合作条款",
    heading: "四条规则，动工前以书面确认。",
    rules: [
      "所有价格均不含 25 % 瑞典增值税，结算时另加。",
      "固定范围项目按 50 % 预付、50 % 交付时支付。",
      "固定范围项目包含两轮修改；之后按 950 克朗/小时计。",
      "如果项目超出固定范围，我会在动工前书面说明，你可以在此退出。",
    ],
    retainerLabel: "长期合作 / 追加工作",
    retainerValue: "每小时 95 欧元",
  },
};
