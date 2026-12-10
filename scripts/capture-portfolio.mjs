/**
 * Captures a cover screenshot (and optionally a short looping GIF) for every
 * live project in the portfolio, using headless Chromium.
 *
 * Runs on GitHub Actions — no screen recorder and no local browser needed.
 *
 *   npm run capture:portfolio          # screenshots only
 *   npm run capture:portfolio -- --gif # screenshots + one GIF loop each
 *   npm run capture:portfolio -- --only=glimmerfall-tcg
 *
 * Output:
 *   public/images/portfolio/<slug>/cover.png   1440x900  (16:10 card cover)
 *   public/images/portfolio/<slug>/mobile.png   390x844  (mobile proof)
 *   public/images/portfolio/<slug>/loop.gif      800px, ~10fps
 *   src/data/portfolio-covers.ts               generated map consumed by the UI
 *
 * Dependencies are dev-only: playwright, pngjs, gifenc.
 */

import fs from "node:fs/promises";
import path from "node:path";
import { chromium } from "playwright";
import { PNG } from "pngjs";
import { GIFEncoder, quantize, applyPalette } from "gifenc";

const ROOT = process.cwd();
const DATA_FILE = path.join(ROOT, "src/data/portfolio.ts");
const OUT_ROOT = path.join(ROOT, "public/images/portfolio");
const COVERS_FILE = path.join(ROOT, "src/data/portfolio-covers.ts");

const args = process.argv.slice(2);
const WITH_GIF = args.includes("--gif");
const ONLY = (args.find((a) => a.startsWith("--only=")) || "").split("=")[1];

const GIF_WIDTH = 800;
const GIF_FRAMES = 18;
const GIF_DELAY_MS = 90;

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/** Reads slug + url pairs straight from the portfolio data file. */
async function readProjects() {
  const source = await fs.readFile(DATA_FILE, "utf8");
  const projects = [];
  const pattern = /id:\s*"([^"]+)"[\s\S]*?url:\s*"(https?:\/\/[^"]+)"/g;
  let match;
  while ((match = pattern.exec(source)) !== null) {
    const [, slug, url] = match;
    if (!/^https?:\/\//.test(url)) continue;
    projects.push({ slug, url });
  }
  return projects;
}

/** Nearest-neighbour downscale to the GIF width — cheap and dependency-free. */
function downscaleRgba(png, targetWidth) {
  const ratio = targetWidth / png.width;
  const width = Math.round(png.width * ratio);
  const height = Math.round(png.height * ratio);
  const out = new Uint8ClampedArray(width * height * 4);
  for (let y = 0; y < height; y += 1) {
    const sourceY = Math.min(png.height - 1, Math.floor(y / ratio));
    for (let x = 0; x < width; x += 1) {
      const sourceX = Math.min(png.width - 1, Math.floor(x / ratio));
      const from = (sourceY * png.width + sourceX) * 4;
      const to = (y * width + x) * 4;
      out[to] = png.data[from];
      out[to + 1] = png.data[from + 1];
      out[to + 2] = png.data[from + 2];
      out[to + 3] = 255;
    }
  }
  return { data: out, width, height };
}

async function writeGif(frames, outPath) {
  if (frames.length === 0) return;
  const first = PNG.sync.read(frames[0]);
  const scaled = downscaleRgba(first, GIF_WIDTH);
  const gif = GIFEncoder();

  for (let index = 0; index < frames.length; index += 1) {
    const png = index === 0 ? first : PNG.sync.read(frames[index]);
    const frame = index === 0 ? scaled : downscaleRgba(png, GIF_WIDTH);
    const palette = quantize(frame.data, 128);
    const indexed = applyPalette(frame.data, palette);
    gif.writeFrame(indexed, frame.width, frame.height, {
      palette,
      delay: GIF_DELAY_MS,
      repeat: 0,
    });
  }

  gif.finish();
  await fs.writeFile(outPath, gif.bytes());
}

async function capture(browser, project) {
  const dir = path.join(OUT_ROOT, project.slug);
  await fs.mkdir(dir, { recursive: true });

  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    deviceScaleFactor: 1,
    colorScheme: "dark",
    reducedMotion: "reduce",
    userAgent:
      "Mozilla/5.0 (compatible; HatakeITCapture/1.0; +https://hatake.it) Playwright",
  });
  const page = await context.newPage();
  page.setDefaultTimeout(30_000);

  await page.goto(project.url, { waitUntil: "domcontentloaded", timeout: 45_000 });
  // Let fonts, hero animation and lazy images settle.
  await page.waitForLoadState("networkidle").catch(() => {});
  await sleep(2000);

  await page.screenshot({
    path: path.join(dir, "cover.png"),
    clip: { x: 0, y: 0, width: 1440, height: 900 },
  });

  await page.setViewportSize({ width: 390, height: 844 });
  await sleep(1200);
  await page.screenshot({ path: path.join(dir, "mobile.png") });

  if (WITH_GIF) {
    await page.setViewportSize({ width: 1440, height: 900 });
    await sleep(800);
    const frames = [];
    for (let i = 0; i < GIF_FRAMES; i += 1) {
      frames.push(
        await page.screenshot({
          clip: { x: 0, y: 0, width: 1440, height: 900 },
        })
      );
      await sleep(120);
    }
    await writeGif(frames, path.join(dir, "loop.gif"));
  }

  await context.close();
}

async function main() {
  const all = await readProjects();
  const projects = ONLY ? all.filter((p) => p.slug === ONLY) : all;
  if (projects.length === 0) {
    console.error(`No projects found${ONLY ? ` for slug "${ONLY}"` : ""}.`);
    process.exit(1);
  }

  console.log(`Capturing ${projects.length} deployment(s)…`);
  const browser = await chromium.launch();
  const results = [];

  for (const project of projects) {
    try {
      await capture(browser, project);
      console.log(`  ✓ ${project.slug}  ${project.url}`);
      results.push({ ...project, failed: false });
    } catch (error) {
      console.warn(`  ✗ ${project.slug}  ${project.url} — ${error.message}`);
      results.push({ ...project, failed: true });
    }
  }

  await browser.close();

  // Merge with existing covers so a single failed capture never blanks the UI.
  const existing = await fs
    .readFile(COVERS_FILE, "utf8")
    .catch(() => "");
  const kept = [...existing.matchAll(/"([^"]+)":\s*"([^"]+)"/g)].map((m) => ({
    slug: m[1],
    file: m[2],
  }));
  const merged = new Map(kept.map((entry) => [entry.slug, entry.file]));
  for (const result of results) {
    if (!result.failed) {
      merged.set(result.slug, `/images/portfolio/${result.slug}/cover.png`);
    }
  }
  const entries = [...merged.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([slug, file]) => `  "${slug}": "${file}",`)
    .join("\n");
  await fs.writeFile(
    COVERS_FILE,
    `// Generated by \`npm run capture:portfolio\`. Do not edit by hand.\n//\n// Maps each portfolio slug to a local cover image captured from its live URL.\nexport const PORTFOLIO_COVERS: Record<string, string> = {\n${entries}\n};\n`,
    "utf8"
  );

  const failed = results.filter((r) => r.failed).length;
  console.log(
    `\nDone. ${results.length - failed} captured, ${failed} failed. Covers written to src/data/portfolio-covers.ts`
  );
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
