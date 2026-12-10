"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  CalendarDays,
  Check,
  CheckCircle2,
  Circle,
  Flame,
  ListChecks,
  Plus,
  Trash2,
  UserPlus,
  Users,
  X,
} from "lucide-react";
import {
  MAX_MEMBERS,
  addListTask,
  createTaskList,
  deleteListTask,
  deleteTaskList,
  describeListError,
  habitStreak,
  inviteMember,
  lastNDays,
  listProgress,
  normalizeEmail,
  removeMember,
  renameTaskList,
  subscribeListTasks,
  subscribeMyTaskLists,
  todayISO,
  toggleHabitDay,
  toggleTaskDone,
  type ListTask,
  type TaskKind,
  type TaskList,
  type TaskPriority,
} from "@/lib/tasks";

const FILTERS = ["all", "open", "done"] as const;
type Filter = (typeof FILTERS)[number];

function PriorityDot({ priority }: { priority: TaskPriority }) {
  const color =
    priority === "high"
      ? "bg-rose-400"
      : priority === "low"
      ? "bg-slate-500"
      : "bg-cyan-300";
  return (
    <span
      title={`${priority} priority`}
      className={`mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full ${color}`}
    />
  );
}

function HabitRow({ task }: { task: ListTask }) {
  const [busy, setBusy] = useState(false);
  const today = todayISO();
  const days = lastNDays(7, today);
  const streak = habitStreak(task.checkins, today);
  const checkedToday = task.checkins.includes(today);

  async function toggle(day: string) {
    setBusy(true);
    try {
      await toggleHabitDay(task, day);
    } finally {
      setBusy(false);
    }
  }

  return (
    <li className="rounded-xl border border-sky-400/15 bg-[#050B14]/70 p-3">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-2">
          <Flame className={`mt-0.5 h-4 w-4 shrink-0 ${streak > 0 ? "text-[#F2A900]" : "text-slate-600"}`} />
          <div>
            <p className="text-sm text-slate-200">{task.title}</p>
            <p className="mt-0.5 font-mono text-[10px] uppercase tracking-wider text-slate-500">
              {streak} day streak
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={busy}
            onClick={() => toggle(today)}
            className={`min-h-[34px] rounded-lg border px-3 font-mono text-[10px] uppercase tracking-wider transition-colors ${
              checkedToday
                ? "border-emerald-400/50 bg-emerald-500/15 text-emerald-200"
                : "border-sky-400/25 text-slate-300 hover:border-cyan-300 hover:text-white"
            }`}
          >
            {checkedToday ? "Done today" : "Check in"}
          </button>
          <button
            type="button"
            onClick={() => deleteListTask(task)}
            aria-label={`Delete ${task.title}`}
            className="text-slate-600 transition-colors hover:text-rose-300"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      <div className="mt-3 flex items-center gap-1.5">
        {days.map((day) => {
          const on = task.checkins.includes(day);
          return (
            <button
              key={day}
              type="button"
              onClick={() => toggle(day)}
              title={day}
              aria-label={`Toggle ${day}`}
              className={`h-6 flex-1 rounded transition-colors ${
                on
                  ? "bg-gradient-to-t from-sky-500/60 to-cyan-300/80"
                  : "bg-[#0B192C] hover:bg-sky-400/25"
              }`}
            />
          );
        })}
      </div>
      <div className="mt-1 flex justify-between font-mono text-[9px] text-slate-600">
        <span>-6d</span>
        <span>today</span>
      </div>
    </li>
  );
}

