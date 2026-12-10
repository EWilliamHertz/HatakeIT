import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  serverTimestamp,
  updateDoc,
  where,
  query,
  type Unsubscribe,
} from "firebase/firestore";
import { db } from "./firebase";

/**
 * Private task lists for visitors and their teams.
 *
 * Membership is by email, not uid: an owner can invite someone before that
 * person has ever signed in, and the Firestore rules can check membership
 * straight from the auth token (`email.lower() in memberEmails`). No invite
 * acceptance flow, no Cloud Function, no admin SDK.
 */

export type TaskPriority = "low" | "normal" | "high";
export type TaskKind = "task" | "habit";

export const MAX_MEMBERS = 12;

export interface TaskList {
  id: string;
  name: string;
  ownerEmail: string;
  memberEmails: string[];
  createdAt: string;
  updatedAt: string;
}

export interface ListTask {
  id: string;
  listId: string;
  title: string;
  notes: string;
  done: boolean;
  kind: TaskKind;
  priority: TaskPriority;
  dueDate: string;
  checkins: string[];
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

/**
 * Firestore answers a missing or stale ruleset with the same opaque
 * "Missing or insufficient permissions." That reads like a bug in the page, so
 * name the likely cause once, in one place.
 */
export function describeListError(err: unknown): string {
  const message =
    err instanceof Error ? err.message : "Could not reach the database.";
  if (/permission|insufficient/i.test(message)) {
    return "The database refused this change (permission-denied). The task-list security rules are probably not deployed to Firestore yet — deploy firestore.rules, then reload this page.";
  }
  return message;
}

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

export function todayISO(): string {
  return new Date().toISOString().slice(0, 10);
}

type Stamp = { toDate?: () => Date } | undefined;

function iso(value: unknown): string {
  const stamp = value as Stamp;
  return stamp?.toDate?.()?.toISOString?.() || new Date().toISOString();
}

function str(value: unknown, max: number): string {
  return typeof value === "string" ? value.slice(0, max) : "";
}

function mapList(id: string, raw: Record<string, unknown>): TaskList {
  const members = Array.isArray(raw.memberEmails)
    ? raw.memberEmails.filter((m): m is string => typeof m === "string")
    : [];
  return {
    id,
    name: str(raw.name, 80),
    ownerEmail: str(raw.ownerEmail, 160),
    memberEmails: members,
    createdAt: iso(raw.createdAt),
    updatedAt: iso(raw.updatedAt),
  };
}

function mapTask(
  listId: string,
  id: string,
  raw: Record<string, unknown>
): ListTask {
  const priority: TaskPriority =
    raw.priority === "low" || raw.priority === "high" ? raw.priority : "normal";
  return {
    id,
    listId,
    title: str(raw.title, 140),
    notes: str(raw.notes, 600),
    done: raw.done === true,
    kind: raw.kind === "habit" ? "habit" : "task",
    priority,
    dueDate: str(raw.dueDate, 10),
    checkins: Array.isArray(raw.checkins)
      ? (raw.checkins as unknown[])
          .filter((c): c is string => typeof c === "string")
          .slice(-120)
      : [],
    createdBy: str(raw.createdBy, 160),
    createdAt: iso(raw.createdAt),
    updatedAt: iso(raw.updatedAt),
  };
}

// ---------------------------------------------------------------------------
// Lists
// ---------------------------------------------------------------------------

export function subscribeMyTaskLists(
  email: string,
  onData: (lists: TaskList[]) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  const q = query(
    collection(db, "task_lists"),
    where("memberEmails", "array-contains", normalizeEmail(email))
  );
  return onSnapshot(
    q,
    (snap) =>
      onData(
        snap.docs
          .map((d) => mapList(d.id, d.data() as Record<string, unknown>))
          .sort((a, b) => a.createdAt.localeCompare(b.createdAt))
      ),
    (err) => onError?.(err)
  );
}

export async function createTaskList(name: string, email: string) {
  const owner = normalizeEmail(email);
  const ref = await addDoc(collection(db, "task_lists"), {
    name: name.trim().slice(0, 80) || "My list",
    ownerEmail: owner,
    memberEmails: [owner],
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  return ref.id;
}

export async function renameTaskList(list: TaskList, name: string) {
  await updateDoc(doc(db, "task_lists", list.id), {
    name: name.trim().slice(0, 80) || list.name,
    updatedAt: serverTimestamp(),
  });
}

export async function inviteMember(list: TaskList, email: string) {
  const next = normalizeEmail(email);
  if (!next.includes("@")) throw new Error("Enter a valid email address.");
  if (list.memberEmails.includes(next)) {
    throw new Error("That person is already on this list.");
  }
  if (list.memberEmails.length >= MAX_MEMBERS) {
    throw new Error(`A list can hold ${MAX_MEMBERS} members.`);
  }
  await updateDoc(doc(db, "task_lists", list.id), {
    memberEmails: [...list.memberEmails, next],
    updatedAt: serverTimestamp(),
  });
}

export async function removeMember(list: TaskList, email: string) {
  const target = normalizeEmail(email);
  if (target === list.ownerEmail) {
    throw new Error("The owner cannot be removed from their own list.");
  }
  await updateDoc(doc(db, "task_lists", list.id), {
    memberEmails: list.memberEmails.filter((m) => m !== target),
    updatedAt: serverTimestamp(),
  });
}

export async function deleteTaskList(list: TaskList) {
  await deleteDoc(doc(db, "task_lists", list.id));
}

// ---------------------------------------------------------------------------
// Tasks & habits
// ---------------------------------------------------------------------------

export function subscribeListTasks(
  listId: string,
  onData: (tasks: ListTask[]) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  const q = query(collection(db, "task_lists", listId, "tasks"));
  return onSnapshot(
    q,
    (snap) =>
      onData(
        snap.docs
          .map((d) =>
            mapTask(listId, d.id, d.data() as Record<string, unknown>)
          )
          .sort((a, b) => {
            if (a.done !== b.done) return a.done ? 1 : -1;
            if (a.dueDate && b.dueDate) return a.dueDate.localeCompare(b.dueDate);
            if (a.dueDate) return -1;
            if (b.dueDate) return 1;
            return b.createdAt.localeCompare(a.createdAt);
          })
      ),
    (err) => onError?.(err)
  );
}

export async function addListTask(
  listId: string,
  input: {
    title: string;
    kind: TaskKind;
    priority: TaskPriority;
    dueDate: string;
    createdBy: string;
  }
) {
  const title = input.title.trim().slice(0, 140);
  if (title.length < 2) throw new Error("Give the item a title.");
  await addDoc(collection(db, "task_lists", listId, "tasks"), {
    title,
    notes: "",
    done: false,
    kind: input.kind,
    priority: input.priority,
    dueDate: input.dueDate.slice(0, 10),
    checkins: [],
    createdBy: normalizeEmail(input.createdBy),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
}

export async function toggleTaskDone(task: ListTask) {
  await updateDoc(doc(db, "task_lists", task.listId, "tasks", task.id), {
    done: !task.done,
    updatedAt: serverTimestamp(),
  });
}

export async function deleteListTask(task: ListTask) {
  await deleteDoc(doc(db, "task_lists", task.listId, "tasks", task.id));
}

/** Adds or removes today (or any date) from a habit's check-in history. */
export async function toggleHabitDay(task: ListTask, dateISO: string) {
  const day = dateISO.slice(0, 10);
  const has = task.checkins.includes(day);
  const next = has
    ? task.checkins.filter((d) => d !== day)
    : [...task.checkins, day].sort();
  await updateDoc(doc(db, "task_lists", task.listId, "tasks", task.id), {
    checkins: next.slice(-120),
    done: next.length > 0,
    updatedAt: serverTimestamp(),
  });
}

export function habitStreak(checkins: string[], from = todayISO()): number {
  const set = new Set(checkins);
  let streak = 0;
  const cursor = new Date(`${from}T00:00:00Z`);
  // A streak survives until today is missed; start counting from today or
  // yesterday so the number does not collapse at midnight.
  if (!set.has(from)) cursor.setUTCDate(cursor.getUTCDate() - 1);
  for (;;) {
    const key = cursor.toISOString().slice(0, 10);
    if (!set.has(key)) return streak;
    streak += 1;
    cursor.setUTCDate(cursor.getUTCDate() - 1);
    if (streak > 400) return streak;
  }
}

export function lastNDays(n: number, from = todayISO()): string[] {
  const days: string[] = [];
  const cursor = new Date(`${from}T00:00:00Z`);
  for (let i = n - 1; i >= 0; i -= 1) {
    const d = new Date(cursor);
    d.setUTCDate(d.getUTCDate() - i);
    days.push(d.toISOString().slice(0, 10));
  }
  return days;
}

export function listProgress(tasks: ListTask[]): number {
  const trackable = tasks.filter((t) => t.kind === "task");
  if (!trackable.length) return 0;
  return Math.round(
    (trackable.filter((t) => t.done).length / trackable.length) * 100
  );
}
