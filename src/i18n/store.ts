import type { Locale } from "./locales";
import type { StockStatus, StoreCategory } from "@/data/store";

export interface ProductCopy {
  name: string;
  deliveryTime: string;
  summary: string;
  features: string[];
}

export interface StoreCopy {
  eyebrowTag: string;
  eyebrowCode: string;
  adminLink: string;
  title: string;
  leadBefore: string;
  leadAfter: string;
  vatExcl: string;
  vatIncl: string;
  cart: string;
  terms: { label: string; value: string }[];
  categories: Record<"All" | StoreCategory, string>;
  stock: Record<StockStatus, string>;
  searchPlaceholder: string;
  sortLabel: string;
  sortFeatured: string;
  sortPriceAsc: string;
  sortPriceDesc: string;
  loading: string;
  empty: string;
  specs: string;
  addToCart: string;
  unavailable: string;
  perMonth: string;
  priceNoteExcl: string;
  priceNoteIncl: string;
  deliverables: string;
  addToCartPrice: (price: string) => string;
  cartTitle: string;
  cartSubtitle: string;
  closeCart: string;
  closeProduct: string;
  orderLogged: string;
  thankYouTitle: string;
  thankYouBody: string;
  emptyCartTitle: string;
  emptyCartBody: string;
  subtotal: string;
  vat: string;
  total: string;
  formHeading: string;
  namePlaceholder: string;
  emailPlaceholder: string;
  companyPlaceholder: string;
  notesPlaceholder: string;
  submitting: string;
  priceShortExcl: string;
  orderError: string;
  orderFailed: string;
  confirmOrder: (price: string) => string;
  removeItem: (name: string) => string;
  openPhoto: (index: number, name: string) => string;
  products: Record<string, ProductCopy>;
}