function ListDetail({ list, email }: { list: TaskList; email: string }) {
  const [tasks, setTasks] = useState<ListTask[]>([]);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState<Filter>("open");
  const [title, setTitle] = useState("");
  const [kind, setKind] = useState<TaskKind>("task");
  const [priority, setPriority] = useState<TaskPriority>("normal");
  const [dueDate, setDueDate] = useState("");
  const [invite, setInvite] = useState("");
  const [rename, setRename] = useState(list.name);
  const [busy, setBusy] = useState(false);

  const isOwner = list.ownerEmail === normalizeEmail(email);

  useEffect(() => {
    setRename(list.name);
  }, [list.id, list.name]);

  useEffect(() => {
    const unsubscribe = subscribeListTasks(list.id, setTasks, (err) =>
      setError(describeListError(err))
    );
    return () => unsubscribe();
  }, [list.id]);

  const progress = listProgress(tasks);
  const openTasks = tasks.filter((t) => t.kind === "task" && !t.done).length;
  const habits = tasks.filter((t) => t.kind === "habit");
  const habitsToday = habits.filter((t) => t.checkins.includes(todayISO())).length;

  const visible = useMemo(
    () =>
      tasks.filter((task) => {
        if (filter === "all") return true;
        if (filter === "done") return task.kind === "task" && task.done;
        return task.kind === "habit" ? true : !task.done;
      }),
    [tasks, filter]
  );

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      await addListTask(list.id, {
        title,
        kind,
        priority,
        dueDate,
        createdBy: email,
      });
      setTitle("");
      setDueDate("");
    } catch (err) {
      setError(describeListError(err));
    } finally {
      setBusy(false);
    }
  }

  async function handleInvite(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    try {
      await inviteMember(list, invite);
      setInvite("");
    } catch (err) {
      setError(describeListError(err));
    }
  }

  const inputClass =
    "min-h-[44px] w-full rounded-xl border border-sky-400/25 bg-[#050B14]/90 px-3 text-sm text-white placeholder:text-slate-500 focus:border-cyan-300 focus:outline-none";

  return (
    <div className="space-y-5">
      <div className="nordic-card p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="font-display text-xl font-bold text-white">
              {list.name}
            </h2>
            <p className="mt-1 font-mono text-[10px] uppercase tracking-wider text-slate-500">
              {openTasks} open · {progress}% complete · {habitsToday}/
              {habits.length} habits today
            </p>
          </div>
          <div className="flex items-center gap-2">
            {isOwner ? (
              <button
                type="button"
                onClick={() => {
                  if (
                    window.confirm(
                      "Delete this list? Tasks inside it are not deleted automatically."
                    )
                  ) {
                    void deleteTaskList(list);
                  }
                }}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-rose-400/25 px-2.5 font-mono text-[10px] uppercase text-rose-300 hover:border-rose-400"
              >
                <Trash2 className="h-3 w-3" /> Delete list
              </button>
            ) : null}
          </div>
        </div>

        <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-[#050B14]">
          <div
            className="h-full rounded-full bg-gradient-to-r from-sky-400 to-cyan-300 transition-all"
            style={{ width: `${progress}%` }}
          />
        </div>

        {isOwner ? (
          <div className="mt-4 flex flex-wrap gap-2">
            <input
              value={rename}
              onChange={(e) => setRename(e.target.value)}
              maxLength={80}
              aria-label="List name"
              className="min-h-[40px] flex-1 rounded-lg border border-sky-400/20 bg-[#050B14]/80 px-3 text-xs text-white focus:border-cyan-300 focus:outline-none"
            />
            <button
              type="button"
              onClick={() => void renameTaskList(list, rename)}
              className="min-h-[40px] rounded-lg border border-sky-400/25 px-3 font-mono text-[10px] uppercase text-slate-300 hover:border-cyan-300 hover:text-white"
            >
              Rename
            </button>
          </div>
        ) : null}
      </div>

      {error ? (
        <div className="rounded-xl border border-rose-400/40 bg-rose-500/10 px-4 py-3 text-xs text-rose-200">
          {error}
        </div>
      ) : null}

      <div className="nordic-card p-5">
        <form onSubmit={handleAdd} className="space-y-3">
          <div className="flex gap-2">
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={
                kind === "habit"
                  ? "New habit — e.g. 20 minutes of Swedish"
                  : "New task — e.g. Send the quote to Kampabo"
              }
              maxLength={140}
              className={inputClass}
            />
            <button
              type="submit"
              disabled={busy}
              className="inline-flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-xl border border-cyan-300 bg-sky-500/25 px-4 text-xs font-semibold uppercase tracking-wider text-white disabled:opacity-50"
            >
              <Plus className="h-4 w-4" /> Add
            </button>
          </div>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            <select
              value={kind}
              onChange={(e) => setKind(e.target.value as TaskKind)}
              aria-label="Type"
              className={inputClass}
            >
              <option value="task">Task</option>
              <option value="habit">Habit</option>
            </select>
            <select
              value={priority}
              onChange={(e) => setPriority(e.target.value as TaskPriority)}
              aria-label="Priority"
              className={inputClass}
            >
              <option value="low">Low</option>
              <option value="normal">Normal</option>
              <option value="high">High</option>
            </select>
            <input
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              aria-label="Due date"
              disabled={kind === "habit"}
              className={`${inputClass} disabled:opacity-40`}
            />
            <div className="flex items-center gap-1.5 rounded-xl border border-sky-400/15 bg-[#050B14]/60 px-3">
              <CalendarDays className="h-3.5 w-3.5 text-slate-500" />
              <span className="font-mono text-[10px] text-slate-500">
                {kind === "habit" ? "daily" : dueDate || "no date"}
              </span>
            </div>
          </div>
        </form>
      </div>

      <div className="flex items-center gap-1.5 rounded-xl border border-sky-400/15 bg-[#0B192C]/60 p-1">
        {FILTERS.map((f) => (
          <button
            key={f}
            type="button"
            onClick={() => setFilter(f)}
            className={`min-h-[36px] flex-1 rounded-lg font-mono text-[10px] uppercase tracking-wider transition-colors ${
              filter === f
                ? "border border-cyan-300/50 bg-sky-500/25 text-white"
                : "text-slate-400 hover:text-white"
            }`}
          >
            {f}
          </button>
        ))}
      </div>

      <ul className="space-y-2">
        {visible.length === 0 ? (
          <li className="rounded-xl border border-dashed border-sky-400/15 p-6 text-center font-mono text-[11px] text-slate-500">
            Nothing in this view yet.
          </li>
        ) : null}
        {visible.map((task) =>
          task.kind === "habit" ? (
            <HabitRow key={task.id} task={task} />
          ) : (
            <li
              key={task.id}
              className="flex items-start gap-2.5 rounded-xl border border-sky-400/15 bg-[#050B14]/70 p-3"
            >
              <button
                type="button"
                onClick={() => void toggleTaskDone(task)}
                aria-label={task.done ? "Mark as open" : "Mark as done"}
                className="mt-0.5 shrink-0"
              >
                {task.done ? (
                  <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                ) : (
                  <Circle className="h-4 w-4 text-slate-500 hover:text-cyan-300" />
                )}
              </button>
              <PriorityDot priority={task.priority} />
              <div className="min-w-0 flex-1">
                <p
                  className={`text-sm ${
                    task.done ? "text-slate-500 line-through" : "text-slate-200"
                  }`}
                >
                  {task.title}
                </p>
                {task.dueDate ? (
                  <p
                    className={`mt-0.5 font-mono text-[10px] ${
                      !task.done && task.dueDate < todayISO()
                        ? "text-rose-300"
                        : "text-slate-500"
                    }`}
                  >
                    due {task.dueDate}
                  </p>
                ) : null}
              </div>
              <button
                type="button"
                onClick={() => void deleteListTask(task)}
                aria-label={`Delete ${task.title}`}
                className="text-slate-600 transition-colors hover:text-rose-300"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </li>
          )
        )}
      </ul>

      {/* Team */}
      <div className="nordic-card p-5">
        <div className="flex items-center gap-2">
          <Users className="h-4 w-4 text-cyan-300" />
          <h3 className="font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-cyan-300">
            Team · {list.memberEmails.length}/{MAX_MEMBERS}
          </h3>
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          {list.memberEmails.map((member) => (
            <span
              key={member}
              className="inline-flex items-center gap-1.5 rounded-lg border border-sky-400/20 bg-[#050B14]/80 px-2.5 py-1 font-mono text-[10px] text-slate-300"
            >
              {member}
              {member === list.ownerEmail ? (
                <span className="text-cyan-300">owner</span>
              ) : isOwner ? (
                <button
                  type="button"
                  onClick={() => void removeMember(list, member)}
                  aria-label={`Remove ${member}`}
                  className="text-slate-500 hover:text-rose-300"
                >
                  <X className="h-3 w-3" />
                </button>
              ) : null}
            </span>
          ))}
        </div>
        {isOwner ? (
          <form onSubmit={handleInvite} className="mt-3 flex flex-wrap gap-2">
            <input
              type="email"
              value={invite}
              onChange={(e) => setInvite(e.target.value)}
              placeholder="teammate@company.se"
              className="min-h-[40px] flex-1 rounded-lg border border-sky-400/20 bg-[#050B14]/80 px-3 text-xs text-white placeholder:text-slate-500 focus:border-cyan-300 focus:outline-none"
            />
            <button
              type="submit"
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-sky-400/30 px-3 font-mono text-[10px] uppercase text-slate-300 hover:border-cyan-300 hover:text-white"
            >
              <UserPlus className="h-3.5 w-3.5" /> Invite
            </button>
          </form>
        ) : null}
        <p className="mt-2 font-mono text-[10px] leading-relaxed text-slate-500">
          Invite the exact email of their Google or Firebase sign-in. They see
          the list as soon as they sign in — nothing is emailed.
        </p>
      </div>
    </div>
  );
}

