/**
 * The playable memoir — teaser data.
 *
 * Ported from the standalone hatake-memoirs build and extended with beats
 * taken from the book itself ("Memoirs from the Psych Ward", second edition).
 * Page references point at the printed page numbers, not the PDF.
 */

export interface Place {
  id: string;
  name: string;
  x: number;
  y: number;
}

export type BeatChallenge =
  | { kind: "packs" }
  | {
      kind: "math";
      prompt: string;
      options: string[];
      answer: string;
      success: string;
    };

export interface Beat {
  place: string;
  title: string;
  speaker: string;
  text: string;
  action: string;
  source: string;
  challenge?: BeatChallenge;
}

export interface ChapterData {
  title: string;
  age: number;
  beats: Beat[];
}

export interface GameState {
  chapter: number;
  step: number;
  cash: number;
  cards: number;
  goods: number;
  portions: number;
  debt: number;
  deck: boolean;
  packsBought: number;
}

export const places: Place[] = [
  { id: "apartment", name: "THE APARTMENT (HEMMA)", x: 680, y: 880 },
  { id: "school", name: "ÖSTRA SKOLAN", x: 2260, y: 1180 },
  { id: "saltsjobaden", name: "SALTSJÖBADEN", x: 2060, y: 1390 },
  { id: "legacy", name: "LEGACY GAMES", x: 570, y: 860 },
  { id: "promenade", name: "NORRA PROMENADEN", x: 1160, y: 140 },
  { id: "gloria", name: "GLORIA", x: 1040, y: 268 },
  { id: "ardenner", name: "ARDENNER", x: 360, y: 1180 },
  { id: "viktor", name: "VIKTOR", x: 480, y: 980 },
  { id: "ultranhede", name: "ULTRANHEDE", x: 980, y: 980 },
  { id: "ultranitri", name: "ULTRANITRI", x: 1240, y: 640 },
  { id: "ragnar", name: "RAGNAR VAN HEDEN", x: 1720, y: 1000 },
  { id: "charles", name: "CHARLES INGVAR", x: 1720, y: 640 },
];

