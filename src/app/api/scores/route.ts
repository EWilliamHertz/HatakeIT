import { NextResponse } from "next/server";
import fs from "fs";
import os from "os";
import path from "path";
import { neon, type NeonQueryFunction } from "@neondatabase/serverless";
import { isNeonConfigured } from "@/db";
import {
  SCORE_LIMIT,
  SCORE_NAME_MAX,
  type LeaderboardPayload,
  type ScoreEntry,
} from "@/data/scores";

export const dynamic = "force-dynamic";

const TABLE = "blockfall_scores";
const FALLBACK_FILE = path.join(os.tmpdir(), "hatake-blockfall-scores.json");

type Sql = NeonQueryFunction<false, false>;
type ScoreRow = {
  name: string;
  score: number;
  lines: number;
  level: number;
  created_at: string | Date;
};

let tableReady = false;

function mapRow(row: ScoreRow): ScoreEntry {
  return {
    name: row.name,
    score: Number(row.score),
    lines: Number(row.lines),
    level: Number(row.level),
    createdAt:
      row.created_at instanceof Date
        ? row.created_at.toISOString()
        : String(row.created_at),
  };
}

async function withDb<T>(fn: (sql: Sql) => Promise<T>): Promise<T | null> {
  if (!isNeonConfigured()) return null;
  try {
    const sql = neon(process.env.DATABASE_URL!);
    if (!tableReady) {
      await sql`
        CREATE TABLE IF NOT EXISTS blockfall_scores (
          id serial PRIMARY KEY,
          name text NOT NULL,
          score integer NOT NULL,
          lines integer NOT NULL,
          level integer NOT NULL,
          created_at timestamptz NOT NULL DEFAULT now()
        )
      `;
      await sql`
        CREATE INDEX IF NOT EXISTS blockfall_scores_score_idx
        ON blockfall_scores (score DESC, created_at ASC)
      `;
      tableReady = true;
    }
    return await fn(sql);
  } catch {
    return null;
  }
}

function readFallback(): ScoreEntry[] {
  try {
    const raw = fs.readFileSync(FALLBACK_FILE, "utf8");
    const parsed = JSON.parse(raw) as ScoreEntry[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeFallback(entries: ScoreEntry[]): void {
  try {
    fs.writeFileSync(FALLBACK_FILE, JSON.stringify(entries.slice(0, 200), null, 2), "utf8");
  } catch {
    // Ephemeral container without a writable temp dir
  }
}

function sortScores(entries: ScoreEntry[]): ScoreEntry[] {
  return [...entries].sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    return a.createdAt.localeCompare(b.createdAt);
  });
}

function sanitizeName(input: unknown): string {
  return String(input ?? "")
    .replace(/[\u0000-\u001f\u007f]/g, "")
    .trim()
    .slice(0, SCORE_NAME_MAX);
}

function sanitizeInt(input: unknown, max: number): number {
  const value = Math.floor(Number(input));
  if (!Number.isFinite(value) || value < 0) return 0;
  return Math.min(value, max);
}

export async function GET() {
  const fromDb = await withDb(async (sql) => {
    const rows = (await sql`
      SELECT name, score, lines, level, created_at
      FROM blockfall_scores
      ORDER BY score DESC, created_at ASC
      LIMIT ${SCORE_LIMIT}
    `) as ScoreRow[];
    const totals = (await sql`
      SELECT count(*)::int AS total FROM blockfall_scores
    `) as Array<{ total: number }>;
    const payload: LeaderboardPayload = {
      entries: rows.map(mapRow),
      total: Number(totals[0]?.total ?? rows.length),
    };
    return payload;
  });

  if (fromDb) {
    return NextResponse.json(fromDb);
  }

  const all = sortScores(readFallback());
  return NextResponse.json({
    entries: all.slice(0, SCORE_LIMIT),
    total: all.length,
  } satisfies LeaderboardPayload);
}

export async function POST(req: Request) {
  let body: unknown = null;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const source = (body ?? {}) as Record<string, unknown>;
  const name = sanitizeName(source.name);
  const score = sanitizeInt(source.score, 10_000_000);
  const lines = sanitizeInt(source.lines, 100_000);
  const level = sanitizeInt(source.level, 1_000);

  if (!name) {
    return NextResponse.json({ error: "A name is required." }, { status: 400 });
  }
  if (score <= 0) {
    return NextResponse.json({ error: "Score must be greater than zero." }, { status: 400 });
  }

  const fromDb = await withDb(async (sql) => {
    await sql`
      INSERT INTO blockfall_scores (name, score, lines, level)
      VALUES (${name}, ${score}, ${lines}, ${level})
    `;
    const rows = (await sql`
      SELECT name, score, lines, level, created_at
      FROM blockfall_scores
      ORDER BY score DESC, created_at ASC
      LIMIT ${SCORE_LIMIT}
    `) as ScoreRow[];
    const totals = (await sql`
      SELECT count(*)::int AS total FROM blockfall_scores
    `) as Array<{ total: number }>;
    const above = (await sql`
      SELECT count(*)::int AS above FROM blockfall_scores WHERE score > ${score}
    `) as Array<{ above: number }>;

    return {
      entries: rows.map(mapRow),
      total: Number(totals[0]?.total ?? rows.length),
      rank: Number(above[0]?.above ?? 0) + 1,
    };
  });

  if (fromDb) {
    return NextResponse.json(fromDb);
  }

  const entry: ScoreEntry = {
    name,
    score,
    lines,
    level,
    createdAt: new Date().toISOString(),
  };
  const all = sortScores([...readFallback(), entry]);
  writeFallback(all);
  return NextResponse.json({
    entries: all.slice(0, SCORE_LIMIT),
    total: all.length,
    rank: all.filter((item) => item.score > score).length + 1,
  });
}
