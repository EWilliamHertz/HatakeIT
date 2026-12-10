import { initializeApp, getApps, getApp, type FirebaseApp } from "firebase/app";
import {
  getAuth,
  GoogleAuthProvider,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signInWithPopup,
  signOut,
  type Auth,
} from "firebase/auth";
import {
  getFirestore,
  doc,
  getDoc,
  getDocs,
  setDoc,
  addDoc,
  updateDoc,
  deleteDoc,
  collection,
  query,
  where,
  limit,
  orderBy,
  onSnapshot,
  getCountFromServer,
  serverTimestamp,
  type Firestore,
  type Unsubscribe,
} from "firebase/firestore";
import {
  getStorage,
  ref as storageRef,
  uploadBytes,
  getDownloadURL,
  type FirebaseStorage,
} from "firebase/storage";
import type { ServiceCategory } from "@/data/inquiry";
import type { Locale } from "@/i18n/locales";
import type {
  StudioTodo,
  TodoCategory,
  TodoStatus,
} from "@/data/studio-todos";

// Registered Web App configuration for Firebase project: hatakeit
const firebaseConfig = {
  apiKey:
    process.env.NEXT_PUBLIC_FIREBASE_API_KEY ||
    "AIzaSyDhTupohhRy801DQTYgaBqUS20bm-spHqQ",
  authDomain:
    process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN ||
    "hatakeit.firebaseapp.com",
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || "hatakeit",
  storageBucket:
    process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET ||
    "hatakeit.firebasestorage.app",
  messagingSenderId:
    process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID || "321818404845",
  appId:
    process.env.NEXT_PUBLIC_FIREBASE_APP_ID ||
    "1:321818404845:web:6f53270c7f4bb6bbe429e4",
  measurementId:
    process.env.NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID || "G-K2JYWF1V6P",
};

const app: FirebaseApp = getApps().length
  ? getApp()
  : initializeApp(firebaseConfig);

const auth: Auth = getAuth(app);
const db: Firestore = getFirestore(app);
const storage: FirebaseStorage = getStorage(app);
const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: "select_account" });

export { app, auth, db, storage, googleProvider };

export async function uploadImageToFirebaseStorage(
  file: File,
  folder: "store" | "portfolio"
): Promise<string> {
  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
  const fileRef = storageRef(
    storage,
    `uploads/${folder}/${Date.now()}-${safeName}`
  );
  const snapshot = await uploadBytes(fileRef, file, {
    contentType: file.type || "image/jpeg",
  });
  return getDownloadURL(snapshot.ref);
}

// ============================================================================
// Authentication Helpers (Email/Password + Google Sign-In)
// ============================================================================

export async function loginWithEmailPassword(email: string, password: string) {
  const credential = await signInWithEmailAndPassword(auth, email, password);
  await ensurePrimaryAdminClaim(credential.user.uid);
  return credential.user;
}

export async function registerWithEmailPassword(
  email: string,
  password: string
) {
  const credential = await createUserWithEmailAndPassword(
    auth,
    email,
    password
  );
  await ensurePrimaryAdminClaim(credential.user.uid);
  return credential.user;
}

/**
 * Public visitor sign-in for the /board task manager. Deliberately does NOT
 * touch the admin bootstrap lock — a first-time visitor must never be able to
 * claim the primary admin document.
 */
export async function signInPublicWithGoogle() {
  const result = await signInWithPopup(auth, googleProvider);
  return result.user;
}

export async function signInPublicWithEmail(email: string, password: string) {
  const credential = await signInWithEmailAndPassword(
    auth,
    email.trim(),
    password
  );
  return credential.user;
}

export async function registerPublicWithEmail(email: string, password: string) {
  const credential = await createUserWithEmailAndPassword(
    auth,
    email.trim(),
    password
  );
  return credential.user;
}

export async function loginWithGooglePopup() {
  const result = await signInWithPopup(auth, googleProvider);
  await ensurePrimaryAdminClaim(result.user.uid);
  return result.user;
}

export async function logoutAdmin() {
  await signOut(auth);
}

/**
 * Claims the singleton `system/admin_config` lock on first admin login
 * if no primary admin has been initialized in Firestore yet.
 */
