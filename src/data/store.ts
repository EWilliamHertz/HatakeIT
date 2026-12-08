export type StoreCategory =
  | "Hardware & Peripherals"
  | "Websites & E-Commerce"
  | "Logos & Branding"
  | "AI & Engineering";

export const STORE_CATEGORIES: ("All" | StoreCategory)[] = [
  "All",
  "Hardware & Peripherals",
  "Websites & E-Commerce",
  "Logos & Branding",
  "AI & Engineering",
];

export type StockStatus =
  | "In Stock"
  | "Limited"
  | "Made to Order"
  | "Out of Stock";

export type BillingType = "one-time" | "monthly";

export interface StoreProduct {
  id: string;
  slug: string;
  name: string;
  sku: string;
  category: StoreCategory;
  priceSek: number;
  compareAtPriceSek: number | null;
  billingType: BillingType;
  stockStatus: StockStatus;
  deliveryTime: string;
  badge: string;
  imageUrl?: string;
  galleryUrls?: string[];
  summary: string;
  features: string[];
  featured: boolean;
  visible: boolean;
  updatedAt?: string;
}

export interface StoreOrderItem {
  productId: string;
  sku: string;
  name: string;
  unitPriceSek: number;
  quantity: number;
  billingType: BillingType;
}

export interface StoreOrder {
  id: string;
  orderNumber: string;
  customerName: string;
  customerEmail: string;
  company: string;
  notes: string;
  items: StoreOrderItem[];
  subtotalSek: number;
  vatSek: number;
  totalSek: number;
  status: "New" | "Processing" | "Fulfilled";
  createdAt: string;
}

export function formatSek(amount: number): string {
  const rounded = Math.round(amount);
  return `${rounded.toLocaleString("sv-SE")} kr`;
}