export const chapters: Record<number, ChapterData> = {
  1: {
    title: "Cardboard dreams",
    age: 9,
    beats: [
      {
        place: "apartment",
        title: "Ninth birthday at home",
        speaker: "Pia, Luna, Viktor & Carl",
        text: "Around the table in our apartment, mom Pia and my sister Luna brought out a birthday cake with glowing candles. Viktor and Carl congratulated me, cheering together and handing me an envelope with 500 SEK in birthday cash.",
        action: "Blow out candles · Receive 500 SEK",
        source: "Östra Skolan · p. 18",
      },
      {
        place: "school",
        title: "47 times 8",
        speaker: "Yassir Fathullah",
        text: "Before I realised it, I was helping the other children with their homework — except Yassir. His mother was a teacher and he got help at home, so we turned the maths book into a race: who could finish the next chapter quickest. Then he stepped up, and it got hard to follow him.",
        action: "Answer before Yassir does",
        source: "Östra Skolan · pp. 12–13",
        challenge: {
          kind: "math",
          prompt: "Yassir taps the desk: 47 × 8. You have two seconds.",
          options: ["376", "386", "356"],
          answer: "376",
          success:
            "376 — fast enough to win the round. Yassir laughs and flips to the next chapter. In hindsight, I wish I had kept studying at his pace.",
        },
      },
      {
        place: "school",
        title: "The only two who spoke English",
        speaker: "Kevin Ekberg",
        text: "Kevin came from Ecuador by way of a year of kindergarten in the States, which made him a year older than the rest of us. We were the only two who could speak English — he from that American school year, me from an obsessive gaming disorder. Eventually the teachers told us to stop: it was keeping the other kids out of the conversation.",
        action: "Switch back to Swedish",
        source: "Östra Skolan · p. 13",
      },
      {
        place: "saltsjobaden",
        title: "Saltsjöbaden, Grade 3",
        speaker: "Karl-Johan Wallander",
        text: "The tension between Karl-Johan and my brother Carl-Axel had been brewing for weeks. It came to a head on the playground by Saltsjöbaden. Karl-Johan threw the first punch. I rushed in, leapt onto his back and locked my arms around his neck until a teacher pulled us apart. We both ended up in the principal's office.",
        action: "Hold on to your brother",
        source: "Östra Skolan · pp. 15–16",
      },
      {
        place: "apartment",
        title: "A browser, written at seven",
        speaker: "Hugo",
        text: "In grade two I decided to program a web browser using Visual Studio Basics Portable. Navigation buttons, a URL bar, a homepage setting, a way to clear browsing data — every small feature a victory. I was seven, and the tutorials felt like a door standing open.",
        action: "Ship the first build",
        source: "Östra Skolan · pp. 14–15",
      },
      {
        place: "school",
        title: "Cards in the schoolyard",
        speaker: "William",
        text: "At Östra Skolan, I was still called William. In the schoolyard, I heard the older kids talking about Magic. I began playing with Axel Larsson and Nick Serlstedt. There was a shop on the main square: Legacy Games.",
        action: "Trade cards",
        source: "Östra Skolan · pp. 17–18",
      },
      {
        place: "legacy",
        title: "A new name at Legacy Games",
        speaker: "Fab",
        text: "“No, you're not a William—you are a Hugo!” A two-minute walk from my apartment, this little shop would change my life. From that day on, I took the name Hugo.",
        action: "Accept the name Hugo",
        source: "Östra Skolan · p. 17",
      },
      {
        place: "legacy",
        title: "One player's bulk, my treasure",
        speaker: "Hector",
        text: "Hector had just finished a draft and had a pile of at least 45 cards he no longer needed. He handed the stack to me without a second thought. “Are you really giving this pile to me?” “Yes.” To him they were bulk. To me, a goldmine.",
        action: "Accept Hector's 45-card draft pile",
        source: "Östra Skolan · pp. 18–19",
      },
      {
        place: "legacy",
        title: "Birthday boosters with Ashab",
        speaker: "Ashab & Alessandro",
        text: "“Happy 9th birthday Hugo! Shards of Alara just arrived—35 crowns per pack, 15 cards each.” Ashab and I sat down to take turns ripping packs, competing to see who pulled the best cards. Ashab pulled a foil Tezzeret the Seeker—worth 500 SEK! Buy 12 packs in intervals until 420 SEK is spent and 80 SEK remains.",
        action: "Open booster packs with Ashab",
        source: "Legacy Games · p. 18",
        challenge: { kind: "packs" },
      },
      {
        place: "legacy",
        title: "A deck of my own",
        speaker: "Hugo",
        text: "Combining Hector's 45 bulk cards and the 180 cards from the booster packs opened with Ashab, I built my very first 60-card deck. Those cards were more than cardboard: they were friendship, kindness, and a place to belong.",
        action: "Assemble my first 60-card deck",
        source: "Östra Skolan · pp. 17–19",
      },
    ],
  },
  2: {
    title: "A different kind of magic",
    age: 14,
    beats: [
      {
        place: "promenade",
        title: "Walk Bobby along the river",
        speaker: "Hugo",
        text: "Pommac and I were walking my family's dog, a Shetland Sheepdog named Bobby, along Norra Promenaden. Across the river, I spotted Gloria jogging. That was one of the first times I truly paid attention to her.",
        action: "Remember Gloria",
        source: "Kunskapsskolan · p. 39",
      },
      {
        place: "school",
        title: "Kunskapsskolan, 2010",
        speaker: "Hugo",
        text: "Kunskapsskolan was a different kind of school: your own pace, your own plan, a tutor instead of a class register. Grade 6 started in 2010. I was good at school when school let me move fast — and already bored when it did not.",
        action: "Start grade 6",
        source: "Kunskapsskolan · p. 25",
      },
      {
        place: "gloria",
        title: "Anime and a first kiss",
        speaker: "Hugo",
        text: "We spent countless hours watching anime. Our first kiss was on her bed, with Sarah Johansson there too. I was nervous; Gloria made sure I felt comfortable and cherished.",
        action: "Stay with Gloria",
        source: "Kunskapsskolan · pp. 44–48",
      },
      {
        place: "ardenner",
        title: "The bench at Ardenner",
        speaker: "Hugo",
        text: "At fourteen, I sat on a bench at Ardenner with Qlino and Mackan. I had pretended I had smoked before. I coughed a lot; my perception of everything around me changed.",
        action: "Recall the afternoon",
        source: "Kunskapsskolan · pp. 29–30",
      },
      {
        place: "viktor",
        title: "The arithmetic of 6,000",
        speaker: "Hugo",
        text: "One hundred grams on credit, six thousand kronor. Cut into four, sold at two thousand a share, it cleared eight. The maths was simple enough for a fourteen-year-old to do in his head — that was the problem. It looked like a game with a payout.",
        action: "Do the maths again",
        source: "Kunskapsskolan · p. 34",
      },
      {
        place: "apartment",
        title: "A warm blade and a locked door",
        speaker: "Hugo",
        text: "I carried the uncut brick home in my backpack. In my room, I locked the door, warmed a blade and sat at the table with the 100-gram slab. Four clean portions, one for each partner. Whatever came after, this was the moment the hobby stopped being a hobby.",
        action: "Put the blade down",
        source: "Kunskapsskolan · p. 34",
      },
    ],
  },
  3: {
    title: "The first syndicate",
    age: 14,
    beats: [
      {
        place: "viktor",
        title: "The 100g slab",
        speaker: "Hugo",
        text: "I took my first 100-gram slab of hash on credit for 6,000 SEK from Viktor. At fourteen, the goal was to earn money together with a couple friends for Magic cards. I stashed the uncut 100g brick into my backpack to bring home to my room.",
        action: "Stash 100g slab in backpack",
        source: "Kunskapsskolan · p. 34",
      },
      {
        place: "apartment",
        title: "Cut the slab in your room",
        speaker: "Hugo",
        text: "Back home in my room, I locked the door, pulled out a warm blade, and sat at the table with the 100-gram slab. Carefully measuring each cut, I sliced the heavy brick into four clean 25-gram portions—one for each partner in the crew.",
        action: "Slice into 4 × 25g pieces",
        source: "Kunskapsskolan · p. 34",
      },
      {
        place: "ultranhede",
        title: "Give 25g piece to ULTRANHEDE",
        speaker: "Hugo",
        text: "Ultranbabe referred Itri & Hede to me and they were to become solid partners. I met up with Hede and handed him his 25-gram cut of the slab to kick off the partnership.",
        action: "Handover 25g to Ultranhede",
        source: "Kunskapsskolan · The first syndicate",
      },
      {
        place: "ultranitri",
        title: "Give 25g piece to ULTRANITRI",
        speaker: "Hugo",
        text: "Itri was the other partner connected through Ultranbabe. Sharp, focused, and ready to move his 25-gram cut into his own circle across Ystad.",
        action: "Handover 25g to Ultranitri",
        source: "Kunskapsskolan · The first syndicate",
      },
      {
        place: "ragnar",
        title: "Give 25g piece to RAGNAR VAN HEDEN",
        speaker: "Hugo",
        text: "Ragnar Vanheden was a close friend who jumped at the opportunity. I handed him the third 25-gram piece from my bag, knowing he had eager buyers ready.",
        action: "Handover 25g to Ragnar",
        source: "Kunskapsskolan · p. 34",
      },
      {
        place: "charles",
        title: "Give 25g piece to CHARLES INGVAR",
        speaker: "Hugo",
        text: "Charles Ingvar took the fourth and final 25-gram share. My backpack was empty; all 100 grams of the slab were now out in circulation. At age fourteen, our first syndicate was officially in motion.",
        action: "Handover final 25g piece to Charles",
        source: "Kunskapsskolan · p. 34",
      },
      {
        place: "ultranhede",
        title: "Collect from ULTRANHEDE",
        speaker: "Hugo",
        text: "About a week later, Hede came through without a hitch. He counted out 2,000 SEK cleanly. Ultranbabe's referral had proven completely solid and trustworthy.",
        action: "Collect 2,000 SEK from Ultranhede",
        source: "Kunskapsskolan · The first syndicate",
      },
      {
        place: "ultranitri",
        title: "Collect from ULTRANITRI",
        speaker: "Hugo",
        text: "Met up with Itri to collect his portion. He handed over his 2,000 SEK in full with zero friction—our syndicate was proving smooth, punctual, and reliable.",
        action: "Collect 2,000 SEK from Ultranitri",
        source: "Kunskapsskolan · The first syndicate",
      },
      {
        place: "ragnar",
        title: "Collect from RAGNAR VAN HEDEN",
        speaker: "Hugo",
        text: "Ragnar Vanheden met me with his share of the cash: 2,000 SEK. At fourteen, seeing thousands of crowns arrive in days was a powerful rush.",
        action: "Collect 2,000 SEK from Ragnar",
        source: "Kunskapsskolan · p. 34",
      },
      {
        place: "charles",
        title: "Collect from CHARLES INGVAR",
        speaker: "Hugo",
        text: "Charles Ingvar handed over the final 2,000 SEK. That brought the total collected across all four partners to exactly 8,000 SEK in cash.",
        action: "Collect final 2,000 SEK",
        source: "Kunskapsskolan · p. 34",
      },
      {
        place: "viktor",
        title: "Settle the debt",
        speaker: "Hugo",
        text: "With 8,000 SEK collected in about 10 days, I returned to Viktor to pay back the 6,000 SEK credit and pocketed 2,000 SEK in profit. A monthly return of 6–8k at age 14 with minimal effort felt like beating the game—though the stress and risks would soon compound.",
        action: "Repay 6,000 SEK credit · Pocket 2,000 SEK profit",
        source: "Kunskapsskolan · p. 34",
      },
      {
        place: "apartment",
        title: "Eight thousand in ten days",
        speaker: "Hugo",
        text: "Two thousand profit, ten days, no inventory left and no one angry. The ledger looked perfect. What it did not show was the part that stayed: who owed whom, who could talk, and the fact that a fourteen-year-old now had a supplier, four partners, and a reason to keep going.",
        action: "Close the ledger",
        source: "Kunskapsskolan · p. 34",
      },
    ],
  },
};

