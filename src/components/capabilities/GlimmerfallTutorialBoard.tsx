"use client";

import React, { useMemo, useState } from "react";
import {
  Coins,
  GraduationCap,
  RotateCcw,
  Skull,
  Sparkles,
  Swords,
  Zap,
} from "lucide-react";
import { cn } from "@/lib/utils";
import {
  TUTORIAL_CARDS,
  TUTORIAL_DECK,
  type TutorialCardId,
} from "@/data/tutorial-cards";
import { TutorialCardFace, TutorialCardModal } from "./TutorialCard";

interface Unit {
  id: string;
  cardId: TutorialCardId;
  power: number;
  toughness: number;
  guard: boolean;
  exhausted: boolean;
}

interface GameState {
  turn: number;
  energy: number;
  maxEnergy: number;
  hand: TutorialCardId[];
  battlefield: Unit[];
  resonanceRow: TutorialCardId[];
  enemyBattlefield: Unit[];
  enemyNexus: number;
  playerNexus: number;
  drawn: boolean;
  resonatedThisTurn: boolean;
  spellTargeting: boolean;
  won: boolean;
  log: string;
}

const INITIAL_STATE: GameState = {
  turn: 1,
  energy: 0,
  maxEnergy: 0,
  hand: ["sunfire", "solari", "emberwing"],
  battlefield: [],
  resonanceRow: [],
  resonatedThisTurn: false,
  enemyBattlefield: [],
  enemyNexus: 4,
  playerNexus: 20,
  drawn: false,
  spellTargeting: false,
  won: false,
  log: "The simulator loads your opening hand. The coach will call each step.",
};

type PreviewOrigin = "hand" | "unit" | "enemy" | "browse";

interface Preview {
  cardId: TutorialCardId;
  origin: PreviewOrigin;
  unitId?: string;
}

interface Lesson {
  step: number;
  label: string;
  text: string;
  target: "draw" | "hand" | "battlefield" | "enemy-nexus" | "end-turn" | "enemy-entity" | "done";
}

function deriveLesson(state: GameState): Lesson {
  if (state.won) {
    return {
      step: 6,
      label: "Training complete · Nexus shattered",
      text: "You broke through Guard and shattered the enemy Nexus. You now know draw, charge, deploy, strike, priority and removal — the whole GlimmerFall turn loop.",
      target: "done",
    };
  }

  if (state.turn === 1) {
    if (!state.drawn) {
      return {
        step: 1,
        label: "Lesson 1 of 6 · Drawing cards",
        text: "Every turn you may draw 1 card. Tap the Draw button to draw your first card.",
        target: "draw",
      };
    }
    if (state.energy < 1) {
      return {
        step: 2,
        label: "Lesson 2 of 6 · Every card is a Glimmer Node",
        text: "Sunfire Colossus costs 5 Glimmer — far more than you can pay this early, so it is not a playable card right now. Tap Sunfire Colossus in your hand, then tap “Charge as Node (+1)”. You may charge one node per turn; it appears face-down in your Resonance row for 1 permanent Energy. Keep Emberwing Courier: at 2 Glimmer it is a real turn-2 play.",
        target: "hand",
      };
    }
    if (state.battlefield.length === 0) {
      return {
        step: 3,
        label: "Lesson 3 of 6 · Deploying entities",
        text: "You now have 1/1 Energy. Tap Solari Vanguard (Cost 1, 2/1) in your hand to inspect it, then tap Deploy to summon it.",
        target: "hand",
      };
    }
    if (state.battlefield.some((unit) => !unit.exhausted)) {
      return {
        step: 4,
        label: "Lesson 4 of 6 · No summoning sickness",
        text: "Entities enter ready to strike immediately. Tap Solari Vanguard on your battlefield, then tap the enemy Nexus to deal 2 damage.",
        target: "enemy-nexus",
      };
    }
    return {
      step: 5,
      label: "Lesson 5 of 6 · Passing priority",
      text: "Solari Vanguard is exhausted until your next turn. Tap End Turn to let the Nexus Construct take its turn.",
      target: "end-turn",
    };
  }

  if (!state.drawn) {
    return {
      step: 6,
      label: "Lesson 6 of 6 · Breaking through Guard",
      text: "The enemy deployed Astral Beacon (0/3) with Guard, blocking direct Nexus attacks. Tap Draw to draw your turn card.",
      target: "draw",
    };
  }
  if (state.enemyBattlefield.length > 0) {
    if (!state.spellTargeting) {
      return {
        step: 6,
        label: "Lesson 6 of 6 · Casting removal",
        text: "Astral Beacon makes your Spells cost 1 less, so Soul Drain costs 1 Energy — exactly what you have. Tap Soul Drain in hand, then tap Cast.",
        target: "hand",
      };
    }
    return {
      step: 6,
      label: "Lesson 6 of 6 · Breaking through Guard",
      text: "Soul Drain is armed. Tap the enemy Astral Beacon to deal 3 damage, heal your Nexus 3 and destroy its Guard.",
      target: "enemy-entity",
    };
  }
  return {
    step: 6,
    label: "Final blow · Shatter the Nexus",
    text: "Astral Beacon is destroyed. Tap Solari Vanguard, then tap the enemy Nexus to shatter it and win.",
    target: "enemy-nexus",
  };
}