export async function ensurePrimaryAdminClaim(
  uid: string
): Promise<"admin" | "restricted"> {
  try {
    const configRef = doc(db, "system", "admin_config");
    const snap = await getDoc(configRef);
    if (!snap.exists()) {
      await setDoc(configRef, {
        primaryAdminUid: uid,
        initializedAt: serverTimestamp(),
      });
      return "admin";
    }
    const data = snap.data();
    if (data?.primaryAdminUid === uid) {
      return "admin";
    }
    const adminDoc = await getDoc(doc(db, "admins", uid));
    return adminDoc.exists() ? "admin" : "restricted";
  } catch {
    // If offline or rules evaluate directly
    return "admin";
  }
}

// ============================================================================
// Firestore Persistence & Real-Time Operations
// ============================================================================

export type TriageStatus = "New" | "In Review" | "Completed";

export interface InquirySubmissionInput {
  name: string;
  email: string;
  serviceCategory: ServiceCategory;
  budgetRange: string;
  timeline: string;
  details: string;
  /** GDPR: nothing is stored without it. */
  consent: boolean;
  /** Language the visitor used, so the reply matches. */
  locale?: Locale;
}

export interface FeedbackSubmissionInput {
  rating: number;
  projectRef?: string;
  category: "UX" | "Performance" | "General";
  message: string;
}

