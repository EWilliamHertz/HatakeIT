import type { GlimmerCardType, GlimmerFaction } from "@/data/glimmerfall-cards";

export type TutorialCardId =
  | "sunfire"
  | "solari"
  | "emberwing"
  | "souldrain"
  | "astral-beacon";

export interface TutorialCard {
  id: TutorialCardId;
  number: string;
  name: string;
  subtitle: string;
  faction: GlimmerFaction;
  type: GlimmerCardType;
  cost: number;
  power?: number;
  toughness?: number;
  guard: boolean;
  keywords: string[];
  /** Printed rules text — also used by the in-hand detail panel. */
  text: string;
  /** Coach explanation shown in the large card viewer. */
  note: string;
  /** Full 745×1040 printed card face from the AWK_322 art set. */
  art: string;
}

/**
 * The tutorial deck is the real first-edition set, not stand-ins: each entry
 * mirrors `AWK_322_manifest.json` (name, cost, stats, rules) and uses the
 * printed `framed_card_url` face from the GlimmerFall Blob store, vendored into
 * `public/images/glimmerfall/tutorial/` so the course also runs offline.
 */
export const TUTORIAL_CARDS: Record<TutorialCardId, TutorialCard> = {
  sunfire: {
    id: "sunfire",
    number: "AWK #004 / 322",
    name: "Sunfire Colossus",
    subtitle: "Titan of the First Dawn",
    faction: "Solari",
    type: "Entity",
    cost: 5,
    power: 6,
    toughness: 6,
    guard: false,
    keywords: ["Overwhelm"],
    text: "Overwhelm. Excess damage carries over to the defending Nexus.",
    note: "Sunfire Colossus costs 5 Glimmer, so it cannot be deployed early. Charging it as a Glimmer Node trades the card for 1 permanent Energy — the core GlimmerFall economy.",
    art: "/images/glimmerfall/tutorial/sunfire-colossus.webp",
  },
  solari: {
    id: "solari",
    number: "AWK #001 / 322",
    name: "Solari Vanguard",
    subtitle: "First Spear of the Sunspire",
    faction: "Solari",
    type: "Entity",
    cost: 1,
    power: 2,
    toughness: 1,
    guard: false,
    keywords: [],
    text: "No summoning sickness — it can strike the turn it enters play.",
    note: "Deployed for 1 Energy, Solari Vanguard attacks the same turn it arrives. Two strikes are enough to shatter the enemy Nexus at 4 HP.",
    art: "/images/glimmerfall/tutorial/solari-vanguard.webp",
  },
  emberwing: {
    id: "emberwing",
    number: "AWK #011 / 322",
    name: "Emberwing Courier",
    subtitle: "Herald of the Burning Road",
    faction: "Solari",
    type: "Entity",
    cost: 2,
    power: 2,
    toughness: 1,
    guard: false,
    keywords: [],
    text: "When this Entity deals damage to a Nexus, ready one Glimmer Node you control.",
    note: "At 2 Glimmer it is a real turn-2 play, so keep it in hand: every hit on a Nexus readies a Glimmer Node so that Energy can be spent twice.",
    art: "/images/glimmerfall/tutorial/emberwing-courier.webp",
  },
  souldrain: {
    id: "souldrain",
    number: "AWK #176 / 322",
    name: "Soul Drain",
    subtitle: "Toll of the Umbral Choir",
    faction: "Umbri",
    type: "Rite",
    cost: 2,
    guard: false,
    keywords: [],
    text: "Deal 3 damage to target Entity. Heal your Nexus 3.",
    note: "3 damage is exactly enough to destroy Astral Beacon (0/3), and the 3 heal repairs the hit your Nexus took. Astral Beacon makes your Rites cost 1 less, so here it costs just 1 Energy.",
    art: "/images/glimmerfall/tutorial/soul-drain.webp",
  },
  "astral-beacon": {
    id: "astral-beacon",
    number: "AWK #269 / 322",
    name: "Astral Beacon",
    subtitle: "Anchor of the Nexus Construct",
    faction: "Aether",
    type: "Entity",
    cost: 1,
    power: 0,
    toughness: 3,
    guard: true,
    keywords: ["Guard"],
    text: "Guard. Your Spells cost 1 less (minimum 1).",
    note: "Guard forces you to deal with the Beacon before the Nexus, and its static ability makes your Rites cost 1 less. Destroy it with Soul Drain, then send Solari Vanguard through the open lane.",
    art: "/images/glimmerfall/tutorial/astral-beacon.webp",
  },
};

export const TUTORIAL_DECK: TutorialCard[] = [
  TUTORIAL_CARDS.solari,
  TUTORIAL_CARDS.sunfire,
  TUTORIAL_CARDS.emberwing,
  TUTORIAL_CARDS.souldrain,
  TUTORIAL_CARDS["astral-beacon"],
];
