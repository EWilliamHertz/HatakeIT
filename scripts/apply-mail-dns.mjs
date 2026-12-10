#!/usr/bin/env node
/**
 * Apply the Hatake IT mail DNS records to the OVHcloud zone, idempotently.
 *
 *   node scripts/apply-mail-dns.mjs                 # dry run, prints the plan
 *   node scripts/apply-mail-dns.mjs --apply         # writes to the zone
 *   node scripts/apply-mail-dns.mjs --apply --with-tracking
 *
 * What it manages (Shape A, see message13.txt / message14.txt):
 *   MX   send              10 feedback-smtp.eu-west-1.amazonses.com.
 *   TXT  send              "v=spf1 include:amazonses.com ~all"
 *   TXT  resend._domainkey "p=<RESEND_DKIM_KEY>"
 *   TXT  _dmarc            "v=DMARC1; p=none; rua=...; adkim=r; aspf=r; fo=1"
 *   CNAME links            links1.resend-dns.com.        (only --with-tracking)
 *
 * It never touches the Zoho MX records, the root SPF, the root TXT claims, or
 * any other record in the zone. Existing records that already match are skipped,
 * so the script is safe to run twice.
 *
 * Credentials (OVHcloud Canada):
 *   OVH_APP_KEY  OVH_APP_SECRET  OVH_CONSUMER_KEY
 * Optional:
 *   RESEND_DKIM_KEY  OVH_ZONE (default hatake.it)  OVH_TTL (default 3600)
 *   DMARC_RUA (default mailto:hello@hatake.it)  OVH_ENDPOINT
 */

import { createHash } from "node:crypto";

const API = (process.env.OVH_ENDPOINT ?? "https://ca.api.ovh.com/1.0").replace(/\/+$/, "");
const ZONE = process.env.OVH_ZONE ?? "hatake.it";
const TTL = Number(process.env.OVH_TTL ?? 3600);
const RUA = process.env.DMARC_RUA ?? "mailto:hello@hatake.it";
const APPLY = process.argv.includes("--apply");
const WITH_TRACKING = process.argv.includes("--with-tracking");

const APP_KEY = process.env.OVH_APP_KEY;
const APP_SECRET = process.env.OVH_APP_SECRET;
const CONSUMER_KEY = process.env.OVH_CONSUMER_KEY;
const HAS_CREDS = Boolean(APP_KEY && APP_SECRET && CONSUMER_KEY);

const quote = (value) => `"${value}"`;
const bare = (value) => String(value).trim().replace(/^"|"$/g, "").replace(/\.$/, "").toLowerCase();

let timeDelta = 0;

async function serverTime() {
  const res = await fetch(`${API}/auth/time`);
  if (!res.ok) throw new Error(`GET /auth/time -> ${res.status}`);
  return Number(await res.text());
}

async function ovh(method, path, body) {
  const payload = body === undefined ? "" : JSON.stringify(body);
  const timestamp = Math.floor(Date.now() / 1000) + timeDelta;
  const signature =
    "$1$" +
    createHash("sha1")
      .update([APP_SECRET, CONSUMER_KEY, method, `${API}${path}`, payload, timestamp].join("+"))
      .digest("hex");

  const headers = {
    Accept: "application/json",
    "X-Ovh-Application": APP_KEY,
    "X-Ovh-Consumer": CONSUMER_KEY,
    "X-Ovh-Timestamp": String(timestamp),
    "X-Ovh-Signature": signature,
  };
  if (payload) headers["Content-Type"] = "application/json;charset=utf-8";

  const res = await fetch(`${API}${path}`, {
    method,
    headers,
    body: payload || undefined,
  });
  const text = await res.text();
  let data = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = text;
  }
  if (!res.ok) {
    const detail = typeof data === "string" ? data : data?.message ?? JSON.stringify(data);
    throw new Error(`${method} ${path} -> ${res.status} ${detail}`);
  }
  return data;
}

const dkimKey = (() => {
  const raw = process.env.RESEND_DKIM_KEY?.trim();
  if (!raw) return null;
  const stripped = raw.replace(/^"|"$/g, "");
  return stripped.startsWith("p=") ? stripped : `p=${stripped}`;
})();

const desired = [
  {
    label: "Resend bounce / return-path MX",
    fieldType: "MX",
    subDomain: "send",
    target: "feedback-smtp.eu-west-1.amazonses.com.",
    priority: 10,
  },
  {
    label: "Resend SPF (send subdomain only)",
    fieldType: "TXT",
    subDomain: "send",
    target: quote("v=spf1 include:amazonses.com ~all"),
  },
  {
    label: "DMARC (updates the existing record, never adds a second)",
    fieldType: "TXT",
    subDomain: "_dmarc",
    target: quote(`v=DMARC1; p=none; rua=${RUA}; adkim=r; aspf=r; fo=1`),
  },
];

if (dkimKey) {
  desired.splice(2, 0, {
    label: "Resend DKIM signing key",
    fieldType: "TXT",
    subDomain: "resend._domainkey",
    target: quote(dkimKey),
  });
}