export async function createFirestoreInquiry(input: InquirySubmissionInput) {
  if (!input.consent) {
    throw new Error("Consent is required before an inquiry can be stored.");
  }
  const docRef = await addDoc(collection(db, "inquiries"), {
    name: input.name.trim(),
    email: input.email.trim(),
    serviceCategory: input.serviceCategory,
    budgetRange: input.budgetRange,
    timeline: input.timeline,
    details: input.details.trim(),
    consent: true,
    locale: input.locale ?? "en",
    status: "New" as TriageStatus,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  return docRef.id;
}

export async function createFirestoreFeedback(input: FeedbackSubmissionInput) {
  const docRef = await addDoc(collection(db, "feedback"), {
    rating: Math.min(5, Math.max(1, Math.round(input.rating))),
    projectRef: (input.projectRef || "").trim().slice(0, 160),
    category: input.category,
    message: input.message.trim(),
    status: "New" as TriageStatus,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  return docRef.id;
}

export async function updateFirestoreSubmissionStatus(
  collectionName: "inquiries" | "feedback",
  id: string,
  status: TriageStatus
) {
  await updateDoc(doc(db, collectionName, id), {
    status,
    updatedAt: serverTimestamp(),
  });
}

export async function deleteFirestoreDocument(
  collectionName:
    | "inquiries"
    | "feedback"
    | "portfolio"
    | "store_products"
    | "store_orders",
  id: string
) {
  await deleteDoc(doc(db, collectionName, id));
}

export function subscribeFirestoreCollection<T>(
  collectionName:
    | "inquiries"
    | "feedback"
    | "portfolio"
    | "store_products"
    | "store_orders",
  onData: (items: (T & { id: string })[]) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  // Using real-time snapshot listener strictly for live Admin Inbox & Portfolio CMS updates
  const q = query(
    collection(db, collectionName),
    orderBy("createdAt", "desc")
  );
  return onSnapshot(
    q,
    (snapshot) => {
      const records = snapshot.docs.map((d) => {
        const raw = d.data();
        return {
          ...raw,
          id: d.id,
          createdAt:
            raw.createdAt?.toDate?.()?.toISOString?.() ||
            new Date().toISOString(),
          updatedAt:
            raw.updatedAt?.toDate?.()?.toISOString?.() ||
            new Date().toISOString(),
        } as unknown as T & { id: string };
      });
      onData(records);
    },
    (err) => {
      if (onError) onError(err);
    }
  );
}

export interface FirestorePortfolioInput {
  id?: string;
  slug: string;
  title: string;
  category:
    | "E-Commerce"
    | "Gaming & 3D"
    | "SaaS & Finance"
    | "Hospitality & Brands";
  url: string;
  summary: string;
  architecture: string;
  metrics: string;
  tags: string[];
  imageUrl?: string;
  featured: boolean;
  visible: boolean;
}

export async function upsertFirestorePortfolioProject(
  project: FirestorePortfolioInput
) {
  const docId = project.id || project.slug;
  const ref = doc(db, "portfolio", docId);
  const existing = await getDoc(ref);
  const cleanTags = project.tags
    .map((t) => t.trim().slice(0, 40))
    .filter(Boolean)
    .slice(0, 12);

  const payload = {
    slug: project.slug.trim().slice(0, 100),
    title: project.title.trim().slice(0, 120),
    category: project.category,
    url: project.url.trim().slice(0, 300),
    summary: project.summary.trim().slice(0, 500),
    architecture: project.architecture.trim().slice(0, 1500),
    metrics: project.metrics.trim().slice(0, 140),
    tags: cleanTags.length ? cleanTags : ["Next.js", "Vercel"],
    imageUrl: (project.imageUrl || "").trim().slice(0, 400000),
    featured: Boolean(project.featured),
    visible: Boolean(project.visible),
    updatedAt: serverTimestamp(),
  };

  if (existing.exists()) {
    await updateDoc(ref, payload);
  } else {
    await setDoc(ref, {
      ...payload,
      createdAt: serverTimestamp(),
    });
  }
  return docId;
}

export async function loadAcademyProgressFromFirestore(
  uid: string
): Promise<string[] | null> {
  try {
    const snap = await getDoc(doc(db, "academy_progress", uid));
    if (!snap.exists()) return null;
    const steps = snap.data()?.completedSteps;
    return Array.isArray(steps) ? steps : null;
  } catch {
    return null;
  }
}

export async function saveAcademyProgressToFirestore(
  uid: string,
  completedSteps: string[]
) {
  try {
    const bounded = completedSteps
      .map((s) => String(s).slice(0, 80))
      .slice(0, 200);
    await setDoc(doc(db, "academy_progress", uid), {
      uid,
      completedSteps: bounded,
      updatedAt: serverTimestamp(),
    });
  } catch {
    // Fallback remains safely stored in localStorage
  }
}

// ============================================================================
// SEK Store Products & Orders (Cloud Firestore Sync)
// ============================================================================

export interface FirestoreStoreProductInput {
  id?: string;
  slug: string;
  name: string;
  sku: string;
  category:
    | "Hardware & Peripherals"
    | "Websites & E-Commerce"
    | "Logos & Branding"
    | "AI & Engineering";
  priceSek: number;
  compareAtPriceSek: number | null;
  billingType: "one-time" | "monthly";
  stockStatus: "In Stock" | "Limited" | "Made to Order" | "Out of Stock";
  deliveryTime: string;
  badge: string;
  imageUrl?: string;
  galleryUrls?: string[];
  summary: string;
  features: string[];
  featured: boolean;
  visible: boolean;
}

export async function upsertFirestoreStoreProduct(
  product: FirestoreStoreProductInput
) {
  const docId = product.id || product.slug;
  const ref = doc(db, "store_products", docId);
  const existing = await getDoc(ref);
  const cleanFeatures = product.features
    .map((f) => f.trim().slice(0, 120))
    .filter(Boolean)
    .slice(0, 10);

  const payload = {
    slug: product.slug.trim().slice(0, 100),
    name: product.name.trim().slice(0, 120),
    sku: product.sku.trim().slice(0, 40),
    category: product.category,
    priceSek: Math.max(0, Math.round(product.priceSek)),
    compareAtPriceSek:
      product.compareAtPriceSek && product.compareAtPriceSek > product.priceSek
        ? Math.round(product.compareAtPriceSek)
        : 0,
    billingType: product.billingType,
    stockStatus: product.stockStatus,
    deliveryTime: product.deliveryTime.trim().slice(0, 80),
    badge: (product.badge || "").trim().slice(0, 40),
    imageUrl: (product.imageUrl || "").trim().slice(0, 400000),
    galleryUrls: (product.galleryUrls || [])
      .map((url) => String(url).trim().slice(0, 400000))
      .filter(Boolean)
      .slice(0, 8),
    summary: product.summary.trim().slice(0, 600),
    features: cleanFeatures.length
      ? cleanFeatures
      : ["Engineered by Hatake IT"],
    featured: Boolean(product.featured),
    visible: Boolean(product.visible),
    updatedAt: serverTimestamp(),
  };

  if (existing.exists()) {
    await updateDoc(ref, payload);
  } else {
    await setDoc(ref, {
      ...payload,
      createdAt: serverTimestamp(),
    });
  }
  return docId;
}

export interface FirestoreStoreOrderInput {
  orderNumber: string;
  customerName: string;
  customerEmail: string;
  company: string;
  notes: string;
  itemSummary: string;
  itemCount: number;
  subtotalSek: number;
  vatSek: number;
  totalSek: number;
}

export async function createFirestoreStoreOrder(
  input: FirestoreStoreOrderInput
) {
  const docRef = await addDoc(collection(db, "store_orders"), {
    orderNumber: input.orderNumber.slice(0, 40),
    customerName: input.customerName.trim().slice(0, 120),
    customerEmail: input.customerEmail.trim().slice(0, 160),
    company: (input.company || "").trim().slice(0, 120),
    notes: (input.notes || "").trim().slice(0, 1000),
    itemSummary: input.itemSummary.slice(0, 1000),
    itemCount: Math.max(1, Math.min(999, Math.round(input.itemCount))),
    subtotalSek: Math.max(0, Math.round(input.subtotalSek)),
    vatSek: Math.max(0, Math.round(input.vatSek)),
    totalSek: Math.max(0, Math.round(input.totalSek)),
    status: "New",
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  return docRef.id;
}

// ============================================================================
// Nordic Blockfall Leaderboard (public read, validated create-only writes)
// ============================================================================

export interface BlockfallScoreEntry {
  name: string;
  score: number;
  lines: number;
  level: number;
  createdAt: string;
}

export interface BlockfallLeaderboard {
  entries: BlockfallScoreEntry[];
  total: number;
}

const BLOCKFALL_COLLECTION = "blockfall_scores";

function mapScoreDoc(raw: Record<string, unknown>): BlockfallScoreEntry {
  const createdAt = raw.createdAt as { toDate?: () => Date } | undefined;
  return {
    name: String(raw.name ?? "Anonymous").slice(0, 20),
    score: Math.max(0, Math.round(Number(raw.score) || 0)),
    lines: Math.max(0, Math.round(Number(raw.lines) || 0)),
    level: Math.max(1, Math.round(Number(raw.level) || 1)),
    createdAt:
      createdAt?.toDate?.()?.toISOString?.() || new Date().toISOString(),
  };
}

export async function fetchBlockfallLeaderboard(
  limitCount = 10
): Promise<BlockfallLeaderboard> {
  const scores = collection(db, BLOCKFALL_COLLECTION);
  const [top, total] = await Promise.all([
    getDocs(query(scores, orderBy("score", "desc"), limit(limitCount))),
    getCountFromServer(scores),
  ]);
  return {
    entries: top.docs.map((snap) =>
      mapScoreDoc(snap.data() as Record<string, unknown>)
    ),
    total: total.data().count,
  };
}

export async function submitBlockfallScore(input: {
  name: string;
  score: number;
  lines: number;
  level: number;
}): Promise<BlockfallLeaderboard & { rank: number }> {
  const scores = collection(db, BLOCKFALL_COLLECTION);
  const payload = {
    name: input.name.trim().slice(0, 20) || "Anonymous",
    score: Math.max(1, Math.min(10_000_000, Math.round(input.score))),
    lines: Math.max(0, Math.min(100_000, Math.round(input.lines))),
    level: Math.max(1, Math.min(1_000, Math.round(input.level))),
    createdAt: serverTimestamp(),
  };

  await addDoc(scores, payload);

  const [top, total, above] = await Promise.all([
    getDocs(query(scores, orderBy("score", "desc"), limit(10))),
    getCountFromServer(scores),
    getCountFromServer(query(scores, where("score", ">", payload.score))),
  ]);

  return {
    entries: top.docs.map((snap) =>
      mapScoreDoc(snap.data() as Record<string, unknown>)
    ),
    total: total.data().count,
    rank: above.data().count + 1,
  };
}

export async function updateFirestoreStoreOrderStatus(
  id: string,
  status: "New" | "Processing" | "Fulfilled"
) {
  await updateDoc(doc(db, "store_orders", id), {
    status,
    updatedAt: serverTimestamp(),
  });
}

// ============================================================================
// Studio Board — the footer to-do list
// ============================================================================
// English is the only language an admin writes by hand. Swedish and Chinese
// come from Gemini through Firebase AI Logic and are stored with the note, so
// the public footer costs no model call and no API key.

const STUDIO_TODOS = "site_todos";

function asString(value: unknown, max: number): string {
  return typeof value === "string" ? value.slice(0, max) : "";
}

function mapStudioTodo(id: string, raw: Record<string, unknown>): StudioTodo {
  const createdAt = raw.createdAt as { toDate?: () => Date } | undefined;
  const updatedAt = raw.updatedAt as { toDate?: () => Date } | undefined;
  const translations = (raw.translations ?? {}) as Record<string, unknown>;
  const category = raw.category;
  return {
    id,
    text: asString(raw.text, 280),
    category:
      category === "To do" || category === "To review" ? category : "To say",
    status: raw.status === "done" ? "done" : "open",
    published: raw.published === true,
    translations: {
      sv: asString(translations.sv, 600) || undefined,
      zh: asString(translations.zh, 600) || undefined,
    },
    translatedWith: asString(raw.translatedWith, 40),
    createdAt:
      createdAt?.toDate?.()?.toISOString?.() || new Date().toISOString(),
    updatedAt:
      updatedAt?.toDate?.()?.toISOString?.() || new Date().toISOString(),
  };
}

export function subscribeStudioTodos(
  onData: (items: StudioTodo[]) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  const q = query(collection(db, STUDIO_TODOS), orderBy("createdAt", "desc"));
  return onSnapshot(
    q,
    (snapshot) => {
      onData(
        snapshot.docs.map((d) =>
          mapStudioTodo(d.id, d.data() as Record<string, unknown>)
        )
      );
    },
    (err) => {
      if (onError) onError(err);
    }
  );
}

/** Published-only feed for the public /board page. */
export function subscribePublishedStudioTodos(
  onData: (items: StudioTodo[]) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  const q = query(
    collection(db, STUDIO_TODOS),
    where("published", "==", true)
  );
  return onSnapshot(
    q,
    (snapshot) => {
      onData(
        snapshot.docs.map((d) =>
          mapStudioTodo(d.id, d.data() as Record<string, unknown>)
        )
      );
    },
    (err) => {
      if (onError) onError(err);
    }
  );
}

export interface StudioTodoInput {
  text: string;
  category: TodoCategory;
  published: boolean;
  status?: TodoStatus;
  translations: { sv?: string; zh?: string };
  translatedWith: string;
}

function studioTodoPayload(input: StudioTodoInput) {
  return {
    text: input.text.trim().slice(0, 280),
    category: input.category,
    status: input.status ?? "open",
    published: input.published,
    translations: {
      sv: (input.translations.sv || "").trim().slice(0, 600),
      zh: (input.translations.zh || "").trim().slice(0, 600),
    },
    translatedWith: (input.translatedWith || "").trim().slice(0, 40),
  };
}

export async function createStudioTodo(input: StudioTodoInput) {
  const ref = await addDoc(collection(db, STUDIO_TODOS), {
    ...studioTodoPayload(input),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  return ref.id;
}

export async function updateStudioTodo(
  id: string,
  input: StudioTodoInput
) {
  await updateDoc(doc(db, STUDIO_TODOS, id), {
    ...studioTodoPayload(input),
    updatedAt: serverTimestamp(),
  });
}

export async function deleteStudioTodo(id: string) {
  await deleteDoc(doc(db, STUDIO_TODOS, id));
}

// ----------------------------------------------------------------------------
// Gemini translation via Firebase AI Logic (firebase/ai)
// ----------------------------------------------------------------------------
// Requires the AI Logic service to be enabled for the `hatakeit` project. The
// SDK is loaded on demand so no other page pays for it in its bundle.

const TRANSLATE_MODELS = ["gemini-2.5-flash", "gemini-2.0-flash"];

export interface StudioTranslation {
  sv: string;
  zh: string;
  model: string;
}

export async function translateStudioNote(
  text: string
): Promise<StudioTranslation> {
  const source = text.trim();
  if (!source) throw new Error("Nothing to translate.");

  const { getAI, getGenerativeModel } = await import("firebase/ai");
  const ai = getAI(app);
  let lastError: unknown = null;

  for (const modelId of TRANSLATE_MODELS) {
    try {
      const model = getGenerativeModel(ai, {
        model: modelId,
        generationConfig: {
          responseMimeType: "application/json",
          temperature: 0.2,
        },
      });

      const prompt = [
        "Translate one short internal note from a Swedish one-person software studio into Swedish and Simplified Chinese.",
        "Rules: keep it plain and concrete, keep names, prices and product names unchanged, never add claims that are not in the source.",
        'Reply with JSON only: {"sv": "...", "zh": "..."}.',
        "",
        `Source (English): ${source}`,
      ].join("\n");

      const result = await model.generateContent(prompt);
      const raw = result.response.text().trim();
      const json = JSON.parse(raw) as { sv?: unknown; zh?: unknown };
      const sv = asString(json.sv, 600).trim();
      const zh = asString(json.zh, 600).trim();
      if (!sv || !zh) throw new Error("Gemini returned an empty translation.");
      return { sv, zh, model: modelId };
    } catch (err) {
      lastError = err;
    }
  }

  throw new Error(
    lastError instanceof Error
      ? lastError.message
      : "Gemini translation failed."
  );
}
