/**
 * Captures a multi-shot gallery for every live project in the portfolio:
 * the hero, the middle of the page, the lower page and the 390px mobile
 * layout, plus a short scrolling GIF loop for the interactive / game builds.
 *
 *   npm run capture:gallery
 *   npm run capture:gallery -- --only=glimmerfall-tcg
 *   npm run capture:gallery -- --no-gif
 *
 * Output:
 *   public/images/portfolio/<slug>/gallery-01.png ... gallery-04.png
 *   public/images/portfolio/<slug>/mobile.png
 *   public/images/portfolio/<slug>/loop.gif          (game builds only)
 *   src/data/portfolio-galleries.ts                  generated map consumed by the UI
 *
 * Dependencies are dev-only: playwright, pngjs, gifenc.
 */

import fs from "node:fs/promises";
import path from "node:path";
import { chromium } from "playwright";
// Both are CommonJS packages: import the default export and pull the named
// helpers off it, which works on Node 18+ regardless of the package's mode.
import pngjs from "pngjs";
import gifenc from "gifenc";

const { PNG } = pngjs;
const { GIFEncoder, quantize, applyPalette } = gifenc;

const ROOT = process.env.PROJECT_ROOT || process.cwd();
const DATA_FILE = path.join(ROOT, "src/data/portfolio.ts");
const OUT_ROOT = path.join(ROOT, "public/images/portfolio");
const GALLERY_FILE = path.join(ROOT, "src/data/portfolio-galleries.ts");

const args = process.argv.slice(2);
const ONLY = (args.find((a) => a.startsWith("--only=")) || "").split("=")[1];
const WITH_GIF = !args.includes("--no-gif");
const CONCURRENCY = 3;

const DESKTOP = { width: 1440, height: 900 };
const MOBILE = { width: 390, height: 844 };
const GIF_WIDTH = 720;
const GIF_FRAMES = 14;
const GIF_DELAY_MS = 110;

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/** Captions are derived from the shot's position, so rebuilding from disk works. */
const CAPTIONS = {
  1: "Hero — the first screen a visitor lands on",
  2: "Mid-page — the section that does the selling",
  3: "Lower page — detail, proof and calls to action",
  loop: "Live loop — scrolling through the running build",
  mobile: "390px mobile layout",
};

/**
 * Cookie banners sit on top of the hero on most of these sites. Dismissing
 * them is best-effort: a page without one just carries on unchanged.
 */
async function dismissConsent(page) {
  const candidates = page.locator(
    'button:has-text("Accept All"), button:has-text("Accept all"), button:has-text("Godkänn alla"), button:has-text("Acceptera alla"), button:has-text("Acceptera"), button:has-text("Allow all")'
  );
  const count = await candidates.count().catch(() => 0);
  for (let index = 0; index < Math.min(count, 4); index += 1) {
    const button = candidates.nth(index);
    try {
      if (await button.isVisible()) {
        await button.click({ timeout: 1500 });
        await sleep(700);
        return;
      }
    } catch {
      // Try the next candidate.
    }
  }
}

/** Reads slug + category + url for each project object in the data file. */
async function readProjects() {
  const source = await fs.readFile(DATA_FILE, "utf8");
  const chunks = source.split(/\n {2}\{\n {4}id: "/).slice(1);
  const projects = [];
  for (const chunk of chunks) {
    const slug = /slug:\s*"([^"]+)"/.exec(chunk)?.[1];
    const category = /category:\s*"([^"]+)"/.exec(chunk)?.[1];
    const url = /url:\s*"(https?:\/\/[^"]+)"/.exec(chunk)?.[1];
    const title = /title:\s*"([^"]+)"/.exec(chunk)?.[1];
    if (slug && url) projects.push({ slug, category, url, title });
  }
  return projects;
}

/** Nearest-neighbour downscale — cheap and dependency-free. */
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

/** Scrolls to a fraction of the document and lets lazy content settle. */
async function scrollToFraction(page, fraction) {
  await page.evaluate((ratio) => {
    const max =
      document.documentElement.scrollHeight - window.innerHeight;
    window.scrollTo({ top: Math.max(0, max * ratio), behavior: "instant" });
  }, fraction);
  await sleep(900);
}