if (WITH_TRACKING) {
  desired.push({
    label: "Resend click/open tracking",
    fieldType: "CNAME",
    subDomain: "links",
    target: "links1.resend-dns.com.",
  });
}

function sameTarget(existing, wanted) {
  if (wanted.fieldType === "MX" || wanted.fieldType === "CNAME") {
    return bare(existing.target) === bare(wanted.target);
  }
  return String(existing.target ?? "").replace(/\s+/g, "") === String(wanted.target).replace(/\s+/g, "");
}

async function existingRecords(record) {
  const qs = new URLSearchParams({ fieldType: record.fieldType, subDomain: record.subDomain });
  const ids = await ovh("GET", `/domain/zone/${ZONE}/record?${qs}`);
  return Promise.all(ids.map((id) => ovh("GET", `/domain/zone/${ZONE}/record/${id}`)));
}

async function main() {
  console.log(`Zone : ${ZONE}  (${API})`);
  console.log(`Mode : ${APPLY ? "APPLY - writes to the live zone" : "DRY RUN - nothing is written"}`);
  console.log("");

  if (!dkimKey) {
    console.log("! RESEND_DKIM_KEY is empty: the DKIM record is skipped.");
    console.log("  Add the domain in Resend, copy the TXT value from its Records tab,");
    console.log("  then re-run with RESEND_DKIM_KEY='p=...'.");
    console.log("");
  }

  if (!HAS_CREDS) {
    console.log("No OVH credentials in the environment, so live state cannot be read.");
    console.log("Plan that --apply would carry out:\n");
    for (const r of desired) {
      const prio = r.priority === undefined ? "" : ` priority=${r.priority}`;
      console.log(`  ${r.fieldType.padEnd(5)} ${r.subDomain.padEnd(18)} ${r.target}${prio}`);
    }
    console.log("\nSet OVH_APP_KEY, OVH_APP_SECRET and OVH_CONSUMER_KEY, then re-run.");
    process.exit(APPLY ? 1 : 0);
  }

  timeDelta = (await serverTime()) - Math.floor(Date.now() / 1000);

  let changed = 0;
  for (const record of desired) {
    const found = await existingRecords(record);
    const matching = found.find((r) => sameTarget(r, record));

    if (matching) {
      console.log(`= ${record.label}: already correct (id ${matching.id})`);
      continue;
    }

    if (found.length > 1) {
      console.log(`! ${record.label}: ${found.length} records at ${record.fieldType} ${record.subDomain}.`);
      if (record.subDomain === "resend._domainkey") {
        throw new Error(
          "More than one resend._domainkey record breaks DKIM. Delete the extras in the OVH panel, then re-run.",
        );
      }
    }

    if (found.length === 1) {
      const [current] = found;
      console.log(`~ ${record.label}: updating id ${current.id}`);
      console.log(`    ${current.target}  ->  ${record.target}`);
      if (APPLY) {
        await ovh("PUT", `/domain/zone/${ZONE}/record/${current.id}`, {
          target: record.target,
          ttl: TTL,
          ...(record.priority === undefined ? {} : { priority: record.priority }),
        });
      }
      changed += 1;
      continue;
    }

    console.log(`+ ${record.label}: creating ${record.fieldType} ${record.subDomain}`);
    console.log(`    ${record.target}${record.priority === undefined ? "" : `  priority=${record.priority}`}`);
    if (APPLY) {
      try {
        await ovh("POST", `/domain/zone/${ZONE}/record`, {
          fieldType: record.fieldType,
          subDomain: record.subDomain,
          target: record.target,
          ttl: TTL,
          ...(record.priority === undefined ? {} : { priority: record.priority }),
        });
      } catch (error) {
        if (record.fieldType === "TXT" && record.target.length > 255) {
          throw new Error(
            `${error.message}\nThe value is ${record.target.length} characters and OVH rejected it. ` +
              `Do not split it into two TXT records. Paste this one line in the zone text editor ` +
              `(Domain names > ${ZONE} > DNS zone > text mode) instead:\n` +
              `    ${record.subDomain} ${TTL} IN ${record.fieldType} ${record.target}`,
          );
        }
        throw error;
      }
    }
    changed += 1;
  }

  if (!changed) {
    console.log("\nZone already matches. Nothing to do.");
    return;
  }

  if (!APPLY) {
    console.log(`\nDry run: ${changed} change(s) would be applied. Re-run with --apply to write them.`);
    return;
  }

  await ovh("POST", `/domain/zone/${ZONE}/refresh`);
  console.log(`\nApplied ${changed} change(s) and refreshed the zone.`);
  console.log("Propagation is typically under 30 minutes. Verify with:");
  console.log(`  dig +short MX  send.${ZONE}`);
  console.log(`  dig +short TXT send.${ZONE}`);
  console.log(`  dig +short TXT resend._domainkey.${ZONE}`);
  console.log(`  dig +short TXT _dmarc.${ZONE}`);
}

main().catch((error) => {
  console.error(`\nFailed: ${error.message}`);
  process.exit(1);
});