export const STORE_COPY: Record<Locale, StoreCopy> = {
  en: {
    eyebrowTag: "Hatake IT Nordic Store",
    eyebrowCode: "PRICING IN SEK (KR)",
    adminLink: "Admin Product & SEK Manager",
    title: "Nordic Hardware, Peripherals & Custom Web Builds.",
    leadBefore:
      "Physical tech hardware, precision peripherals, custom websites, e-commerce storefronts, and brand logos — priced in",
    leadAfter: "with fast Swedish & EU delivery.",
    vatExcl: "Exkl. moms",
    vatIncl: "Inkl. 25% moms",
    cart: "Cart",
    terms: [
      { label: "Delivery", value: "1–3 days from Swedish stock" },
      { label: "VAT", value: "25% — toggle excl./incl. above" },
      { label: "Returns", value: "14-day right of withdrawal on stocked goods" },
      { label: "Support", value: "hello@hatake.it · reply within 1 business day" },
    ],
    categories: {
      All: "All",
      "Hardware & Peripherals": "Hardware & Peripherals",
      "Websites & E-Commerce": "Websites & E-Commerce",
      "Logos & Branding": "Logos & Branding",
      "AI & Engineering": "AI & Engineering",
    },
    stock: {
      "In Stock": "In Stock",
      Limited: "Limited",
      "Made to Order": "Made to Order",
      "Out of Stock": "Out of Stock",
    },
    searchPlaceholder: "Search products or SKU...",
    sortLabel: "Sort store products",
    sortFeatured: "Sort: Featured",
    sortPriceAsc: "Price (SEK): Low → High",
    sortPriceDesc: "Price (SEK): High → Low",
    loading: "Loading catalogue…",
    empty: "No products available right now.",
    specs: "Specs",
    addToCart: "Add to Cart",
    unavailable: "Unavailable",
    perMonth: "/ month",
    priceNoteExcl: "SEK exkl. moms",
    priceNoteIncl: "SEK inkl. 25% moms",
    deliverables: "Included Engineering Deliverables",
    addToCartPrice: (price) => `Add to Cart — ${price}`,
    cartTitle: "Hatake IT Order Cart",
    cartSubtitle: "Currency: SEK (kr) • 25% VAT calculated",
    closeCart: "Close cart",
    closeProduct: "Close product modal",
    orderLogged: "Order Logged //",
    thankYouTitle: "Thank You for Your Order",
    thankYouBody:
      "Your order has been received and an invoice with provisioning instructions will be sent to your email shortly.",
    emptyCartTitle: "Your Cart is Empty",
    emptyCartBody:
      "Add a peripheral, a fixed-scope web build or a brand package to begin.",
    subtotal: "Subtotal (exkl. moms)",
    vat: "VAT (25% SEK)",
    total: "Total to pay (SEK)",
    formHeading: "Order & Invoice Dispatch Details",
    namePlaceholder: "Full Name *",
    emailPlaceholder: "Work / Invoice Email *",
    companyPlaceholder: "Company & Org.nr (Optional)",
    notesPlaceholder: "Deployment notes or custom domain...",
    submitting: "Submitting Order...",
    priceShortExcl: "excl. VAT",
    orderError: "Unable to complete order.",
    orderFailed: "Order transmission failed.",
    confirmOrder: (price) => `Confirm Order (${price})`,
    removeItem: (name) => `Remove ${name}`,
    openPhoto: (index, name) => `Open photo ${index} of ${name}`,
    products: {
      "hatake-magnetic-cantilever-keyboard": {
        name: "Hatake Cantilever Keyboard Case",
        deliveryTime: "2–4 Business Days (Sweden / EU)",
        summary:
          "A tablet keyboard case that turns your slate into a laptop: stepless 0–130° aviation-aluminum cantilever hinge, detachable magnetic folio, backlit scissor keys and a precision trackpad.",
        features: [
          "Stepless 0–130° cantilever hinge — laptop, tent or flat drawing mode",
          "Detachable magnetic folio with camera cut-out and full back protection",
          "Backlit scissor-switch keys with a precision glass trackpad",
          "USB-C charging, LED battery readout and auto sleep/wake",
        ],
      },
      "hatake-precision-stylus": {
        name: "Hatake Precision Stylus — USB-C, Tilt & Palm Rejection",
        deliveryTime: "2–4 Business Days (Sweden / EU)",
        summary:
          "A matte-white active stylus for note-taking and drawing: 3-dot LED battery display, USB-C fast charge, magnetic side attachment and a quiet, Apple-compatible replaceable nib.",
        features: [
          "Anti-touch palm rejection — rest your hand naturally on the screen",
          "Tilt-pressure sensitive line weight, from 15° shading to 90° hairlines",
          "USB-C fast charge with 3-dot LED battery indicator",
          "Magnetic side-snap storage plus a spare quiet Apple-compatible nib",
        ],
      },
      "hatake-silent-bluetooth-mouse": {
        name: "Hatake Silent Bluetooth Mouse — USB-C Rechargeable",
        deliveryTime: "2–4 Business Days (Sweden / EU)",
        summary:
          "A low-profile wireless mouse with whisper-quiet clicks, Bluetooth and 2.4 GHz pairing, and a USB-C rechargeable battery — slim enough to live in a laptop sleeve.",
        features: [
          "Silent micro-switches for library-quiet clicking",
          "Bluetooth 5.x and 2.4 GHz wireless pairing",
          "USB-C rechargeable with long battery life",
          "Slim, ambidextrous shell with a smooth matte finish",
        ],
      },
      "customized-website-development": {
        name: "Landing Page Sprint — Fixed Scope",
        deliveryTime: "3–7 Business Days",
        summary:
          "A fixed-scope landing page: one page, up to five sections, your copy and imagery, mobile-first, deployed with SSL. No custom application logic or integrations — for those, see a custom engagement.",
        features: [
          "One page, up to five sections (375px+ to desktop)",
          "Next.js build with SEO basics & Open Graph tags",
          "Contact form & custom domain connection",
          "Deployed live on Firebase or Vercel with SSL",
        ],
      },
      "ecommerce-website-development": {
        name: "Storefront Starter — Fixed Scope",
        deliveryTime: "5–10 Business Days",
        summary:
          "A fixed-scope storefront starter built on the same stack as our own retail: catalogue, cart, VAT calculation and a product manager, with your branding. Suited to a first shop; a custom store with your own pricing, logistics and integrations starts at €8 000.",
        features: [
          "Catalogue, cart and order capture out of the box",
          "Product & price CMS you control",
          "25% Swedish VAT handled both ways",
          "Firebase / Vercel hosting + custom domain SSL",
        ],
      },
      "custom-logo-design": {
        name: "Custom Brand & Logo Design",
        deliveryTime: "1–2 Business Days",
        summary:
          "Clean, high-resolution custom logo design tailored to your business, hardware brand, or storefront — delivered ready for web, print, and social media.",
        features: [
          "High-resolution PNG (transparent) + SVG vector files",
          "Light & dark background variations",
          "Favicon & social media profile crop included",
          "Fast 24–48h delivery",
        ],
      },
    },
  },

  sv: {
    eyebrowTag: "Hatake IT Nordisk butik",
    eyebrowCode: "PRISER I SEK (KR)",
    adminLink: "Admin: produkter & SEK",
    title: "Nordisk hårdvara, tillbehör och skräddarsydda webbplattformar.",
    leadBefore:
      "Fysisk teknikhårdvara, precisionsperiferi, skräddarsydda webbplatser, e-handelsbutiker och varumärkeslogotyper — prissatt i",
    leadAfter: "med snabb leverans i Sverige och EU.",
    vatExcl: "Exkl. moms",
    vatIncl: "Inkl. 25% moms",
    cart: "Varukorg",
    terms: [
      { label: "Leverans", value: "1–3 dagar från svenskt lager" },
      { label: "Moms", value: "25% — växla exkl./inkl. ovan" },
      { label: "Retur", value: "14 dagars ångerrätt på lagerförda varor" },
      { label: "Support", value: "hello@hatake.it · svar inom 1 arbetsdag" },
    ],
    categories: {
      All: "Alla",
      "Hardware & Peripherals": "Hårdvara & tillbehör",
      "Websites & E-Commerce": "Webbplatser & e-handel",
      "Logos & Branding": "Logotyper & varumärke",
      "AI & Engineering": "AI & utveckling",
    },
    stock: {
      "In Stock": "I lager",
      Limited: "Begränsat lager",
      "Made to Order": "Beställningsvara",
      "Out of Stock": "Slutsåld",
    },
    searchPlaceholder: "Sök produkt eller SKU...",
    sortLabel: "Sortera butikens produkter",
    sortFeatured: "Sortera: Utvalda",
    sortPriceAsc: "Pris (SEK): Lågt → Högt",
    sortPriceDesc: "Pris (SEK): Högt → Lågt",
    loading: "Laddar katalogen…",
    empty: "Inga produkter tillgängliga just nu.",
    specs: "Detaljer",
    addToCart: "Lägg i varukorg",
    unavailable: "Ej tillgänglig",
    perMonth: "/ mån",
    priceNoteExcl: "SEK exkl. moms",
    priceNoteIncl: "SEK inkl. 25% moms",
    deliverables: "Det som ingår",
    addToCartPrice: (price) => `Lägg i varukorg — ${price}`,
    cartTitle: "Hatake IT — varukorg",
    cartSubtitle: "Valuta: SEK (kr) • 25% moms beräknas",
    closeCart: "Stäng varukorgen",
    closeProduct: "Stäng produktvyn",
    orderLogged: "Order registrerad //",
    thankYouTitle: "Tack för din beställning",
    thankYouBody:
      "Din order är mottagen. En faktura med instruktioner för leverans skickas till din e-post inom kort.",
    emptyCartTitle: "Varukorgen är tom",
    emptyCartBody:
      "Lägg till ett tillbehör, en webbplats med fast scope eller ett varumärkespaket för att börja.",
    subtotal: "Delsumma (exkl. moms)",
    vat: "Moms (25% SEK)",
    total: "Totalt att betala (SEK)",
    formHeading: "Uppgifter för order och faktura",
    namePlaceholder: "Fullständigt namn *",
    emailPlaceholder: "Arbets- / fakturaadress *",
    companyPlaceholder: "Företag & org.nr (valfritt)",
    notesPlaceholder: "Noteringar om leverans eller egen domän...",
    submitting: "Skickar order...",
    priceShortExcl: "exkl. moms",
    orderError: "Det gick inte att slutföra ordern.",
    orderFailed: "Ordern kunde inte skickas.",
    confirmOrder: (price) => `Bekräfta order (${price})`,
    removeItem: (name) => `Ta bort ${name}`,
    openPhoto: (index, name) => `Öppna bild ${index} av ${name}`,
    products: {
      "hatake-magnetic-cantilever-keyboard": {
        name: "Hatake Cantilever — tangentbordsfodral",
        deliveryTime: "2–4 arbetsdagar (Sverige / EU)",
        summary:
          "Ett tangentbordsfodral som förvandlar surfplattan till en laptop: steglös 0–130° cantilever-gångjärn i flygaluminium, avtagbart magnetiskt fodral, bakgrundsbelysta saxknappar och en precis styrplatta.",
        features: [
          "Steglöst 0–130° gångjärn — laptop-, tält- eller plant ritläge",
          "Avtagbart magnetfodral med kameraurtag och full baksideskydd",
          "Bakgrundsbelysta saxknappar med precis glasstyrplatta",
          "USB-C-laddning, LED-indikator för batteri och automatisk vila/väck",
        ],
      },
      "hatake-precision-stylus": {
        name: "Hatake Precision Stylus — USB-C, lutning & handflatsavvisning",
        deliveryTime: "2–4 arbetsdagar (Sverige / EU)",
        summary:
          "En matt vit aktiv penna för anteckningar och teckning: 3-punkts LED-batteridisplay, snabbladdning via USB-C, magnetisk sidofästning och en tyst utbytbar spets kompatibel med Apple.",
        features: [
          "Handflatsavvisning — vila handen naturligt på skärmen",
          "Lutningskänslig linjevikt, från 15° skuggning till 90° hårlinjer",
          "Snabbladdning via USB-C med 3-punkts LED-indikator",
          "Magnetisk sidofästning plus en extra tyst spets kompatibel med Apple",
        ],
      },
      "hatake-silent-bluetooth-mouse": {
        name: "Hatake Silent Bluetooth-mus — USB-C, laddningsbar",
        deliveryTime: "2–4 arbetsdagar (Sverige / EU)",
        summary:
          "En låg trådlös mus med knappt hörbara klick, Bluetooth och 2,4 GHz-parning samt laddningsbart USB-C-batteri — tillräckligt slimmad för att bo i laptopfodralet.",
        features: [
          "Tysta mikrobrytare för klick i biblioteksvolym",
          "Bluetooth 5.x och trådlös parning på 2,4 GHz",
          "Laddningsbar via USB-C med lång batteritid",
          "Slimmad, symmetrisk form med mjuk matt yta",
        ],
      },
      "customized-website-development": {
        name: "Landing Page Sprint — fast scope",
        deliveryTime: "3–7 arbetsdagar",
        summary:
          "En landningssida med fast scope: en sida, upp till fem sektioner, din text och dina bilder, mobile-first, publicerad med SSL. Ingen egen applikationslogik eller integrationer — för det krävs ett skräddarsytt uppdrag.",
        features: [
          "En sida, upp till fem sektioner (375 px och uppåt)",
          "Next.js-bygge med SEO-grunder och Open Graph-taggar",
          "Kontaktformulär och koppling av egen domän",
          "Publicerad på Firebase eller Vercel med SSL",
        ],
      },
      "ecommerce-website-development": {
        name: "Storefront Starter — fast scope",
        deliveryTime: "5–10 arbetsdagar",
        summary:
          "En startklar butik med fast scope, byggd på samma stack som vår egen handel: katalog, varukorg, momsberäkning och produktadmin med din profil. Passar en första butik; en skräddarsydd butik med egen prissättning, logistik och integrationer startar på 8 000 €.",
        features: [
          "Katalog, varukorg och orderhantering direkt",
          "CMS för produkter och priser som du styr",
          "25% svensk moms hanterad åt båda hållen",
          "Hosting på Firebase / Vercel + SSL för egen domän",
        ],
      },
      "custom-logo-design": {
        name: "Skräddarsydd logotyp & varumärke",
        deliveryTime: "1–2 arbetsdagar",
        summary:
          "Ren och högupplöst logotyp formgiven för ditt företag, ditt hårdvarumärke eller din butik — levererad klar för webb, tryck och sociala medier.",
        features: [
          "Högupplöst PNG (transparent) + SVG i vektor",
          "Varianter för ljus och mörk bakgrund",
          "Favicon och beskuren profilbild för sociala medier",
          "Snabb leverans inom 24–48 timmar",
        ],
      },
    },
  },

  zh: {
    eyebrowTag: "Hatake IT 北欧商店",
    eyebrowCode: "以瑞典克朗（SEK）计价",
    adminLink: "管理：商品与 SEK 定价",
    title: "北欧硬件、周边配件与定制 Web 平台。",
    leadBefore:
      "实体科技硬件、精密外设、定制网站、电商店面与品牌标识 —— 以",
    leadAfter: "计价，瑞典与欧盟快速配送。",
    vatExcl: "不含增值税",
    vatIncl: "含 25% 增值税",
    cart: "购物车",
    terms: [
      { label: "配送", value: "瑞典仓现货 1–3 天送达" },
      { label: "增值税", value: "25% —— 可切换含税 / 不含税" },
      { label: "退货", value: "现货商品享 14 天无理由退货" },
      { label: "支持", value: "hello@hatake.it · 1 个工作日内回复" },
    ],
    categories: {
      All: "全部",
      "Hardware & Peripherals": "硬件与外设",
      "Websites & E-Commerce": "网站与电商",
      "Logos & Branding": "标识与品牌",
      "AI & Engineering": "AI 与工程",
    },
    stock: {
      "In Stock": "现货",
      Limited: "库存有限",
      "Made to Order": "按单生产",
      "Out of Stock": "缺货",
    },
    searchPlaceholder: "搜索商品或 SKU...",
    sortLabel: "商品排序",
    sortFeatured: "排序：精选",
    sortPriceAsc: "价格（SEK）：从低到高",
    sortPriceDesc: "价格（SEK）：从高到低",
    loading: "正在加载商品目录…",
    empty: "当前没有可售商品。",
    specs: "规格",
    addToCart: "加入购物车",
    unavailable: "暂不可售",
    perMonth: "/ 月",
    priceNoteExcl: "SEK，不含增值税",
    priceNoteIncl: "SEK，含 25% 增值税",
    deliverables: "交付内容",
    addToCartPrice: (price) => `加入购物车 —— ${price}`,
    cartTitle: "Hatake IT 订单购物车",
    cartSubtitle: "币种：SEK（克朗）• 已计算 25% 增值税",
    closeCart: "关闭购物车",
    closeProduct: "关闭商品详情",
    orderLogged: "订单已记录 //",
    thankYouTitle: "感谢您的订单",
    thankYouBody:
      "我们已收到您的订单，发票与交付说明将很快发送至您的邮箱。",
    emptyCartTitle: "购物车为空",
    emptyCartBody: "添加一件外设、一个固定范围网站或一套品牌方案即可开始。",
    subtotal: "小计（不含增值税）",
    vat: "增值税（25% SEK）",
    total: "应付总额（SEK）",
    formHeading: "订单与发票信息",
    namePlaceholder: "姓名 *",
    emailPlaceholder: "工作 / 发票邮箱 *",
    companyPlaceholder: "公司与组织号（可选）",
    notesPlaceholder: "交付备注或自定义域名...",
    submitting: "正在提交订单...",
    priceShortExcl: "不含税",
    orderError: "无法完成订单。",
    orderFailed: "订单提交失败。",
    confirmOrder: (price) => `确认订单（${price}）`,
    removeItem: (name) => `移除 ${name}`,
    openPhoto: (index, name) => `打开 ${name} 的第 ${index} 张图片`,
    products: {
      "hatake-magnetic-cantilever-keyboard": {
        name: "Hatake 悬臂式键盘保护套",
        deliveryTime: "2–4 个工作日（瑞典 / 欧盟）",
        summary:
          "让平板变成笔记本的键盘保护套：0–130° 无级航空铝悬臂铰链、可拆卸磁吸外套、背光剪刀脚按键与精密触控板。",
        features: [
          "0–130° 无级悬臂铰链 —— 笔记本、帐篷或平铺绘画模式",
          "可拆卸磁吸外套，带摄像头开孔与完整背面保护",
          "背光剪刀脚按键与精密玻璃触控板",
          "USB-C 充电、LED 电量显示与自动休眠/唤醒",
        ],
      },
      "hatake-precision-stylus": {
        name: "Hatake 精密触控笔 —— USB-C、倾斜与防误触",
        deliveryTime: "2–4 个工作日（瑞典 / 欧盟）",
        summary:
          "哑光白主动式触控笔，适合记录与绘图：三点 LED 电量显示、USB-C 快充、磁吸侧附，以及安静的 Apple 兼容可换笔尖。",
        features: [
          "防误触 —— 手掌可自然放在屏幕上",
          "倾斜压感线宽，从 15° 铺色到 90° 细线",
          "USB-C 快充，三点 LED 电量指示",
          "磁吸侧边收纳，附一枚安静的 Apple 兼容备用笔尖",
        ],
      },
      "hatake-silent-bluetooth-mouse": {
        name: "Hatake 静音蓝牙鼠标 —— USB-C 可充电",
        deliveryTime: "2–4 个工作日（瑞典 / 欧盟）",
        summary:
          "低矮的无线鼠标，点击近乎无声，支持蓝牙与 2.4 GHz 双模连接，USB-C 可充电 —— 薄到可以放进笔记本内胆包。",
        features: [
          "静音微动开关，点击声如图书馆般安静",
          "蓝牙 5.x 与 2.4 GHz 无线配对",
          "USB-C 充电，续航持久",
          "纤薄对称外形，细腻哑光表面",
        ],
      },
      "customized-website-development": {
        name: "落地页冲刺 —— 固定范围",
        deliveryTime: "3–7 个工作日",
        summary:
          "固定范围的落地页：单页、最多五个板块、使用你的文案与图片，移动优先，带 SSL 上线。不含定制应用逻辑或集成 —— 那些需要定制项目。",
        features: [
          "单页，最多五个板块（375px 至桌面端）",
          "Next.js 构建，含基础 SEO 与 Open Graph 标签",
          "联系表单与自定义域名绑定",
          "部署到 Firebase 或 Vercel 并启用 SSL",
        ],
      },
      "ecommerce-website-development": {
        name: "店面起步版 —— 固定范围",
        deliveryTime: "5–10 个工作日",
        summary:
          "固定范围的店面起步版，与我们自营零售使用同一技术栈：商品目录、购物车、增值税计算与商品管理后台，并套用你的品牌。适合第一家店；带自有定价、物流与集成的定制商店起价 8 000 欧元。",
        features: [
          "开箱即用的目录、购物车与订单收集",
          "由你掌控的商品与价格 CMS",
          "双向处理 25% 瑞典增值税",
          "Firebase / Vercel 托管 + 自定义域名 SSL",
        ],
      },
      "custom-logo-design": {
        name: "定制品牌与标识设计",
        deliveryTime: "1–2 个工作日",
        summary:
          "为你的企业、硬件品牌或店面量身设计的干净高分辨率标识 —— 可直接用于网页、印刷与社交媒体。",
        features: [
          "高分辨率 PNG（透明）+ SVG 矢量文件",
          "浅色与深色背景版本",
          "含 Favicon 与社交媒体头像裁切",
          "24–48 小时内快速交付",
        ],
      },
    },
  },
};
