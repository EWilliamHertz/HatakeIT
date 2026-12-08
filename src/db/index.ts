import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import * as schema from "./schema";

export function isNeonConfigured(): boolean {
  const url = process.env.DATABASE_URL;
  if (!url) return false;
  if (
    url.includes("your_password") ||
    url.includes("user:password") ||
    url.includes("placeholder")
  ) {
    return false;
  }
  return url.startsWith("postgres://") || url.startsWith("postgresql://");
}

export function getDb() {
  if (!isNeonConfigured()) {
    return null;
  }
  const sql = neon(process.env.DATABASE_URL!);
  return drizzle(sql, { schema });
}
