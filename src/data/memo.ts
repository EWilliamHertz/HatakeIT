/**
 * Founder voice memo — transcript and playback structure.
 *
 * The five recordings live in Firebase Storage (bucket:
 * hatakeit.firebasestorage.app) and are played by the on-site audio player.
 * Each section is one uploaded part; when a part ends the player queues the
 * next one automatically. Paragraphs below are the raw spoken text, with all
 * recording directions (tone, pauses, takes) removed.
 */

export interface MemoSection {
  id: string;
  title: string;
  /** Short cue for the player, e.g. "01 · Intro". */
  cue: string;
  /** Firebase Storage media URL for this part. */
  audioSrc: string;
  paragraphs: string[];
}

export const FOUNDER_MEMO_SECTIONS: MemoSection[] = [
  {
    id: "intro",
    title: "Intro & why I'm recording this",
    cue: "01 · Intro",
    audioSrc:
      "https://firebasestorage.googleapis.com/v0/b/hatakeit.firebasestorage.app/o/audio%2Fmemo-1-intro.m4a?alt=media&token=e63106b6-3440-4f94-ab6f-ec03f07077e7",
    paragraphs: [
      "Hello everyone, and welcome to the brand-new Hatake IT website.",
      "My name is Ernst-William Hertz—though many of you might also know me as Hatake Hugo.",
      "Recently, I founded a trading card game merchandise brand alongside my mother, Patricia, and I've built over 25 public websites for different projects, companies, and clients.",
      "You can explore all of that right here on the site.",
      "But this voice memo isn't really a sales pitch. It's about who I am, where I've been, where I stand today, and where I'm headed next.",
      "I wanted you to hear my story directly from me—in my own voice—rather than stumbling across fragments of it on your own.",
    ],
  },
  {
    id: "origins",
    title: 'Early life & where "Hatake" came from',
    cue: "02 · Early life",
    audioSrc:
      "https://firebasestorage.googleapis.com/v0/b/hatakeit.firebasestorage.app/o/audio%2Fmemo-2-early-life.m4a?alt=media&token=9a561d61-316f-466e-bfa9-33cce73aeb4c",
    paragraphs: [
      "To start at the beginning: I actually had a very easy upbringing.",
      "I started playing Magic: The Gathering when I was eight years old, which is where my lifelong passion for trading card games comes from.",
      "I also watched a lot of anime growing up—that's where I fell in love with the name Hatake, which became my alias for years. I went to school, met my first love, and lived a fairly normal life.",
      "Until things took a much darker turn.",
    ],
  },
  {
    id: "denmark",
    title: "Drugs, crime & Denmark",
    cue: "03 · Denmark",
    audioSrc:
      "https://firebasestorage.googleapis.com/v0/b/hatakeit.firebasestorage.app/o/audio%2Fmemo-3-denmark.m4a?alt=media&token=fe7d591a-3709-4a00-a95b-3bad3a568980",
    paragraphs: [
      "Like too many teenagers, I came into contact with drugs in my early teens.",
      "Before long, I wasn't just using—I was supplying others. And before I really understood what I was becoming, I was deep inside a criminal world.",
      "Things escalated fast. I ended up kidnapped—lying on a sofa trying to catch my breath while bullets flew over my head.",
      "They threatened to blow up my girlfriend's apartment at the time. Through acquaintances, I managed to get the situation smoothed out and resolved—or at least, that's what I thought.",
      "After that, I retreated to Denmark.",
      "I fell into heavy heroin and cocaine abuse, sleeping on the street—not because I had nowhere else to go, but because I was caught in a severe bipolar low that I didn't understand at the time, since I was completely undiagnosed.",
      "To put it simply: I was a mess.",
      "Eventually, people in Christiania took me in, gave me a place to sleep, and offered me work. For a while, I was making good money again and felt like I was finally getting my head back above water.",
      "I thought the past was behind me. It wasn't.",
    ],
  },
  {
    id: "accountability",
    title: "Late 2021, accountability & getting help",
    cue: "04 · 2021",
    audioSrc:
      "https://firebasestorage.googleapis.com/v0/b/hatakeit.firebasestorage.app/o/audio%2Fmemo-4-2021.m4a?alt=media&token=b8af677c-2dd6-485c-90b4-61c25ca50d98",
    paragraphs: [
      "Years later, near the end of 2021, the conflict I thought had been resolved resurfaced.",
      "It escalated between the two sides, and someone close to me got hurt.",
      "I went after the other side while heavily intoxicated on narcotics... and I tragically took another man's life.",
      "When I was caught—after evidence was found in a washing machine that never even started its cycle—I panicked and tried to fake severe psychosis to get placed in a psychiatric ward, talking about absurd schemes, poisoned ventilation, and hidden cameras everywhere.",
      "And yet... do you know what?",
      "I am genuinely grateful that I was caught and sentenced for what I did.",
      "I needed those psychological evaluations. I needed real therapy, a real diagnosis, and the right medication.",
      "Writing my own book during that period was also a huge step forward for me—it forced me to face everything honestly instead of running from it.",
    ],
  },
  {
    id: "present",
    title: "The present",
    cue: "05 · Present",
    audioSrc:
      "https://firebasestorage.googleapis.com/v0/b/hatakeit.firebasestorage.app/o/audio%2Fmemo-5-present.m4a?alt=media&token=7f64ce4f-bb6e-4d0c-8f86-3aad7993e1ff",
    paragraphs: [
      "Today, my life looks completely different.",
      "I'm actively undergoing treatment, taking courses, attending psychology sessions, and doing the ongoing mental health work that keeps me grounded.",
      "I have been completely drug-free for four years now—even after being offered drugs multiple times along the way.",
      "And the energy that used to go into self-destruction now goes into building real things: growing a business with my mother, writing code, and shipping over 25 web platforms and tools through Hatake IT.",
      "Looking ahead, my goals are simple.",
      "Stay sober. Finish my treatment and keep doing the personal work. Keep building reliable, ambitious software—and keep earning trust through action, not just words.",
      "Thank you for taking the time to listen to this.",
      "This is basically my first voice memo, so it might be a little rough around the edges—but it's real.",
      "I wanted you to know exactly who I am and what happened in my past, straight from me.",
      "Thanks for visiting Hatake IT. Take care.",
    ],
  },
];

export const MEMO_TOTAL_PARAGRAPHS = FOUNDER_MEMO_SECTIONS.reduce(
  (total, section) => total + section.paragraphs.length,
  0
);
