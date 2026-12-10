/**
 * Lead analytics.
 *
 * The Firebase web app already carries `measurementId`; nothing was logging to
 * it. These helpers initialise GA4 lazily in the browser and record a single
 * `generate_lead` event, wrapped so analytics can never break a submission.
 */

type AnalyticsInstance = ReturnType<
  typeof import("firebase/analytics").getAnalytics
>;

let analyticsPromise: Promise<AnalyticsInstance | null> | null = null;

async function getAnalyticsInstance(): Promise<AnalyticsInstance | null> {
  if (typeof window === "undefined") return null;

  if (!analyticsPromise) {
    analyticsPromise = (async () => {
      try {
        const { isSupported, getAnalytics } = await import("firebase/analytics");
        if (!(await isSupported())) return null;
        const { app } = await import("@/lib/firebase");
        return getAnalytics(app);
      } catch {
        return null;
      }
    })();
  }

  return analyticsPromise;
}

export type LeadSource = "inquiry" | "feedback" | "investor";

export async function trackLead(
  source: LeadSource,
  detail: Record<string, string | number> = {}
): Promise<void> {
  try {
    const analytics = await getAnalyticsInstance();
    if (!analytics) return;
    const { logEvent } = await import("firebase/analytics");
    logEvent(analytics, "generate_lead", {
      lead_source: source,
      ...detail,
    });
  } catch {
    // Analytics must never surface an error to the person submitting a form.
  }
}
