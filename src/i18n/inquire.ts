import type { Locale } from "./locales";

/**
 * Copy for /inquire. English is the source language; the Swedish and Chinese
 * strings are translations maintained by Hatake IT. The consent wording is a
 * GDPR-style plain-language notice, not legal advice — see message4.txt.
 */

export interface InquireCopy {
  eyebrowTag: string;
  eyebrowCode: string;
  headingLine1: string;
  headingOr: string;
  headingLine2: string;
  intro: string;
  translationNotice: string | null;
  modeInquiry: string;
  modeFeedback: string;
  inquiry: {
    nameLabel: string;
    namePlaceholder: string;
    emailLabel: string;
    emailPlaceholder: string;
    serviceLabel: string;
    budgetLabel: string;
    timelineLabel: string;
    detailsLabel: string;
    detailsPlaceholder: string;
    consentBefore: string;
    consentLink: string;
    consentAfter: string;
    footerNote: string;
    submit: string;
    submitting: string;
    successTitle: string;
    successBody: string;
    newSubmission: string;
    explorePortfolio: string;
    referenceLabel: string;
    errors: {
      name: string;
      email: string;
      details: string;
      consent: string;
      generic: string;
    };
  };
  rebuild: {
    title: string;
    body: string;
    urlLabel: string;
    urlPlaceholder: string;
    platformLabel: string;
    platformPlaceholder: string;
    goalLabel: string;
    goalPlaceholder: string;
  };
  feedback: {
    ratingLabel: string;
    ratingAria: string;
    projectLabel: string;
    projectPlaceholder: string;
    categoryLabel: string;
    messageLabel: string;
    messagePlaceholder: string;
    footerNote: string;
    submit: string;
    submitting: string;
    successTitle: string;
    successBody: string;
    errors: { message: string; generic: string };
  };
  budgets: Record<string, string>;
  timelines: Record<string, string>;
  categories: Record<string, string>;
  sourcing: {
    eyebrow: string;
    title: string;
    body: string;
    mailLabel: string;
  };
}

const EN: InquireCopy = {
  eyebrowTag: "Direct engineering channel",
  eyebrowCode: "FIRESTORE + NEON SYNC",
  headingLine1: "Commission a System",
  headingOr: "or",
  headingLine2: "Share Telemetry.",
  intro:
    "Every inquiry reaches Ernst-William directly and is stored in Cloud Firestore. You get a written technical scoping outline — not a sales call — within one business day.",
  translationNotice: null,
  modeInquiry: "Start a Project",
  modeFeedback: "Submit Feedback",
  inquiry: {
    nameLabel: "Name or Company *",
    namePlaceholder: "Nordic Systems AB",
    emailLabel: "Work Email *",
    emailPlaceholder: "engineering@company.com",
    serviceLabel: "Service Category *",
    budgetLabel: "Estimated Budget Range",
    timelineLabel: "Target Timeline",
    detailsLabel: "Project Architecture & Goals *",
    detailsPlaceholder:
      "Describe your target platform, AI automation workflows, integrations, or 3D spatial web goals…",
    consentBefore:
      "I agree that Hatake IT may store this enquiry to answer it. Data is held in the EU (Cloud Firestore and Neon) for at most 24 months, and I can withdraw consent at any time by emailing hello@hatake.it. Read the ",
    consentLink: "privacy policy",
    consentAfter: ".",
    footerNote:
      "Stored in EU-hosted Cloud Firestore · reply within 1 business day",
    submit: "Dispatch Project Brief",
    submitting: "Transmitting…",
    successTitle: "Project Brief Logged with Hatake IT",
    successBody:
      "Your brief is stored and an email copy has been sent to hello@hatake.it. You will receive a written scoping outline — scope, risks, price band and next step — within one business day.",
    newSubmission: "New Submission",
    explorePortfolio: "Explore Live Portfolio",
    referenceLabel: "Transmission verified // Ref",
    errors: {
      name: "Please enter a name or company (at least 2 characters).",
      email: "Please enter a valid email address.",
      details: "Please describe the project in at least 10 characters.",
      consent: "Please accept the privacy policy so I am allowed to store it.",
      generic:
        "Could not send the brief. Check the fields and try again, or email hello@hatake.it.",
    },
  },
  rebuild: {
    title: "Website rebuild brief",
    body: "Already have a site that is slow, dated or hard to edit? Pick “Website Rebuild” and these three optional questions give me enough for a written audit: what to keep, what to replace, and what it costs.",
    urlLabel: "Current site URL",
    urlPlaceholder: "https://example.se",
    platformLabel: "Platform today",
    platformPlaceholder: "WordPress, Wix, custom…",
    goalLabel: "What bothers you most",
    goalPlaceholder: "Slow mobile load, cannot edit content, looks dated…",
  },
  feedback: {
    ratingLabel: "Experience Rating *",
    ratingAria: "Rate {star} out of 5 stars",
    projectLabel: "Project / Site Reference (Optional)",
    projectPlaceholder: "e.g. www.hatake.eu or GlimmerFall TCG",
    categoryLabel: "Feedback Category *",
    messageLabel: "Feedback Message *",
    messagePlaceholder:
      "Share UX observations, performance benchmarks, or feature requests…",
    footerNote: "Synced directly to the Hatake IT feedback inbox",
    submit: "Submit Feedback",
    submitting: "Submitting…",
    successTitle: "Telemetry & Feedback Recorded",
    successBody:
      "Thank you for helping sharpen Hatake IT's deployed platforms and Nordic UX standards.",
    errors: {
      message: "Please write at least 3 characters.",
      generic:
        "Could not send the feedback. Check the message and try again, or email hello@hatake.it.",
    },
  },
  budgets: {
    "Under €2 000 — single page, logo or audit": "Under €2 000",
    "€2 000 – €5 000 — brand + landing page or storefront starter":
      "€2 000 – €5 000",
    "€5 000 – €12 000 — custom build with integrations": "€5 000 – €12 000",
    "€12 000 – €30 000 — platform, multi-agent or 3D": "€12 000 – €30 000",
    "€30 000+ — enterprise or long-term engagement": "€30 000+",
    "Not sure yet — advise me": "Not sure yet — advise me",
  },
  timelines: {
    "Within 2 weeks": "Within 2 weeks",
    "3–4 weeks": "3–4 weeks",
    "1–2 months": "1–2 months",
    "3+ months": "3+ months",
    "Ongoing / retainer": "Ongoing / retainer",
    "No fixed deadline": "No fixed deadline",
  },
  categories: {
    "AI Solutions": "AI Solutions",
    "Full-Stack Web App": "Full-Stack Web App",
    "3D Experience": "3D Experience",
    "Custom Integration": "Custom Integration",
    "Website Rebuild": "Website Rebuild",
  },
  sourcing: {
    eyebrow: "Beyond software // Network & sourcing",
    title: "Not software? I may still know the right factory.",
    body:
      "I keep a network of business associates worldwide — among them more than 35 people in mainland China, each representing a different factory. Components, tooling, samples, private-label production, freight into Sweden and the EU: if you need something found, made or shipped, say so in your brief above. You will get an honest answer about whether I can help — and who to talk to if I cannot.",
    mailLabel: "hello@hatake.it",
  },
};

