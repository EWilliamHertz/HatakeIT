export type GlimmerFaction = "Solari" | "Umbri" | "Terra" | "Aether";
export type GlimmerCardType = "Entity" | "Rite" | "Relic" | "Flash";
export type GlimmerRarity =
  | "Common"
  | "Uncommon"
  | "Rare"
  | "Epic"
  | "Hyper Rare";

export interface GlimmerCard {
  id: string;
  number: string;
  name: string;
  subtitle: string;
  faction: GlimmerFaction;
  type: GlimmerCardType;
  cost: number;
  power?: number;
  toughness?: number;
  rarity: GlimmerRarity;
  keywords: string[];
  text: string;
  art: string;
}

interface FactionStyle {
  text: string;
  chip: string;
  glow: string;
}

/**
 * Faction colours mirror the printed frames: Solari gold, Umbri violet,
 * Terra emerald, Aether cyan.
 */
export const FACTION_STYLES: Record<GlimmerFaction, FactionStyle> = {
  Solari: {
    text: "text-amber-300",
    chip: "border-amber-300/40 bg-amber-400/10 text-amber-200",
    glow: "shadow-[0_0_44px_-10px_rgba(242,169,0,0.75)]",
  },
  Umbri: {
    text: "text-violet-300",
    chip: "border-violet-300/40 bg-violet-400/10 text-violet-200",
    glow: "shadow-[0_0_44px_-10px_rgba(167,139,250,0.7)]",
  },
  Terra: {
    text: "text-emerald-300",
    chip: "border-emerald-300/40 bg-emerald-400/10 text-emerald-200",
    glow: "shadow-[0_0_44px_-10px_rgba(52,211,153,0.7)]",
  },
  Aether: {
    text: "text-sky-300",
    chip: "border-sky-300/40 bg-sky-400/10 text-sky-200",
    glow: "shadow-[0_0_44px_-10px_rgba(56,189,248,0.75)]",
  },
};

/**
 * First-edition hyper rares: AWK-H01/08 – H08/08, gold treatment.
 * Names, epithets, costs, stats and rules text are taken from the printed cards.
 */
export const GLIMMERFALL_CARDS: GlimmerCard[] = [
  {
    id: "awk-h01",
    number: "AWK-H01 / 08",
    name: "Citadel Seraph",
    subtitle: "Sovereign Seraph of the Sunspire",
    faction: "Solari",
    type: "Entity",
    cost: 7,
    power: 5,
    toughness: 7,
    rarity: "Hyper Rare",
    keywords: ["Evasive", "Guard"],
    text: "When deployed, other Entities you control gain Guard until your next turn.",
    art: "/images/glimmerfall/hyper/AWK_H01_hyper_v3.webp",
  },
  {
    id: "awk-h02",
    number: "AWK-H02 / 08",
    name: "Solar Flare",
    subtitle: "Cataclysm of First Light",
    faction: "Solari",
    type: "Rite",
    cost: 6,
    rarity: "Hyper Rare",
    keywords: [],
    text: "Deal 4 damage to all opposing Entities.",
    art: "/images/glimmerfall/hyper/AWK_H02_hyper_v3.webp",
  },
  {
    id: "awk-h03",
    number: "AWK-H03 / 08",
    name: "The Nightfall King",
    subtitle: "Monarch of the Eternal Eclipse",
    faction: "Umbri",
    type: "Entity",
    cost: 7,
    power: 7,
    toughness: 7,
    rarity: "Hyper Rare",
    keywords: [],
    text: "When deployed, return target Entity from your Void to play.",
    art: "/images/glimmerfall/hyper/AWK_H03_hyper_v3.webp",
  },
  {
    id: "awk-h04",
    number: "AWK-H04 / 08",
    name: "Void Leviathan",
    subtitle: "Titan of the Abyssal Throne",
    faction: "Umbri",
    type: "Entity",
    cost: 8,
    power: 9,
    toughness: 9,
    rarity: "Hyper Rare",
    keywords: ["Overwhelm"],
    text: "When deployed, your opponent sacrifices an Entity.",
    art: "/images/glimmerfall/hyper/AWK_H04_hyper_v3.webp",
  },
  {
    id: "awk-h05",
    number: "AWK-H05 / 08",
    name: "Gaia, The World-Soul",
    subtitle: "Primordial Heart of Aethelgard",
    faction: "Terra",
    type: "Entity",
    cost: 8,
    power: 6,
    toughness: 6,
    rarity: "Hyper Rare",
    keywords: ["Overwhelm"],
    text: "Costs 1 less for each Glimmer Node you control.",
    art: "/images/glimmerfall/hyper/AWK_H05_hyper_v3.webp",
  },
  {
    id: "awk-h06",
    number: "AWK-H06 / 08",
    name: "Primeval Hydra",
    subtitle: "Apex Wyrm of Living Emerald",
    faction: "Terra",
    type: "Entity",
    cost: 7,
    power: 7,
    toughness: 7,
    rarity: "Hyper Rare",
    keywords: [],
    text: "Whenever this Entity survives damage, it gets +2/+2.",
    art: "/images/glimmerfall/hyper/AWK_H06_hyper_v3.webp",
  },
  {
    id: "awk-h07",
    number: "AWK-H07 / 08",
    name: "Singularity Engine",
    subtitle: "Astral Core of the Conclave",
    faction: "Aether",
    type: "Entity",
    cost: 7,
    power: 7,
    toughness: 7,
    rarity: "Hyper Rare",
    keywords: [],
    text: "At your End Phase, if you cast three or more Spells this turn, deal 5 damage to the enemy Nexus.",
    art: "/images/glimmerfall/hyper/AWK_H07_hyper_v3.webp",
  },
  {
    id: "awk-h08",
    number: "AWK-H08 / 08",
    name: "Reality Fracture",
    subtitle: "Shatterer of the Continuum",
    faction: "Aether",
    type: "Rite",
    cost: 6,
    rarity: "Hyper Rare",
    keywords: [],
    text: "Return all Entities to their owners' hands.",
    art: "/images/glimmerfall/hyper/AWK_H08_hyper_v3.webp",
  },
];