export function createInitialState(chapter: number): GameState {
  return {
    chapter,
    step: 0,
    cash: 0,
    cards: 0,
    goods: 0,
    portions: 0,
    debt: 0,
    deck: false,
    packsBought: 0,
  };
}

export function buyBoosterPacks(current: GameState, count: number): GameState {
  const currentPacks = current.packsBought || 0;
  const remaining = 12 - currentPacks;
  const actualCount = Math.min(count, remaining);
  if (actualCount <= 0) return current;

  const cost = actualCount * 35;
  const newPacks = currentPacks + actualCount;
  const newCash = Math.max(80, current.cash - cost);
  const newCards = current.cards + actualCount * 15;

  return {
    ...current,
    cash: newCash,
    cards: newCards,
    packsBought: newPacks,
  };
}

export function advanceStep(current: GameState): GameState {
  const currentChapter = chapters[current.chapter];
  if (!currentChapter || current.step >= currentChapter.beats.length) {
    return current;
  }

  const next: GameState = {
    ...current,
    step: current.step + 1,
  };

  // Chapter 1 economy effects
  if (current.chapter === 1) {
    if (current.step === 0) {
      next.cash = 500;
    } else if (current.step === 7) {
      next.cards = (next.cards || 0) + 45;
    } else if (current.step === 8) {
      next.cash = 80;
      next.cards = (next.cards || 45) + 180;
      next.packsBought = 12;
    } else if (current.step === 9) {
      next.deck = true;
    }
  }

  // Chapter 3 economy effects
  if (current.chapter === 3) {
    if (current.step === 0) {
      next.goods = 100;
      next.portions = 0;
      next.debt = 6000;
    } else if (current.step === 1) {
      next.portions = 4;
    } else if (current.step >= 2 && current.step <= 5) {
      next.goods -= 25;
      next.portions -= 1;
    } else if (current.step >= 6 && current.step <= 9) {
      next.cash += 2000;
    } else if (current.step === 10) {
      next.cash -= 6000;
      next.debt = 0;
    }
  }

  return next;
}