export function MyLists({ email }: { email: string }) {
  const [lists, setLists] = useState<TaskList[]>([]);
  const [selectedId, setSelectedId] = useState("");
  const [newName, setNewName] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    const unsubscribe = subscribeMyTaskLists(email, setLists, (err) =>
      setError(describeListError(err))
    );
    return () => unsubscribe();
  }, [email]);

  useEffect(() => {
    if (!selectedId && lists.length) setSelectedId(lists[0].id);
    if (selectedId && !lists.some((l) => l.id === selectedId) && lists.length) {
      setSelectedId(lists[0].id);
    }
  }, [lists, selectedId]);

  const selected = lists.find((l) => l.id === selectedId) || null;

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    try {
      const id = await createTaskList(newName || "My list", email);
      setSelectedId(id);
      setNewName("");
    } catch (err) {
      setError(describeListError(err));
    }
  }

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-[260px_1fr]">
      <aside className="space-y-3">
        <h2 className="font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-cyan-300">
          Your lists
        </h2>
        <ul className="space-y-2">
          {lists.map((list) => (
            <li key={list.id}>
              <button
                type="button"
                onClick={() => setSelectedId(list.id)}
                className={`w-full rounded-xl border px-3 py-2.5 text-left transition-colors ${
                  list.id === selectedId
                    ? "border-cyan-300/60 bg-sky-500/20 text-white"
                    : "border-sky-400/15 bg-[#0B192C]/60 text-slate-300 hover:border-sky-400/40"
                }`}
              >
                <span className="block truncate text-sm">{list.name}</span>
                <span className="mt-0.5 block font-mono text-[9px] uppercase tracking-wider text-slate-500">
                  {list.memberEmails.length} member
                  {list.memberEmails.length === 1 ? "" : "s"}
                  {list.ownerEmail === normalizeEmail(email)
                    ? " · owner"
                    : ""}
                </span>
              </button>
            </li>
          ))}
        </ul>

        <form onSubmit={handleCreate} className="space-y-2">
          <input
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder="New list name"
            maxLength={80}
            className="min-h-[42px] w-full rounded-xl border border-sky-400/20 bg-[#050B14]/80 px-3 text-xs text-white placeholder:text-slate-500 focus:border-cyan-300 focus:outline-none"
          />
          <button
            type="submit"
            className="inline-flex min-h-[42px] w-full items-center justify-center gap-1.5 rounded-xl border border-sky-400/30 font-mono text-[10px] uppercase tracking-wider text-slate-300 hover:border-cyan-300 hover:text-white"
          >
            <ListChecks className="h-3.5 w-3.5" /> Create list
          </button>
        </form>

        {error ? (
          <p className="rounded-lg border border-rose-400/30 bg-rose-500/10 px-3 py-2 text-[11px] text-rose-200">
            {error}
          </p>
        ) : null}
      </aside>

      <div>
        {selected ? (
          <ListDetail key={selected.id} list={selected} email={email} />
        ) : (
          <div className="flex h-full min-h-[220px] items-center justify-center rounded-2xl border border-dashed border-sky-400/20 p-8 text-center">
            <div>
              <Check className="mx-auto h-6 w-6 text-cyan-300" />
              <p className="mt-3 font-display text-lg font-bold text-white">
                No list yet
              </p>
              <p className="mt-1 text-xs text-slate-400">
                Create one on the left. Tasks, habits and invited teammates
                all live inside it.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
