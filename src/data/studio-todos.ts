/**
 * The studio board that sits in the footer. Live entries come from the
 * admin-managed `site_todos` Firestore collection; this seed keeps the board
 * readable (and honest) when Firestore is empty, unreachable or not yet
 * configured. English is the source language of every entry.
 */

export const TODO_CATEGORIES = ["To say", "To do", "To review"] as const;

export type TodoCategory = (typeof TODO_CATEGORIES)[number];

export type TodoStatus = "open" | "done";

export interface StudioTodo {
  id: string;
  /** English source text — the only text an admin writes by hand. */
  text: string;
  category: TodoCategory;
  status: TodoStatus;
  published: boolean;
  translations: { sv?: string; zh?: string };
  /** Which model produced the translations, e.g. "gemini-2.5-flash". */
  translatedWith: string;
  createdAt: string;
  updatedAt: string;
}

export type StudioTodoSeed = Omit<
  StudioTodo,
  "id" | "createdAt" | "updatedAt" | "published" | "translatedWith"
>;

export const STUDIO_TODO_SEED: StudioTodoSeed[] = [
  {
    text: "Write the Swedish inquiry and consent wording, then have it reviewed before it goes live.",
    category: "To say",
    status: "open",
    translations: {
      sv: "Skriv den svenska förfråge- och samtyckestexten och låt den granskas innan den publiceras.",
      zh: "撰写瑞典语的咨询与同意措辞，并在上线前送审。",
    },
  },
  {
    text: "Publish the first client case study with numbers the client has approved.",
    category: "To do",
    status: "open",
    translations: {
      sv: "Publicera den första kundreferensen med siffror som kunden har godkänt.",
      zh: "发布第一个客户案例，只使用客户已确认的数字。",
    },
  },
  {
    text: "Replace the placeholder portfolio covers with real screenshots from live deployments.",
    category: "To do",
    status: "open",
    translations: {
      sv: "Byt ut platshållarbilderna i portfolion mot riktiga skärmdumpar från live-sajter.",
      zh: "用线上部署的真实截图替换作品集中的占位封面。",
    },
  },
  {
    text: "Quarterly price review against Swedish market rates — first review Q1 2027.",
    category: "To review",
    status: "open",
    translations: {
      sv: "Kvartalsvis prisgenomgång mot svenska marknadspriser — första genomgången Q1 2027.",
      zh: "每季度对照瑞典市场价格复核定价——首次复核定于 2027 年第一季度。",
    },
  },
  {
    text: "Record a second voice memo on how a project is scoped before anything is built.",
    category: "To say",
    status: "open",
    translations: {
      sv: "Spela in ett andra röstmemo om hur ett projekt avgränsas innan något byggs.",
      zh: "录制第二段语音备忘，说明项目在动工前如何界定范围。",
    },
  },
];
