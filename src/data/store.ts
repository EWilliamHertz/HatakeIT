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
    name: "Hatake Cantilever Keyboard Case",
    sku: "HIT-HW-201",
    category: "Hardware & Peripherals",
    priceSek: 550,
    compareAtPriceSek: null,
    billingType: "one-time",
    stockStatus: "In Stock",
    deliveryTime: "2–4 Business Days (Sweden / EU)",
    badge: "Hardware",
    imageUrl: "/images/store/keyboard-folio-hero.jpeg",
    galleryUrls: [
      "/images/store/keyboard-folio-hero.jpeg",
      "/images/store/keyboard-cantilever-side.jpeg",
      "/images/store/keyboard-folio-back.jpeg",
      "/images/store/IMG_7119.jpeg",
      "/images/store/IMG_7120.png",
    ],
    summary:
      "A tablet keyboard case that turns your slate into a laptop: stepless 0–130° aviation-aluminum cantilever hinge, detachable magnetic folio, backlit scissor keys and a precision trackpad.",
    features: [
      "Stepless 0–130° cantilever hinge — laptop, tent or flat drawing mode",
      "Detachable magnetic folio with camera cut-out and full back protection",
      "Backlit scissor-switch keys with a precision glass trackpad",
      "USB-C charging, LED battery readout and auto sleep/wake",
    ],
    featured: true,
    visible: true,
  },
  {
    id: "hatake-precision-stylus",
    slug: "hatake-precision-stylus",
    name: "Hatake Precision Stylus — USB-C, Tilt & Palm Rejection",
    sku: "HIT-HW-108",
    category: "Hardware & Peripherals",
    priceSek: 259,
    compareAtPriceSek: null,
    billingType: "one-time",
    stockStatus: "In Stock",
    deliveryTime: "2–4 Business Days (Sweden / EU)",
    badge: "In Stock",
    imageUrl: "/images/store/stylus-features.jpeg",
    galleryUrls: [
      "/images/store/stylus-features.jpeg",
      "/images/store/stylus-hero.jpeg",
      "/images/store/stylus-tilt.jpeg",
      "/images/store/stylus-palm-rejection.jpeg",
      "/images/store/stylus-nib.jpeg",
      "/images/store/IMG_7118.jpeg",
    ],
    summary:
      "A matte-white active stylus for note-taking and drawing: 3-dot LED battery display, USB-C fast charge, magnetic side attachment and a quiet, Apple-compatible replaceable nib.",
    features: [
      "Anti-touch palm rejection — rest your hand naturally on the screen",
      "Tilt-pressure sensitive line weight, from 15° shading to 90° hairlines",
      "USB-C fast charge with 3-dot LED battery indicator",
      "Magnetic side-snap storage plus a spare quiet Apple-compatible nib",
    ],
    featured: true,
    visible: true,
  },
  {
    id: "hatake-silent-bluetooth-mouse",
    slug: "hatake-silent-bluetooth-mouse",
    name: "Hatake Silent Bluetooth Mouse — USB-C Rechargeable",
    sku: "HIT-HW-112",
    category: "Hardware & Peripherals",
    priceSek: 299,
    compareAtPriceSek: null,
    billingType: "one-time",
    stockStatus: "In Stock",
    deliveryTime: "2–4 Business Days (Sweden / EU)",
    badge: "New",
    imageUrl: "/images/store/mouse-usb-c.jpeg",
    galleryUrls: [
      "/images/store/mouse-usb-c.jpeg",
      "/images/store/mouse-wireless.jpeg",
    ],
    summary:
      "A low-profile wireless mouse with whisper-quiet clicks, Bluetooth and 2.4 GHz pairing, and a USB-C rechargeable battery — slim enough to live in a laptop sleeve.",
    features: [
      "Silent micro-switches for library-quiet clicking",
      "Bluetooth 5.x and 2.4 GHz wireless pairing",
      "USB-C rechargeable with long battery life",
      "Slim, ambidextrous shell with a smooth matte finish",
    ],
    featured: false,
    visible: true,
  },
  {
    id: "website-audit-fixed",
    slug: "website-audit-fixed",
    name: "Website Audit — Fixed Price",
    sku: "HIT-AUD-1900",
    category: "Websites & E-Commerce",
    priceSek: 1900,
    compareAtPriceSek: null,
    billingType: "one-time",
    stockStatus: "In Stock",
    deliveryTime: "5 Business Days",
    badge: "Buy first",
    imageUrl: "/images/store/customized-website-development.jpg",
    galleryUrls: ["/images/store/customized-website-development.jpg"],
    summary:
      "A written audit of the site you already run: what to keep, what to replace, what a rebuild would cost, and whether a rebuild is worth it at all. Bought here without a call first — the memo either earns the project or saves you the money. Credited against the rebuild if you go ahead.",
    features: [
      "Two-page written memo within 5 business days",
      "Page speed, mobile layout, SEO and conversion review",
      "Keep / replace / add — with a cost band for each",
      "1 900 kr credited against a rebuild booked within 60 days",
    ],
    featured: false,
    visible: true,
  },
  {
    id: "customized-website-development",
    slug: "customized-website-development",
    name: "Landing Page Sprint — Fixed Scope",
    sku: "HIT-WEB-1699",
    category: "Websites & E-Commerce",
    priceSek: 1699,
    compareAtPriceSek: null,
    billingType: "one-time",
    stockStatus: "In Stock",
    deliveryTime: "3–7 Business Days",
    badge: "Fixed scope",
    imageUrl: "/images/store/customized-website-development.jpg",
    galleryUrls: ["/images/store/customized-website-development.jpg"],
    summary:
      "A fixed-scope landing page: one page, up to five sections, your copy and imagery, mobile-first, deployed with SSL. No custom application logic or integrations — for those, see a custom engagement.",
    features: [
      "One page, up to five sections (375px+ to desktop)",
      "Next.js build with SEO basics & Open Graph tags",
      "Contact form & custom domain connection",
      "Deployed live on Firebase or Vercel with SSL",
    ],
    featured: true,
    visible: true,
  },
  {
    id: "ecommerce-website-development",
    slug: "ecommerce-website-development",
    name: "Storefront Starter — Fixed Scope",
    sku: "HIT-WEB-3500",
    category: "Websites & E-Commerce",
    priceSek: 3500,
    compareAtPriceSek: null,
    billingType: "one-time",
    stockStatus: "In Stock",
    deliveryTime: "5–10 Business Days",
    badge: "Fixed scope",
    imageUrl: "/images/store/ecommerce-website-development.jpg",
    galleryUrls: ["/images/store/ecommerce-website-development.jpg"],
    summary:
      "A fixed-scope storefront starter built on the same stack as our own retail: catalogue, cart, VAT calculation and a product manager, with your branding. Suited to a first shop; a custom store with your own pricing, logistics and integrations starts at €8 000.",
    features: [
      "Catalogue, cart and order capture out of the box",
      "Product & price CMS you control",
      "25% Swedish VAT handled both ways",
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
    priceSek: 950,
    compareAtPriceSek: null,
    billingType: "one-time",
    stockStatus: "In Stock",
    deliveryTime: "1–2 Business Days",
    badge: "Quick Delivery",
    imageUrl: "/images/hatake-it-brand-2026.jpg",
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
];