const SV: InquireCopy = {
  eyebrowTag: "Direkt kanal till utvecklaren",
  eyebrowCode: "FIRESTORE + NEON-SYNK",
  headingLine1: "Beställ ett system",
  headingOr: "eller",
  headingLine2: "lämna feedback.",
  intro:
    "Varje förfrågan går direkt till Ernst-William och sparas i Cloud Firestore. Du får en skriftlig teknisk avgränsning — inte ett säljsamtal — inom en arbetsdag.",
  translationNotice:
    "Formuläret skrevs på engelska. Den svenska versionen är en översättning av Hatake IT; den engelska originaltexten gäller vid tolkningstvist.",
  modeInquiry: "Starta projekt",
  modeFeedback: "Skicka feedback",
  inquiry: {
    nameLabel: "Namn eller företag *",
    namePlaceholder: "Nordiska System AB",
    emailLabel: "Arbetsmejl *",
    emailPlaceholder: "engineering@foretag.se",
    serviceLabel: "Typ av uppdrag *",
    budgetLabel: "Uppskattad budget",
    timelineLabel: "Önskad tidsram",
    detailsLabel: "Projektets mål och teknik *",
    detailsPlaceholder:
      "Beskriv plattformen, AI-automatiseringen, integrationerna eller 3D-målen…",
    consentBefore:
      "Jag godkänner att Hatake IT sparar uppgifterna för att kunna besvara min förfrågan. Uppgifterna lagras inom EU (Cloud Firestore och Neon) i högst 24 månader, och jag kan när som helst återkalla mitt samtycke genom att mejla hello@hatake.it. Läs ",
    consentLink: "integritetspolicyn",
    consentAfter: ".",
    footerNote:
      "Lagras i EU-hostad Cloud Firestore · svar inom en arbetsdag",
    submit: "Skicka projektbrief",
    submitting: "Skickar…",
    successTitle: "Projektbriefen är registrerad hos Hatake IT",
    successBody:
      "Din brief är sparad och en kopia har skickats till hello@hatake.it. Inom en arbetsdag får du en skriftlig avgränsning — omfattning, risker, prisband och nästa steg.",
    newSubmission: "Ny förfrågan",
    explorePortfolio: "Se live-portfolion",
    referenceLabel: "Sändning verifierad // Ref",
    errors: {
      name: "Fyll i namn eller företag (minst 2 tecken).",
      email: "Ange en giltig e-postadress.",
      details: "Beskriv projektet med minst 10 tecken.",
      consent:
        "Du behöver godkänna integritetspolicyn för att jag ska få spara förfrågan.",
      generic:
        "Förfrågan kunde inte skickas. Kontrollera fälten och försök igen, eller mejla hello@hatake.it.",
    },
  },
  rebuild: {
    title: "Brief för ombyggnad av webbplats",
    body: "Har du redan en sajt som är långsam, daterad eller svår att redigera? Välj ”Ombyggnad av webbplats” och svara på de tre frivilliga frågorna — då kan jag ge en skriftlig genomgång av vad som bör behållas, bytas ut och vad det kostar.",
    urlLabel: "Nuvarande adress",
    urlPlaceholder: "https://exempel.se",
    platformLabel: "Plattform i dag",
    platformPlaceholder: "WordPress, Wix, egenbyggt…",
    goalLabel: "Vad stör dig mest",
    goalPlaceholder: "Långsam mobil, går inte att redigera, ser daterat ut…",
  },
  feedback: {
    ratingLabel: "Betyg på upplevelsen *",
    ratingAria: "Sätt {star} av 5 stjärnor",
    projectLabel: "Projekt eller sajt (frivilligt)",
    projectPlaceholder: "t.ex. www.hatake.eu eller GlimmerFall TCG",
    categoryLabel: "Typ av feedback *",
    messageLabel: "Meddelande *",
    messagePlaceholder:
      "Dela iakttagelser om UX, prestandamätningar eller önskade funktioner…",
    footerNote: "Synkas direkt till Hatake IT:s feedbackinkorg",
    submit: "Skicka feedback",
    submitting: "Skickar…",
    successTitle: "Feedback registrerad",
    successBody:
      "Tack — du hjälper till att skärpa Hatake IT:s plattformar och den nordiska UX-standarden.",
    errors: {
      message: "Skriv minst 3 tecken.",
      generic:
        "Feedbacken kunde inte skickas. Kontrollera meddelandet och försök igen, eller mejla hello@hatake.it.",
    },
  },
  budgets: {
    "Under €2 000 — single page, logo or audit": "Under 2 000 €",
    "€2 000 – €5 000 — brand + landing page or storefront starter":
      "2 000 – 5 000 €",
    "€5 000 – €12 000 — custom build with integrations": "5 000 – 12 000 €",
    "€12 000 – €30 000 — platform, multi-agent or 3D": "12 000 – 30 000 €",
    "€30 000+ — enterprise or long-term engagement":
      "30 000 € eller mer",
    "Not sure yet — advise me": "Vet inte än — föreslå något",
  },
  timelines: {
    "Within 2 weeks": "Inom 2 veckor",
    "3–4 weeks": "3–4 veckor",
    "1–2 months": "1–2 månader",
    "3+ months": "3 månader eller mer",
    "Ongoing / retainer": "Löpande / retainer",
    "No fixed deadline": "Ingen fast deadline",
  },
  categories: {
    "AI Solutions": "AI-lösningar",
    "Full-Stack Web App": "Fullstack-webbapp",
    "3D Experience": "3D-upplevelse",
    "Custom Integration": "Egen integration",
    "Website Rebuild": "Ombyggnad av webbplats",
  },
  sourcing: {
    eyebrow: "Bortom mjukvara // Nätverk & inköp",
    title: "Inte mjukvara? Jag kan ändå känna rätt fabrik.",
    body:
      "Jag har ett nätverk av affärskontakter världen över — bland dem fler än 35 personer i Kina, var och en knuten till olika fabriker. Komponenter, verktyg, prover, private label-produktion, frakt till Sverige och EU: nämn det i din brief ovan. Du får ett ärligt svar på om jag kan hjälpa till — och vem du ska prata med om jag inte kan.",
    mailLabel: "hello@hatake.it",
  },
};

