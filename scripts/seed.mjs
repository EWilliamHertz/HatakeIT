#!/usr/bin/env node
/**
 * Hatake IT — Nordic Technology
 * Database Initialization & Seed Utility (Neon Serverless PostgreSQL + Fallback Verification)
 */

import { neon } from "@neondatabase/serverless";

const url = process.env.DATABASE_URL || "";
const isConfigured =
  (url.startsWith("postgres://") || url.startsWith("postgresql://")) &&
  !url.includes("your_password") &&
  !url.includes("user:password");

async function main() {
  console.log("⚡ Hatake IT — Nordic Technology | Database Seed Runner");

  if (!isConfigured) {
    console.log(
      "ℹ DATABASE_URL is not pointed to a live Neon instance yet. Running with Cloud Firestore (`hatakeit`) + built-in pre-seeded portfolio & runtime fallback store."
    );
    return;
  }

  const sql = neon(url);

  await sql`
    CREATE TABLE IF NOT EXISTS inquiries (
      id SERIAL PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT NOT NULL,
      service_category TEXT NOT NULL,
      budget_range TEXT NOT NULL,
      timeline TEXT NOT NULL,
      details TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'New',
      created_at TIMESTAMP NOT NULL DEFAULT NOW()
    );
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS feedback (
      id SERIAL PRIMARY KEY,
      rating INTEGER NOT NULL,
      project_ref TEXT DEFAULT '',
      category TEXT NOT NULL,
      message TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'New',
      created_at TIMESTAMP NOT NULL DEFAULT NOW()
    );
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS portfolio_projects (
      id SERIAL PRIMARY KEY,
      slug TEXT UNIQUE NOT NULL,
      title TEXT NOT NULL,
      category TEXT NOT NULL,
      url TEXT NOT NULL,
      summary TEXT NOT NULL,
      architecture TEXT NOT NULL,
      metrics TEXT NOT NULL,
      tags JSONB NOT NULL,
      featured BOOLEAN NOT NULL DEFAULT FALSE,
      visible BOOLEAN NOT NULL DEFAULT TRUE,
      created_at TIMESTAMP NOT NULL DEFAULT NOW()
    );
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS store_products (
      id SERIAL PRIMARY KEY,
      slug TEXT UNIQUE NOT NULL,
      name TEXT NOT NULL,
      sku TEXT NOT NULL,
      category TEXT NOT NULL,
      price_sek INTEGER NOT NULL,
      compare_at_price_sek INTEGER,
      billing_type TEXT NOT NULL DEFAULT 'one-time',
      stock_status TEXT NOT NULL DEFAULT 'In Stock',
      delivery_time TEXT NOT NULL DEFAULT 'Instant Digital Delivery',
      badge TEXT NOT NULL DEFAULT '',
      summary TEXT NOT NULL,
      features JSONB NOT NULL,
      featured BOOLEAN NOT NULL DEFAULT FALSE,
      visible BOOLEAN NOT NULL DEFAULT TRUE,
      created_at TIMESTAMP NOT NULL DEFAULT NOW()
    );
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS store_orders (
      id SERIAL PRIMARY KEY,
      order_number TEXT UNIQUE NOT NULL,
      customer_name TEXT NOT NULL,
      customer_email TEXT NOT NULL,
      company TEXT DEFAULT '',
      notes TEXT DEFAULT '',
      items JSONB NOT NULL,
      subtotal_sek INTEGER NOT NULL,
      vat_sek INTEGER NOT NULL,
      total_sek INTEGER NOT NULL,
      status TEXT NOT NULL DEFAULT 'New',
      created_at TIMESTAMP NOT NULL DEFAULT NOW()
    );
  `;

  console.log("✔ Neon PostgreSQL tables verified and ready.");
}

main().catch((err) => {
  console.error("Seed error:", err);
  process.exit(1);
});