async function capture(browser, project) {
  const dir = path.join(OUT_ROOT, project.slug);
  await fs.mkdir(dir, { recursive: true });

  // Drop the previous run's shots for this slug, so a page that got shorter
  // never keeps a stale gallery-02.png that no longer exists.
  for (const name of ["gallery-01.png", "gallery-02.png", "gallery-03.png", "mobile.png", "loop.gif"]) {
    await fs.rm(path.join(dir, name), { force: true });
  }

  const context = await browser.newContext({
    viewport: DESKTOP,
    deviceScaleFactor: 1,
    colorScheme: "dark",
    reducedMotion: "reduce",
    userAgent:
      "Mozilla/5.0 (compatible; HatakeITCapture/1.1; +https://hatake.it) Playwright",
  });
  const page = await context.newPage();
  page.setDefaultTimeout(30_000);

  await page.goto(project.url, { waitUntil: "domcontentloaded", timeout: 45_000 });
  await page.waitForLoadState("networkidle").catch(() => {});
  await sleep(2200);
  await dismissConsent(page);

  const photos = [];

  // 1 — hero
  await scrollToFraction(page, 0);
  await page.screenshot({ path: path.join(dir, "gallery-01.png") });
  photos.push({
    src: `/images/portfolio/${project.slug}/gallery-01.png`,
    caption: "Hero — the first screen a visitor lands on",
  });

  const pageHeight = await page.evaluate(
    () => document.documentElement.scrollHeight
  );
  const tall = pageHeight > DESKTOP.height * 1.5;

  // 2 & 3 — middle and lower page, only when there is something down there
  if (tall) {
    await scrollToFraction(page, 0.45);
    await page.screenshot({ path: path.join(dir, "gallery-02.png") });
    photos.push({
      src: `/images/portfolio/${project.slug}/gallery-02.png`,
      caption: "Mid-page — the section that does the selling",
    });

    await scrollToFraction(page, 0.85);
    await page.screenshot({ path: path.join(dir, "gallery-03.png") });
    photos.push({
      src: `/images/portfolio/${project.slug}/gallery-03.png`,
      caption: "Lower page — detail, proof and calls to action",
    });
  }

  // GIF loop — games and 3D builds only, a still cannot show those
  const isInteractive =
    project.category === "Gaming & 3D" ||
    /glimmerfall/i.test(project.url);
  if (WITH_GIF && isInteractive) {
    await scrollToFraction(page, 0);
    const frames = [];
    for (let i = 0; i < GIF_FRAMES; i += 1) {
      frames.push(await page.screenshot());
      await page.evaluate(() => window.scrollBy({ top: 240, behavior: "instant" }));
      await sleep(140);
    }
    await scrollToFraction(page, 0);
    await writeGif(frames, path.join(dir, "loop.gif"));
    photos.push({
      src: `/images/portfolio/${project.slug}/loop.gif`,
      caption: "Live loop — scrolling through the running build",
    });
  }

  // 4 — mobile layout
  await page.setViewportSize(MOBILE);
  await scrollToFraction(page, 0);
  await sleep(1200);
  await page.screenshot({ path: path.join(dir, "mobile.png") });
  photos.push({
    src: `/images/portfolio/${project.slug}/mobile.png`,
    caption: "390px mobile layout",
  });

  await context.close();
  return photos;
}

async function main() {
  const all = await readProjects();
  const projects = ONLY ? all.filter((p) => p.slug === ONLY) : all;
  if (projects.length === 0) {
    console.error(`No projects found${ONLY ? ` for slug "${ONLY}"` : ""}.`);
    process.exit(1);
  }

  console.log(`Capturing galleries for ${projects.length} deployment(s)…`);
  const browser = await chromium.launch();
  const captured = new Map();

  // Small worker pool: several sites at once without hammering anyone.
  let cursor = 0;
  async function worker() {
    while (cursor < projects.length) {
      const project = projects[cursor];
      cursor += 1;
      try {
        const photos = await capture(browser, project);
        captured.set(project.slug, photos);
        console.log(`  ✓ ${project.slug}  (${photos.length} shots)`);
      } catch (error) {
        console.warn(`  ✗ ${project.slug} — ${error.message}`);
      }
    }
  }
  await Promise.all(
    Array.from({ length: Math.min(CONCURRENCY, projects.length) }, worker)
  );

  await browser.close();

  // Merge with whatever is already on disk, so a partial re-run (`--only=…`)
  // refreshes one gallery without wiping the other twenty-four.
  const slugDirs = await fs
    .readdir(OUT_ROOT, { withFileTypes: true })
    .catch(() => []);
  for (const entry of slugDirs) {
    if (!entry.isDirectory() || captured.has(entry.name)) continue;
    const files = await fs
      .readdir(path.join(OUT_ROOT, entry.name))
      .catch(() => []);
    const photos = [];
    for (const n of [1, 2, 3]) {
      const name = `gallery-0${n}.png`;
      if (files.includes(name)) {
        photos.push({
          src: `/images/portfolio/${entry.name}/${name}`,
          caption: CAPTIONS[n],
        });
      }
    }
    if (files.includes("loop.gif")) {
      photos.push({
        src: `/images/portfolio/${entry.name}/loop.gif`,
        caption: CAPTIONS.loop,
      });
    }
    if (files.includes("mobile.png")) {
      photos.push({
        src: `/images/portfolio/${entry.name}/mobile.png`,
        caption: CAPTIONS.mobile,
      });
    }
    if (photos.length > 0) captured.set(entry.name, photos);
  }

  const entries = [...captured.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([slug, photos]) => {
      const rows = photos
        .map(
          (photo) =>
            `      { src: "${photo.src}", caption: ${JSON.stringify(
              photo.caption
            )} },`
        )
        .join("\n");
      return `  "${slug}": [\n${rows}\n  ],`;
    })
    .join("\n");

  await fs.writeFile(
    GALLERY_FILE,
    `// Generated by \`npm run capture:gallery\`. Do not edit by hand.
//
// Screenshots of several parts of each live deployment, captured from the
// running site, plus a GIF loop for the interactive builds. Consumed by the
// gallery modal on /portfolio ahead of any hand-curated art.
import type { PortfolioGalleryImage } from "./portfolio";

export const PORTFOLIO_GALLERIES: Record<string, PortfolioGalleryImage[]> = {
${entries}
};
`,
    "utf8"
  );

  console.log(
    `\nDone. ${captured.size}/${projects.length} galleries written to src/data/portfolio-galleries.ts`
  );
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