const ZH: InquireCopy = {
  eyebrowTag: "直达开发者的通道",
  eyebrowCode: "FIRESTORE + NEON 同步",
  headingLine1: "委托开发系统",
  headingOr: "或",
  headingLine2: "提交反馈。",
  intro:
    "每份咨询都会直接送达 Ernst-William，并存放在 Cloud Firestore。一个工作日内你会收到一份书面的技术界定说明，而不是推销电话。",
  translationNotice:
    "本表单以英文撰写，中文版本由 Hatake IT 翻译；如有歧义，以英文原文为准。",
  modeInquiry: "发起项目",
  modeFeedback: "提交反馈",
  inquiry: {
    nameLabel: "姓名或公司 *",
    namePlaceholder: "北欧系统有限公司",
    emailLabel: "工作邮箱 *",
    emailPlaceholder: "engineering@company.com",
    serviceLabel: "服务类型 *",
    budgetLabel: "预算区间",
    timelineLabel: "期望时间",
    detailsLabel: "项目目标与技术方向 *",
    detailsPlaceholder:
      "请描述目标平台、AI 自动化流程、系统集成或 3D 空间网站目标……",
    consentBefore:
      "我同意 Hatake IT 为回复本次咨询而保存上述信息。数据存放于欧盟境内（Cloud Firestore 与 Neon），最长保留 24 个月；我可随时通过 hello@hatake.it 撤回同意。请阅读",
    consentLink: "隐私政策",
    consentAfter: "。",
    footerNote: "存放于欧盟境内 Cloud Firestore · 一个工作日内回复",
    submit: "发送项目简介",
    submitting: "发送中…",
    successTitle: "项目简介已登记",
    successBody:
      "你的简介已保存，副本已发送至 hello@hatake.it。一个工作日内你会收到书面界定：范围、风险、价格区间与下一步。",
    newSubmission: "重新填写",
    explorePortfolio: "查看线上作品集",
    referenceLabel: "发送已确认 // 编号",
    errors: {
      name: "请填写姓名或公司名称（至少 2 个字符）。",
      email: "请输入有效的电子邮箱地址。",
      details: "请至少用 10 个字符描述项目。",
      consent: "需要同意隐私政策，我才能保存这份咨询。",
      generic:
        "未能发送项目简介。请检查各字段后重试，或发邮件至 hello@hatake.it。",
    },
  },
  rebuild: {
    title: "网站重建说明",
    body: "已有加载缓慢、设计过时或难以编辑的网站？选择“网站重建”，并回答以下三个可选项，我就能给出书面评估：保留什么、替换什么、需要多少预算。",
    urlLabel: "现有网址",
    urlPlaceholder: "https://example.se",
    platformLabel: "目前使用的平台",
    platformPlaceholder: "WordPress、Wix、自建系统…",
    goalLabel: "最困扰你的地方",
    goalPlaceholder: "手机端很慢、无法编辑内容、界面过时…",
  },
  feedback: {
    ratingLabel: "体验评分 *",
    ratingAria: "给予 {star} 分（满分 5 分）",
    projectLabel: "项目或网站（可选）",
    projectPlaceholder: "例如 www.hatake.eu 或 GlimmerFall TCG",
    categoryLabel: "反馈类型 *",
    messageLabel: "反馈内容 *",
    messagePlaceholder: "欢迎分享 UX 观察、性能数据或功能建议……",
    footerNote: "直接同步至 Hatake IT 反馈收件箱",
    submit: "提交反馈",
    submitting: "提交中…",
    successTitle: "反馈已记录",
    successBody:
      "感谢你帮助 Hatake IT 打磨线上平台与北欧 UX 标准。",
    errors: {
      message: "请至少填写 3 个字符。",
      generic:
        "反馈未能发送。请检查内容后重试，或发邮件至 hello@hatake.it。",
    },
  },
  budgets: {
    "Under €2 000 — single page, logo or audit": "2 000 欧元以下",
    "€2 000 – €5 000 — brand + landing page or storefront starter":
      "2 000 – 5 000 欧元",
    "€5 000 – €12 000 — custom build with integrations":
      "5 000 – 12 000 欧元",
    "€12 000 – €30 000 — platform, multi-agent or 3D":
      "12 000 – 30 000 欧元",
    "€30 000+ — enterprise or long-term engagement": "30 000 欧元以上",
    "Not sure yet — advise me": "尚不确定 — 请给我建议",
  },
  timelines: {
    "Within 2 weeks": "两周内",
    "3–4 weeks": "3–4 周",
    "1–2 months": "1–2 个月",
    "3+ months": "3 个月以上",
    "Ongoing / retainer": "长期 / 顾问式",
    "No fixed deadline": "没有固定期限",
  },
  categories: {
    "AI Solutions": "AI 方案",
    "Full-Stack Web App": "全栈 Web 应用",
    "3D Experience": "3D 体验",
    "Custom Integration": "定制集成",
    "Website Rebuild": "网站重建",
  },
  sourcing: {
    eyebrow: "软件之外 // 网络与采购",
    title: "不是软件？我可能认识对的工厂。",
    body:
      "我维护着一个覆盖全球的商业人脉网络，其中在中国大陆有 35 位以上，各自对接不同工厂。零部件、模具、样品、贴牌生产、运往瑞典与欧盟的物流：都可以在上面的简介中说明。我会诚实告诉你能否帮上忙，以及如果帮不上该找谁。",
    mailLabel: "hello@hatake.it",
  },
};

export const INQUIRE_COPY: Record<Locale, InquireCopy> = {
  en: EN,
  sv: SV,
  zh: ZH,
};