export const INITIAL_STORE_PRODUCTS: StoreProduct[] = [
  {
    id: "hatake-magnetic-cantilever-keyboard",
    slug: "hatake-magnetic-cantilever-keyboard",
    name: "Hatake Magnetic Cantilever Keyboard (0–130°)",
    sku: "HIT-HW-201",
    category: "Hardware & Peripherals",
    priceSek: 1299,
    compareAtPriceSek: 1599,
    billingType: "one-time",
    stockStatus: "In Stock",
    deliveryTime: "2–4 Business Days (Sweden / EU)",
    badge: "Hardware",
    imageUrl: "/images/store/IMG_7119.jpeg",
    galleryUrls: [
      "/images/store/IMG_7119.jpeg",
      "/images/store/IMG_7120.png",
    ],
    summary:
      "Floating 0–130° stepless cantilever magnetic keyboard case with aviation aluminum hinge, multi-color backlit keys, precision trackpad, and real-time LED battery percentage display.",
    features: [
      "0–130° stepless aviation aluminum cantilever hinge",
      "Smart digital LED battery & status display",
      "Multi-color backlit scissor-switch keys + glass trackpad",
      "USB-C fast charging & instant magnetic snap-on",
    ],
    featured: true,
    visible: true,
  },
  {
    id: "hatake-precision-stylus",
    slug: "hatake-precision-stylus",
    name: "Hatake Precision USB-C Stylus",
    sku: "HIT-HW-108",
    category: "Hardware & Peripherals",
    priceSek: 499,
    compareAtPriceSek: 649,
    billingType: "one-time",
    stockStatus: "In Stock",
    deliveryTime: "2–4 Business Days (Sweden / EU)",
    badge: "In Stock",
    imageUrl: "/images/store/IMG_7118.jpeg",
    summary:
      "Ultra-responsive matte white digital stylus with USB-C fast charging, LED battery indicator dots, palm rejection, and pixel-accurate tilt sensitivity for tablets.",
    features: [
      "USB-C rechargeable with 3-LED battery indicator",
      "Zero-lag palm rejection & tilt sensitivity",
      "Magnetic side-snap attachment",
      "Includes replacement precision nib",
    ],
    featured: true,
    visible: true,
  },
  {
    id: "nordic-nfc-portal-pack",
    slug: "nordic-nfc-portal-pack",
    name: "Nordic NFC Metal Card + Micro-Portal (10-Pack)",
    sku: "HIT-HW-050",
    category: "Hardware & Peripherals",
    priceSek: 2490,
    compareAtPriceSek: 3200,
    billingType: "one-time",
    stockStatus: "Limited",
    deliveryTime: "5–8 Business Days (Sweden / EU)",
    badge: "Hardware + Cloud",
    imageUrl: "",
    summary:
      "Matte-obsidian laser-etched NFC smart cards paired with a custom mobile landing portal and instant contact/lead-capture sync.",
    features: [
      "10x anodized matte-black NFC smart cards",
      "Custom mobile tap-landing portal",
      "Real-time tap analytics & vCard download",
      "Reassign card URLs anytime from admin",
    ],
    featured: false,
    visible: true,
  },
  {
    id: "customized-website-development",
    slug: "customized-website-development",
    name: "Customized Website Development",
    sku: "HIT-WEB-1699",
    category: "Websites & E-Commerce",
    priceSek: 1699,
    compareAtPriceSek: 3500,
    billingType: "one-time",
    stockStatus: "In Stock",
    deliveryTime: "3–7 Business Days",
    badge: "Popular",
    imageUrl: "",
    summary:
      "Bespoke, mobile-first custom website designed and engineered by Hatake IT — tailored to your brand identity, fast SEO performance, and modern responsive UX.",
    features: [
      "Custom responsive mobile-first design (375px+ to desktop)",
      "Next.js / React high-speed architecture & SEO setup",
      "Contact / inquiry form & custom domain connection",
      "Deployed live on Firebase or Vercel with SSL",
    ],
    featured: true,
    visible: true,
  },
  {
    id: "ecommerce-website-development",
    slug: "ecommerce-website-development",
    name: "E-Commerce Website Development",
    sku: "HIT-WEB-3500",
    category: "Websites & E-Commerce",
    priceSek: 3500,
    compareAtPriceSek: null,
    billingType: "one-time",
    stockStatus: "In Stock",
    deliveryTime: "5–10 Business Days",
    badge: "Full Storefront",
    imageUrl: "/images/store/tajifoodtruck.png",
    summary:
      "Complete custom e-commerce & ordering storefront (like tajifoodtruck.se) with product catalog, SEK/EUR shopping cart, admin product manager, and mobile-first checkout.",
    features: [
      "Custom storefront with live product & price CMS",
      "Shopping cart, VAT calculation & order management",
      "Mobile-first UX optimized for fast conversions",
      "Firebase / Vercel hosting + custom domain SSL",
    ],
    featured: true,
    visible: true,
  },
  {
    id: "custom-logo-design",
    slug: "custom-logo-design",
    name: "Custom Brand & Logo Design",
    sku: "HIT-LOG-250",
    category: "Logos & Branding",
    priceSek: 250,
    compareAtPriceSek: null,
    billingType: "one-time",
    stockStatus: "In Stock",
    deliveryTime: "1–2 Business Days",
    badge: "Quick Delivery",
    imageUrl: "/images/hatake-it-lockup.png",
    summary:
      "Clean, high-resolution custom logo design tailored to your business, hardware brand, or storefront — delivered ready for web, print, and social media.",
    features: [
      "High-resolution PNG (transparent) + SVG vector files",
      "Light & dark background variations",
      "Favicon & social media profile crop included",
      "Fast 24–48h delivery",
    ],
    featured: false,
    visible: true,
  },
  {
    id: "carbon-rag-node",
    slug: "carbon-rag-node",
    name: "Carbon Private RAG Knowledge Node",
    sku: "HIT-AI-101",
    category: "AI & Engineering",
    priceSek: 24900,
    compareAtPriceSek: 29900,
    billingType: "one-time",
    stockStatus: "Made to Order",
    deliveryTime: "3–5 Business Days",
    badge: "Enterprise AI",
    imageUrl: "",
    summary:
      "Turnkey zero-hallucination company knowledge assistant powered by Neon DB pgvector, Firebase Auth role scoping, and Carbon citation-locked synthesis.",
    features: [
      "Neon Serverless Postgres + HNSW pgvector index",
      "PDF, Markdown & Docs automated ingestion pipeline",
      "Firebase Google + Email Auth role-based ACLs",
      "Full Next.js source code + Vercel deployment",
    ],
    featured: false,
    visible: true,
  },
];
