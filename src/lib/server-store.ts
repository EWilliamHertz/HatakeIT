import fs from "fs";
import path from "path";
import os from "os";
import {
  INITIAL_PORTFOLIO_PROJECTS,
  type PortfolioProject,
} from "@/data/portfolio";
import {
  INITIAL_STORE_PRODUCTS,
  type StoreProduct,
  type StoreOrder,
} from "@/data/store";

export interface StoredInquiry {
  id: string;
  name: string;
  email: string;
  serviceCategory: string;
  budgetRange: string;
  timeline: string;
  details: string;
  status: "New" | "In Review" | "Completed";
  createdAt: string;
}

export interface StoredFeedback {
  id: string;
  rating: number;
  projectRef: string;
  category: string;
  message: string;
  status: "New" | "In Review" | "Completed";
  createdAt: string;
}

interface FallbackState {
  inquiries: StoredInquiry[];
  feedback: StoredFeedback[];
  portfolio: PortfolioProject[];
  storeProducts: StoreProduct[];
  storeOrders: StoreOrder[];
}

const STORE_FILE = path.join(os.tmpdir(), "hatake-it-runtime-store-v2.json");

function defaultState(): FallbackState {
  return {
    inquiries: [
      {
        id: "seed-inq-01",
        name: "Nordic Logistics Group AB",
        email: "architecture@nordiclogistics.example",
        serviceCategory: "AI Solutions",
        budgetRange: "€18k – €35k (Multi-Agent / SaaS)",
        timeline: "4–6 Weeks",
        details:
          "Looking for an autonomous RAG + dispatch triage workflow running on Neon pgvector and Vercel Edge for our Stockholm operations hub.",
        status: "In Review",
        createdAt: "2026-12-06T09:30:00.000Z",
      },
    ],
    feedback: [
      {
        id: "seed-fb-01",
        rating: 5,
        projectRef: "www.glimmerfalltcg.com",
        category: "Performance",
        message:
          "60fps holographic WebGL shaders and instant page transitions run effortlessly even on mobile Safari.",
        status: "Completed",
        createdAt: "2026-12-05T15:15:00.000Z",
      },
    ],
    portfolio: INITIAL_PORTFOLIO_PROJECTS,
    storeProducts: INITIAL_STORE_PRODUCTS,
    storeOrders: [],
  };
}

export function readFallbackStore(): FallbackState {
  try {
    if (!fs.existsSync(STORE_FILE)) {
      const initial = defaultState();
      fs.writeFileSync(STORE_FILE, JSON.stringify(initial, null, 2), "utf8");
      return initial;
    }
    const raw = fs.readFileSync(STORE_FILE, "utf8");
    const parsed = JSON.parse(raw) as Partial<FallbackState>;
    return {
      inquiries: Array.isArray(parsed.inquiries)
        ? parsed.inquiries
        : defaultState().inquiries,
      feedback: Array.isArray(parsed.feedback)
        ? parsed.feedback
        : defaultState().feedback,
      portfolio:
        Array.isArray(parsed.portfolio) && parsed.portfolio.length > 0
          ? parsed.portfolio
          : INITIAL_PORTFOLIO_PROJECTS,
      storeProducts:
        Array.isArray(parsed.storeProducts) && parsed.storeProducts.length > 0
          ? parsed.storeProducts
          : INITIAL_STORE_PRODUCTS,
      storeOrders: Array.isArray(parsed.storeOrders) ? parsed.storeOrders : [],
    };
  } catch {
    return defaultState();
  }
}

export function writeFallbackStore(next: FallbackState): void {
  try {
    fs.writeFileSync(STORE_FILE, JSON.stringify(next, null, 2), "utf8");
  } catch {
    // Ephemeral container fallback
  }
}
