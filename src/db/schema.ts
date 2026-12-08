import {
  pgTable,
  serial,
  text,
  integer,
  boolean,
  timestamp,
  jsonb,
} from "drizzle-orm/pg-core";
import type { StoreOrderItem } from "@/data/store";

export const inquiries = pgTable("inquiries", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull(),
  serviceCategory: text("service_category").notNull(),
  budgetRange: text("budget_range").notNull(),
  timeline: text("timeline").notNull(),
  details: text("details").notNull(),
  status: text("status").notNull().default("New"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const feedback = pgTable("feedback", {
  id: serial("id").primaryKey(),
  rating: integer("rating").notNull(),
  projectRef: text("project_ref").default(""),
  category: text("category").notNull(),
  message: text("message").notNull(),
  status: text("status").notNull().default("New"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const portfolioProjects = pgTable("portfolio_projects", {
  id: serial("id").primaryKey(),
  slug: text("slug").notNull().unique(),
  title: text("title").notNull(),
  category: text("category").notNull(),
  url: text("url").notNull(),
  summary: text("summary").notNull(),
  architecture: text("architecture").notNull(),
  metrics: text("metrics").notNull(),
  tags: jsonb("tags").$type<string[]>().notNull(),
  imageUrl: text("image_url").default(""),
  featured: boolean("featured").notNull().default(false),
  visible: boolean("visible").notNull().default(true),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const storeProducts = pgTable("store_products", {
  id: serial("id").primaryKey(),
  slug: text("slug").notNull().unique(),
  name: text("name").notNull(),
  sku: text("sku").notNull(),
  category: text("category").notNull(),
  priceSek: integer("price_sek").notNull(),
  compareAtPriceSek: integer("compare_at_price_sek"),
  billingType: text("billing_type").notNull().default("one-time"),
  stockStatus: text("stock_status").notNull().default("In Stock"),
  deliveryTime: text("delivery_time").notNull().default("Instant Digital Delivery"),
  badge: text("badge").notNull().default(""),
  imageUrl: text("image_url").default(""),
  summary: text("summary").notNull(),
  features: jsonb("features").$type<string[]>().notNull(),
  featured: boolean("featured").notNull().default(false),
  visible: boolean("visible").notNull().default(true),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const gameScores = pgTable("blockfall_scores", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  score: integer("score").notNull(),
  lines: integer("lines").notNull(),
  level: integer("level").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const storeOrders = pgTable("store_orders", {
  id: serial("id").primaryKey(),
  orderNumber: text("order_number").notNull().unique(),
  customerName: text("customer_name").notNull(),
  customerEmail: text("customer_email").notNull(),
  company: text("company").default(""),
  notes: text("notes").default(""),
  items: jsonb("items").$type<StoreOrderItem[]>().notNull(),
  subtotalSek: integer("subtotal_sek").notNull(),
  vatSek: integer("vat_sek").notNull(),
  totalSek: integer("total_sek").notNull(),
  status: text("status").notNull().default("New"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export type DbInquiry = typeof inquiries.$inferSelect;
export type DbFeedback = typeof feedback.$inferSelect;
export type DbPortfolioProject = typeof portfolioProjects.$inferSelect;
export type DbStoreProduct = typeof storeProducts.$inferSelect;
export type DbStoreOrder = typeof storeOrders.$inferSelect;
export type DbGameScore = typeof gameScores.$inferSelect;