export function GlimmerfallTutorialBoard() {
  const [state, setState] = useState<GameState>(INITIAL_STATE);
  const [selectedCard, setSelectedCard] = useState<TutorialCardId | null>(null);
  const [selectedUnit, setSelectedUnit] = useState<string | null>(null);
  const [preview, setPreview] = useState<Preview | null>(null);
  const [notice, setNotice] = useState("");

  const lesson = useMemo(() => deriveLesson(state), [state]);
  // Astral Beacon reads "Your Spells cost 1 less (minimum 1)".
  const soulDrainCost = Math.max(
    1,
    TUTORIAL_CARDS.souldrain.cost -
      (state.enemyBattlefield.some((unit) => unit.guard) ? 1 : 0)
  );
  const selectedCardDef = selectedCard ? TUTORIAL_CARDS[selectedCard] : null;
  const previewCard = preview ? TUTORIAL_CARDS[preview.cardId] : null;
  const previewIndex = preview
    ? TUTORIAL_DECK.findIndex((card) => card.id === preview.cardId)
    : 0;

  const highlight = (target: Lesson["target"]) =>
    lesson.target === target
      ? "ring-2 ring-[#F2A900] shadow-[0_0_28px_rgba(242,169,0,0.35)]"
      : "";

  function note(message: string) {
    setNotice(message);
    setState((current) => ({ ...current, log: message }));
  }

  function restart() {
    setState(INITIAL_STATE);
    setSelectedCard(null);
    setSelectedUnit(null);
    setPreview(null);
    setNotice("");
  }

  function browsePreview(direction: number) {
    setPreview((current) => {
      if (!current) return current;
      const next =
        TUTORIAL_DECK[
          (previewIndex + direction + TUTORIAL_DECK.length) % TUTORIAL_DECK.length
        ];
      return { ...current, cardId: next.id };
    });
  }

  function drawCard() {
    if (state.drawn) return;
    const draw: TutorialCardId = state.turn === 1 ? "souldrain" : "emberwing";
    setState((current) => ({
      ...current,
      hand: [...current.hand, draw],
      drawn: true,
      log: `You drew ${TUTORIAL_CARDS[draw].name}.`,
    }));
    setNotice(`You drew ${TUTORIAL_CARDS[draw].name}.`);
  }

  function chargeCard(cardId: TutorialCardId) {
    if (!state.hand.includes(cardId)) return;
    if (state.resonatedThisTurn) {
      setNotice(
        "You can charge only one Glimmer Node per turn — end the turn to charge another."
      );
      setPreview(null);
      return;
    }
    if (state.maxEnergy >= 12) {
      setNotice("You already control the maximum 12 Energy.");
      return;
    }
    const def = TUTORIAL_CARDS[cardId];
    setState((current) => ({
      ...current,
      hand: current.hand.filter((id) => id !== cardId),
      resonanceRow: [...current.resonanceRow, cardId],
      energy: current.energy + 1,
      maxEnergy: current.maxEnergy + 1,
      resonatedThisTurn: true,
      log: `${def.name} becomes a face-down Glimmer Node in your Resonance row: +1 permanent Energy.`,
    }));
    setNotice(
      `${def.name} is now a Glimmer Node. One node per turn — it sits in your Resonance row.`
    );
    setSelectedCard(null);
    setPreview(null);
  }

  function deployCard(cardId: TutorialCardId) {
    if (!state.hand.includes(cardId)) return;
    const def = TUTORIAL_CARDS[cardId];
    if (def.type !== "Entity") {
      note("Rites are cast, not deployed.");
      return;
    }
    if (state.energy < def.cost) {
      note(`Not enough Energy. ${def.name} costs ${def.cost}.`);
      return;
    }
    setState((current) => ({
      ...current,
      hand: current.hand.filter((id) => id !== cardId),
      energy: current.energy - def.cost,
      battlefield: [
        ...current.battlefield,
        {
          id: `${cardId}-${current.turn}-${current.battlefield.length}`,
          cardId,
          power: def.power ?? 0,
          toughness: def.toughness ?? 1,
          guard: false,
          exhausted: false,
        },
      ],
      log: `${def.name} enters the battlefield ready to strike.`,
    }));
    setNotice(`${def.name} deployed.`);
    setSelectedCard(null);
    setPreview(null);
  }

  function beginCast(cardId: TutorialCardId) {
    const def = TUTORIAL_CARDS[cardId];
    if (def.type !== "Rite") return;
    if (state.energy < soulDrainCost) {
      note(`Not enough Energy. ${def.name} costs ${soulDrainCost}.`);
      return;
    }
    setState((current) => ({
      ...current,
      spellTargeting: true,
      log: "Choose an enemy entity for Soul Drain.",
    }));
    setNotice("Soul Drain is armed. Tap the enemy Astral Beacon.");
    setSelectedCard(null);
    setPreview(null);
  }

  function castOnBeacon() {
    if (state.enemyBattlefield.length === 0) return;
    if (!state.spellTargeting) {
      note("Select Soul Drain in your hand and cast it first.");
      return;
    }
    if (state.energy < soulDrainCost) {
      note(`Soul Drain needs ${soulDrainCost} Energy.`);
      return;
    }
    setState((current) => ({
      ...current,
      energy: current.energy - soulDrainCost,
      hand: current.hand.filter((id) => id !== "souldrain"),
      enemyBattlefield: [],
      spellTargeting: false,
      playerNexus: Math.min(20, current.playerNexus + 3),
      log: "Soul Drain deals 3 damage and heals your Nexus 3. Astral Beacon is destroyed — Guard is down.",
    }));
    setNotice("Astral Beacon destroyed. The path to the Nexus is open.");
    setPreview(null);
  }

  function strikeNexus(unitId?: string) {
    if (state.enemyBattlefield.some((unit) => unit.guard)) {
      note("Guard blocks direct Nexus attacks. Destroy Astral Beacon first.");
      return;
    }
    const targetId = unitId ?? selectedUnit;
    const attacker = state.battlefield.find(
      (unit) => unit.id === targetId && !unit.exhausted
    );
    if (!attacker) {
      note("Tap one of your ready entities on the battlefield, then tap the enemy Nexus.");
      return;
    }
    setState((current) => {
      const enemyNexus = Math.max(0, current.enemyNexus - attacker.power);
      return {
        ...current,
        enemyNexus,
        won: enemyNexus === 0,
        battlefield: current.battlefield.map((unit) =>
          unit.id === attacker.id ? { ...unit, exhausted: true } : unit
        ),
        log: `${TUTORIAL_CARDS[attacker.cardId].name} strikes the enemy Nexus for ${attacker.power}.`,
      };
    });
    setNotice(
      `${TUTORIAL_CARDS[attacker.cardId].name} hits the Nexus for ${attacker.power}.`
    );
    setSelectedUnit(null);
    setPreview(null);
  }

  function endTurn() {
    if (state.turn === 1) {
      setState((current) => ({
        ...current,
        turn: 2,
        energy: Math.max(1, current.maxEnergy),
        drawn: false,
        resonatedThisTurn: false,
        playerNexus: Math.max(0, current.playerNexus - 1),
        enemyBattlefield: [
          {
            id: "astral-beacon",
            cardId: "astral-beacon",
            power: 0,
            toughness: 3,
            guard: true,
            exhausted: false,
          },
        ],
        battlefield: current.battlefield.map((unit) => ({
          ...unit,
          exhausted: false,
        })),
        log: "The Nexus Construct deploys Astral Beacon (0/3, Guard) and hits your Nexus for 1.",
      }));
      setNotice("Turn 2: Astral Beacon is guarding the enemy Nexus.");
      setSelectedCard(null);
      setSelectedUnit(null);
      return;
    }
    note("The simulator ends after the Guard lesson — restart to play it again.");
  }

  function selectHandCard(cardId: TutorialCardId) {
    const def = TUTORIAL_CARDS[cardId];
    setSelectedCard(cardId);
    setSelectedUnit(null);
    setState((current) => ({
      ...current,
      spellTargeting: def.type === "Rite" ? current.spellTargeting : false,
    }));
    setNotice(`${def.name} selected.`);
    setPreview({ cardId, origin: "hand" });
  }

  const previewActions = (() => {
    if (!preview || !previewCard) return null;

    if (preview.origin === "hand" && state.hand.includes(preview.cardId)) {
      return (
        <>
          <button
            type="button"
            disabled={state.resonatedThisTurn}
            onClick={() => chargeCard(preview.cardId)}
            className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-xl border border-cyan-300/50 bg-cyan-400/10 px-3 font-mono text-[11px] uppercase tracking-wider text-cyan-200 hover:bg-cyan-400/20 disabled:opacity-40"
          >
            <Zap className="h-3.5 w-3.5" />
            {state.resonatedThisTurn ? "Node already charged" : "Charge as Node +1"}
          </button>
          {previewCard.type === "Entity" ? (
            <button
              type="button"
              onClick={() => deployCard(preview.cardId)}
              className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-xl border border-[#F2A900]/60 bg-[#F2A900]/15 px-3 font-mono text-[11px] uppercase tracking-wider text-[#F2C24A] hover:bg-[#F2A900]/25"
            >
              <Swords className="h-3.5 w-3.5" /> Deploy ({previewCard.cost}⚡)
            </button>
          ) : (
            <button
              type="button"
              onClick={() => beginCast(preview.cardId)}
              className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-xl border border-[#F2A900]/60 bg-[#F2A900]/15 px-3 font-mono text-[11px] uppercase tracking-wider text-[#F2C24A] hover:bg-[#F2A900]/25"
            >
              <Sparkles className="h-3.5 w-3.5" /> Cast ({previewCard.cost}⚡)
            </button>
          )}
        </>
      );
    }

    if (preview.origin === "unit" && preview.unitId) {
      const unit = state.battlefield.find((item) => item.id === preview.unitId);
      if (!unit) return null;
      return (
        <button
          type="button"
          disabled={unit.exhausted}
          onClick={() => strikeNexus(unit.id)}
          className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-xl border border-[#F2A900]/60 bg-[#F2A900]/15 px-3 font-mono text-[11px] uppercase tracking-wider text-[#F2C24A] hover:bg-[#F2A900]/25 disabled:opacity-40"
        >
          <Swords className="h-3.5 w-3.5" />
          {unit.exhausted ? "Exhausted until next turn" : "Strike enemy Nexus"}
        </button>
      );
    }

    if (preview.origin === "enemy") {
      return (
        <button
          type="button"
          disabled={!state.spellTargeting || state.energy < soulDrainCost}
          onClick={castOnBeacon}
          className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-xl border border-violet-300/50 bg-violet-500/20 px-3 font-mono text-[11px] uppercase tracking-wider text-violet-100 hover:bg-violet-500/30 disabled:opacity-40"
        >
          <Sparkles className="h-3.5 w-3.5" /> Cast Soul Drain ({soulDrainCost}⚡)
        </button>
      );
    }

    return null;
  })();

  return (
    <div className="space-y-4">
      {/* Coach banner */}
      <div className="rounded-2xl border border-[#F2A900]/50 bg-gradient-to-r from-[#F2A900]/20 via-[#00BFFF]/15 to-black/70 px-4 py-3">
        <p className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-[#F2A900]">
          <GraduationCap className="h-3.5 w-3.5" /> {lesson.label}
        </p>
        <p className="mt-1 text-xs font-semibold leading-relaxed text-white sm:text-sm">
          {lesson.text}
        </p>
        {notice ? (
          <p className="mt-1.5 font-mono text-[10px] leading-relaxed text-cyan-200/80">
            {notice}
          </p>
        ) : null}
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_280px]">
        {/* Board */}
        <div className="rounded-2xl border border-sky-400/20 bg-[#050B14]/80 p-3 sm:p-4">
          {/* Enemy zone */}
          <div className="flex items-center justify-between gap-2">
            <p className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.18em] text-rose-300">
              <Skull className="h-3 w-3" /> Nexus Construct
            </p>
            <span className="font-mono text-[10px] text-slate-400">
              Turn {state.turn}
            </span>
          </div>

          <div className="mt-2 flex items-stretch gap-2">
            <button
              type="button"
              onClick={() => strikeNexus()}
              className={cn(
                "flex min-h-[86px] flex-1 flex-col items-start justify-between rounded-xl border border-rose-400/40 bg-rose-500/10 p-3 text-left transition-all hover:border-rose-300",
                highlight("enemy-nexus")
              )}
            >
              <span className="font-mono text-[9px] uppercase tracking-wider text-rose-200/80">
                Enemy Nexus
              </span>
              <span className="font-display text-2xl font-bold text-white">
                {state.enemyNexus}
                <span className="ml-1 text-xs font-normal text-rose-200/60">HP</span>
              </span>
            </button>

            {state.enemyBattlefield.map((unit) => (
              <button
                key={unit.id}
                type="button"
                onClick={() =>
                  setPreview({
                    cardId: unit.cardId,
                    origin: "enemy",
                    unitId: unit.id,
                  })
                }
                aria-label={`Inspect ${TUTORIAL_CARDS[unit.cardId].name}`}
                className={cn(
                  "w-[104px] shrink-0 rounded-xl transition-all hover:brightness-110 sm:w-[124px]",
                  highlight("enemy-entity")
                )}
              >
                <TutorialCardFace card={TUTORIAL_CARDS[unit.cardId]} size="sm" />
              </button>
            ))}
          </div>

          <div className="my-3 flex items-center gap-2">
            <span className="h-px flex-1 bg-sky-400/15" />
            <span className="font-mono text-[9px] uppercase tracking-[0.2em] text-slate-500">
              Combat lane
            </span>
            <span className="h-px flex-1 bg-sky-400/15" />
          </div>

          {/* Player zone */}
          <div
            className={cn(
              "rounded-xl border border-sky-400/20 bg-[#071324]/80 p-2.5 transition-shadow",
              highlight("battlefield")
            )}
          >
            <div className="flex items-center justify-between">
              <p className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.18em] text-cyan-300">
                <Swords className="h-3 w-3" /> Your battlefield
              </p>
              <span className="flex items-center gap-1 font-mono text-[10px] text-[#F2C24A]">
                <Zap className="h-3 w-3" /> {state.energy}/{state.maxEnergy} Energy
              </span>
            </div>
            <div className="mt-2 flex min-h-[70px] items-stretch gap-2 overflow-x-auto pb-1">
              {state.battlefield.length === 0 ? (
                <p className="flex min-h-[70px] w-full items-center justify-center rounded-lg border border-dashed border-sky-400/20 px-2 text-center font-mono text-[10px] text-slate-500">
                  No entities deployed yet
                </p>
              ) : (
                state.battlefield.map((unit) => {
                  const selected = selectedUnit === unit.id;
                  return (
                    <button
                      key={unit.id}
                      type="button"
                      onClick={() => {
                        setSelectedUnit(unit.id);
                        setNotice(
                          unit.exhausted
                            ? `${TUTORIAL_CARDS[unit.cardId].name} is exhausted until your next turn.`
                            : `${TUTORIAL_CARDS[unit.cardId].name} selected. Tap the enemy Nexus to strike.`
                        );
                        setPreview({
                          cardId: unit.cardId,
                          origin: "unit",
                          unitId: unit.id,
                        });
                      }}
                      aria-pressed={selected}
                      aria-label={`Inspect ${TUTORIAL_CARDS[unit.cardId].name}`}
                      className={cn(
                        "w-[104px] shrink-0 rounded-xl border-2 transition-all sm:w-[120px]",
                        selected
                          ? "border-cyan-300 shadow-[0_0_22px_rgba(34,211,238,0.35)]"
                          : "border-transparent hover:border-cyan-300/40"
                      )}
                    >
                      <TutorialCardFace
                        card={TUTORIAL_CARDS[unit.cardId]}
                        size="sm"
                        spent={unit.exhausted}
                      />
                    </button>
                  );
                })
              )}
            </div>

            {/* Resonance row — charged Glimmer Nodes */}
            <div className="mt-2 rounded-lg border border-[#F2A900]/20 bg-[#050B14]/70 p-2">
              <div className="flex items-center justify-between gap-2">
                <p className="flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-[0.16em] text-[#F2C24A]">
                  <Sparkles className="h-3 w-3" /> Resonance row
                </p>
                <span className="font-mono text-[9px] text-slate-400">
                  {state.resonanceRow.length} node
                  {state.resonanceRow.length === 1 ? "" : "s"} · max 1 / turn
                </span>
              </div>
              <div className="mt-1.5 flex gap-1.5 overflow-x-auto pb-1">
                {state.resonanceRow.length === 0 ? (
                  <p className="w-full rounded-md border border-dashed border-sky-400/20 px-2 py-2 text-center font-mono text-[9px] text-slate-500">
                    Charge a card during your turn to place a face-down
                    Glimmer Node here
                  </p>
                ) : (
                  state.resonanceRow.map((nodeCardId, index) => (
                    <button
                      key={`${nodeCardId}-${index}`}
                      type="button"
                      onClick={() =>
                        setPreview({ cardId: nodeCardId, origin: "browse" })
                      }
                      aria-label={`Inspect charged Glimmer Node ${index + 1}`}
                      className="relative flex h-[58px] w-[44px] shrink-0 flex-col items-center justify-center overflow-hidden rounded-md border border-[#F2A900]/40 bg-gradient-to-b from-[#0B192C] to-[#050B14] text-[#F2C24A] transition-colors hover:border-[#F2A900]/70"
                    >
                      <span
                        aria-hidden="true"
                        className="absolute inset-0 opacity-[0.18]"
                        style={{
                          backgroundImage:
                            "repeating-linear-gradient(45deg, #F2A900 0 1px, transparent 1px 6px)",
                        }}
                      />
                      <Zap className="relative h-4 w-4" />
                      <span className="relative mt-0.5 font-mono text-[7px] uppercase tracking-[0.14em]">
                        Node
                      </span>
                    </button>
                  ))
                )}
              </div>
            </div>
          </div>

          <div className="mt-2 flex items-center justify-between rounded-xl border border-sky-400/15 bg-[#050B14]/70 px-3 py-2">
            <span className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-sky-300">
              <Coins className="h-3 w-3" /> Your Nexus
            </span>
            <span className="font-display text-sm font-bold text-white">
              {state.playerNexus} HP
            </span>
          </div>
        </div>

        {/* Hand + actions */}
        <div className="space-y-3">
          <div
            className={cn(
              "rounded-2xl border border-sky-400/20 bg-[#050B14]/80 p-3 transition-shadow",
              highlight("hand")
            )}
          >
            <div className="flex items-center justify-between gap-2">
              <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-cyan-300">
                Your hand
              </p>
              <button
                type="button"
                onClick={drawCard}
                disabled={state.drawn}
                className={cn(
                  "inline-flex min-h-[36px] items-center gap-1 rounded-lg border px-2.5 font-mono text-[10px] uppercase tracking-wider transition-all disabled:opacity-45",
                  state.drawn
                    ? "border-sky-400/20 bg-[#050B14] text-slate-400"
                    : "border-[#F2A900]/70 bg-[#F2A900]/15 text-[#F2C24A] hover:bg-[#F2A900]/25",
                  highlight("draw")
                )}
              >
                <Zap className="h-3 w-3" /> Draw 1
              </button>
            </div>

            <div className="mt-2 flex gap-2 overflow-x-auto pb-1">
              {state.hand.length === 0 ? (
                <p className="w-full rounded-lg border border-dashed border-sky-400/20 px-3 py-4 text-center font-mono text-[10px] text-slate-500">
                  Hand empty
                </p>
              ) : (
                state.hand.map((id, index) => (
                  <button
                    key={`${id}-${index}`}
                    type="button"
                    onClick={() => selectHandCard(id)}
                    aria-pressed={selectedCard === id}
                    aria-label={`Inspect ${TUTORIAL_CARDS[id].name}`}
                    className={cn(
                      "w-[92px] shrink-0 rounded-xl border-2 transition-all sm:w-[104px]",
                      selectedCard === id
                        ? "border-cyan-300 shadow-[0_0_22px_rgba(34,211,238,0.35)]"
                        : "border-transparent hover:border-cyan-300/40"
                    )}
                  >
                    <TutorialCardFace card={TUTORIAL_CARDS[id]} size="xs" />
                  </button>
                ))
              )}
            </div>

            <p className="mt-1 font-mono text-[9px] uppercase tracking-[0.14em] text-slate-500">
              Tap a card to enlarge it
            </p>

            {selectedCardDef ? (
              <div className="mt-2.5 space-y-1.5 rounded-lg border border-sky-400/15 bg-[#050B14] p-2.5">
                <p className="text-[10px] leading-relaxed text-slate-400">
                  {selectedCardDef.text}
                </p>
                <div className="flex flex-wrap gap-1.5">
                  <button
                    type="button"
                    disabled={state.resonatedThisTurn}
                    onClick={() => chargeCard(selectedCardDef.id)}
                    className="inline-flex min-h-[38px] flex-1 items-center justify-center gap-1 rounded-lg border border-cyan-300/50 bg-cyan-400/10 px-2 font-mono text-[10px] uppercase tracking-wider text-cyan-200 hover:bg-cyan-400/20 disabled:opacity-40"
                  >
                    <Zap className="h-3 w-3" />
                    {state.resonatedThisTurn ? "Node charged" : "Charge +1"}
                  </button>
                  {selectedCardDef.type === "Entity" ? (
                    <button
                      type="button"
                      onClick={() => deployCard(selectedCardDef.id)}
                      className="inline-flex min-h-[38px] flex-1 items-center justify-center gap-1 rounded-lg border border-[#F2A900]/60 bg-[#F2A900]/15 px-2 font-mono text-[10px] uppercase tracking-wider text-[#F2C24A] hover:bg-[#F2A900]/25"
                    >
                      <Swords className="h-3 w-3" /> Deploy
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => beginCast(selectedCardDef.id)}
                      className="inline-flex min-h-[38px] flex-1 items-center justify-center gap-1 rounded-lg border border-[#F2A900]/60 bg-[#F2A900]/15 px-2 font-mono text-[10px] uppercase tracking-wider text-[#F2C24A] hover:bg-[#F2A900]/25"
                    >
                      <Sparkles className="h-3 w-3" /> Cast ({selectedCardDef.cost}⚡)
                    </button>
                  )}
                </div>
              </div>
            ) : null}
          </div>

          <div
            className={cn(
              "flex items-center gap-2 rounded-2xl border border-sky-400/20 bg-[#050B14]/80 p-3 transition-shadow",
              highlight("end-turn")
            )}
          >
            <button
              type="button"
              onClick={endTurn}
              className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-xl border border-cyan-300/45 bg-gradient-to-r from-sky-500/25 to-cyan-400/20 px-3 font-mono text-[11px] font-semibold uppercase tracking-wider text-white hover:from-sky-500/40"
            >
              <Swords className="h-3.5 w-3.5" /> End turn
            </button>
            <button
              type="button"
              onClick={restart}
              aria-label="Restart tutorial"
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-sky-400/25 bg-[#050B14] text-slate-300 hover:border-[#F2A900]/60 hover:text-white"
            >
              <RotateCcw className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      <p className="text-center font-mono text-[9px] uppercase tracking-[0.16em] text-slate-500">
        Runs on this page · draw, charge, deploy, strike, priority, Guard
      </p>

      {previewCard ? (
        <TutorialCardModal
          card={previewCard}
          counter={`${String(previewIndex + 1).padStart(2, "0")} / ${String(
            TUTORIAL_DECK.length
          ).padStart(2, "0")}`}
          onClose={() => setPreview(null)}
          onPrev={() => browsePreview(-1)}
          onNext={() => browsePreview(1)}
          actions={previewActions}
          footerNote={
            preview?.origin === "hand" && state.hand.includes(preview.cardId)
              ? `In your hand · ${state.energy}/${state.maxEnergy} Energy available`
              : preview?.origin === "unit"
              ? "On your battlefield"
              : preview?.origin === "enemy"
              ? "Enemy entity · Guard must be destroyed first"
              : "Tutorial deck reference"
          }
        />
      ) : null}
    </div>
  );
}

export default GlimmerfallTutorialBoard;