export function getInitialStateForJump(chapter: number, step: number): GameState {
  const base = createInitialState(chapter);
  base.step = step;

  if (chapter === 1) {
    if (step === 0) {
      base.cash = 0;
      base.cards = 0;
      base.packsBought = 0;
    } else if (step >= 1 && step <= 6) {
      base.cash = 500;
    } else if (step === 7) {
      base.cash = 500;
      base.cards = 45;
    } else if (step === 8) {
      base.cash = 500;
      base.cards = 45;
    } else if (step >= 9) {
      base.cash = 80;
      base.cards = 225;
      base.packsBought = 12;
      base.deck = true;
    }
  } else if (chapter === 2) {
    base.cash = 0;
    base.cards = 0;
  } else if (chapter === 3) {
    if (step === 0) {
      base.goods = 0;
      base.portions = 0;
      base.debt = 0;
      base.cash = 0;
    } else if (step === 1) {
      base.goods = 100;
      base.portions = 0;
      base.debt = 6000;
      base.cash = 0;
    } else if (step === 2) {
      base.goods = 100;
      base.portions = 4;
      base.debt = 6000;
      base.cash = 0;
    } else if (step === 3) {
      base.goods = 75;
      base.portions = 3;
      base.debt = 6000;
      base.cash = 0;
    } else if (step === 4) {
      base.goods = 50;
      base.portions = 2;
      base.debt = 6000;
      base.cash = 0;
    } else if (step === 5) {
      base.goods = 25;
      base.portions = 1;
      base.debt = 6000;
      base.cash = 0;
    } else if (step === 6) {
      base.goods = 0;
      base.portions = 0;
      base.debt = 6000;
      base.cash = 0;
    } else if (step === 7) {
      base.goods = 0;
      base.portions = 0;
      base.debt = 6000;
      base.cash = 2000;
    } else if (step === 8) {
      base.goods = 0;
      base.portions = 0;
      base.debt = 6000;
      base.cash = 4000;
    } else if (step === 9) {
      base.goods = 0;
      base.portions = 0;
      base.debt = 6000;
      base.cash = 6000;
    } else if (step >= 10) {
      base.goods = 0;
      base.portions = 0;
      base.debt = 0;
      base.cash = 2000;
    }
  }

  return base;
}
