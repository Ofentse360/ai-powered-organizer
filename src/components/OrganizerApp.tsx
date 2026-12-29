"use client";

import { useEffect, useState, FormEvent } from "react";

type ActionItem = {
    id: number;
    noteId: number | null;
    task: string;
    owner: string | null;
    dueDate: string | null;
    importance: number;
    estimatedHours: number | null;
    project: string;
    status: string;
    sourceQuote: string | null;
};

type NoteWithItems = {
    id: number;
    title: string;
    noteDate: string;
    rawText: string;
    summary: string;
    createdAt: string;
    actionItems: ActionItem[];
};

const IMPORTANCE_LABEL: Record<number, { text: string; className: string }> = {
    30: { text: "High", className: "bg-red-100 text-red-800" },
    20: { text: "Medium", className: "bg-amber-100 text-amber-800" },
    10: { text: "Low", className: "bg-slate-100 text-slate-700" },
};

const STATUS_STYLE: Record<string, string> = {
    open: "bg-blue-100 text-blue-800",
    needs_clarification: "bg-purple-100 text-purple-800",
    done: "bg-emerald-100 text-emerald-800",
};

function todayISO() {
    return new Date().toISOString().slice(0, 10);
}

export default function OrganizerApp() {
    const [notes, setNotes] = useState<NoteWithItems[]>([]);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const [title, setTitle] = useState("");
    const [noteDate, setNoteDate] = useState("");
    const [rawText, setRawText] = useState("");

    async function loadNotes() {
        try {
            setLoading(true);
            const res = await fetch("/api/notes");
            if (!res.ok) throw new Error("Could not load notes");
            const data = await res.json();
            setNotes(data.notes ?? []);
        } catch (err) {
            setError(err instanceof Error ? err.message : "Failed to load notes");
        } finally {
            setLoading(false);
        }
    }

    async function updateItem(
        noteId: number,
        itemId: number,
        patch: Partial<Pick<ActionItem, "status" | "owner" | "dueDate">>
    ) {
        try {
            const res = await fetch(`/api/action-items/${itemId}`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(patch),
            });
            if (!res.ok) throw new Error("Failed to update action item");
            const { actionItem } = await res.json();

            setNotes((prev) =>
                prev.map((note) =>
                    note.id !== noteId
                        ? note
                        : {
                            ...note,
                            actionItems: note.actionItems.map((i) =>
                                i.id === itemId ? actionItem : i
                            ),
                        }
                )
            );
        } catch (err) {
            setError(err instanceof Error ? err.message : "Update failed");
        }
    }

    async function deleteItem(noteId: number, itemId: number) {
        try {
            const res = await fetch(`/api/action-items/${itemId}`, {
                method: "DELETE",
            });
            if (!res.ok) throw new Error("Failed to delete action item");

            setNotes((prev) =>
                prev.map((note) =>
                    note.id !== noteId
                        ? note
                        : {
                            ...note,
                            actionItems: note.actionItems.filter((i) => i.id !== itemId),
                        }
                )
            );
        } catch (err) {
            setError(err instanceof Error ? err.message : "Delete failed");
        }
    }

    useEffect(() => {
        setNoteDate(todayISO());
        loadNotes();
    }, []);

    async function handleSubmit(e: FormEvent) {
        e.preventDefault();
        setError(null);
        setSubmitting(true);

        try {
            const res = await fetch("/api/extract", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    title: title.trim() || undefined,
                    noteDate,
                    rawText,
                }),
            });

            const data = await res.json();
            if (!res.ok) {
                throw new Error(data.error || "Extraction failed");
            }

            const newNote: NoteWithItems = {
                ...data.note,
                actionItems: data.actionItems ?? [],
            };
            setNotes((prev) => [newNote, ...prev]);
            setTitle("");
            setRawText("");
        } catch (err) {
            setError(err instanceof Error ? err.message : "Something went wrong");
        } finally {
            setSubmitting(false);
        }
    }

    return (
        <main className="mx-auto max-w-4xl px-4 py-10 space-y-10">
            <header className="space-y-1">
                <h1 className="text-3xl font-bold tracking-tight">
                    AI Note-to-Action Organizer
                </h1>
                <p className="text-sm text-neutral-600">
                    Paste raw meeting notes or brain dumps to extract structured action
                    items with owners, dates, and priority.
                </p>
            </header>

            <section className="rounded-xl border border-neutral-200 bg-white p-6 shadow-sm">
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="grid gap-4 sm:grid-cols-3">
                        <div className="sm:col-span-2">
                            <label className="mb-1 block text-xs font-medium text-neutral-700">
                                Title (optional)
                            </label>
                            <input
                                type="text"
                                value={title}
                                onChange={(e) => setTitle(e.target.value)}
                                placeholder="e.g. Sprint Planning Sync"
                                className="w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm focus:border-neutral-900 focus:outline-none"
                            />
                        </div>
                        <div>
                            <label className="mb-1 block text-xs font-medium text-neutral-700">
                                Anchor Date
                            </label>
                            <input
                                type="date"
                                value={noteDate}
                                onChange={(e) => setNoteDate(e.target.value)}
                                required
                                className="w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm focus:border-neutral-900 focus:outline-none"
                            />
                        </div>
                    </div>

                    <div>
                        <label className="mb-1 block text-xs font-medium text-neutral-700">
                            Raw Note
                        </label>
                        <textarea
                            value={rawText}
                            onChange={(e) => setRawText(e.target.value)}
                            rows={5}
                            required
                            minLength={10}
                            placeholder="Paste meeting notes, tasks, deadlines, or follow-ups..."
                            className="w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm focus:border-neutral-900 focus:outline-none"
                        />
                    </div>

                    {error && (
                        <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
                            {error}
                        </p>
                    )}

                    <button
                        type="submit"
                        disabled={submitting}
                        className="rounded-lg bg-neutral-900 px-5 py-2.5 text-sm font-medium text-white hover:bg-neutral-800 disabled:opacity-50"
                    >
                        {submitting ? "Extracting..." : "Extract Action Items"}
                    </button>
                </form>
            </section>

            <section className="space-y-4">
                <h2 className="text-lg font-semibold">Saved Notes & Action Items</h2>

                {loading ? (
                    <p className="text-sm text-neutral-500">Loading notes...</p>
                ) : notes.length === 0 ? (
                    <p className="text-sm text-neutral-500">
                        No notes yet. Paste one above to get started.
                    </p>
                ) : (
                    <div className="space-y-6">
                        {notes.map((note) => (
                            <article
                                key={note.id}
                                className="rounded-xl border border-neutral-200 bg-white p-5 shadow-sm space-y-4"
                            >
                                <div className="flex flex-wrap items-baseline justify-between gap-2">
                                    <h3 className="text-base font-semibold">{note.title}</h3>
                                    <span className="text-xs text-neutral-500">
                                        Anchor: {note.noteDate}
                                    </span>
                                </div>

                                <p className="text-sm text-neutral-700">{note.summary}</p>

                                {note.actionItems.length > 0 ? (
                                    <ul className="divide-y divide-neutral-100 rounded-lg border border-neutral-100">
                                        {note.actionItems.map((item) => {
                                            const imp =
                                                IMPORTANCE_LABEL[item.importance] ??
                                                IMPORTANCE_LABEL[20];
                                            return (
                                                <li key={item.id} className="p-3 space-y-1.5">
                                                    <div className="flex flex-wrap items-center justify-between gap-2">
                                                        <span className="text-sm font-medium">
                                                            {item.task}
                                                        </span>
                                                        <div className="flex flex-wrap gap-1.5 text-xs">
                                                            <span
                                                                className={`rounded-full px-2 py-0.5 font-medium ${imp.className}`}
                                                            >
                                                                {imp.text}
                                                            </span>
                                                            <span
                                                                className={`rounded-full px-2 py-0.5 font-medium ${STATUS_STYLE[item.status] ??
                                                                    "bg-neutral-100 text-neutral-700"
                                                                    }`}
                                                            >
                                                                {item.status.replace("_", " ")}
                                                            </span>
                                                        </div>
                                                    </div>
                                                    <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-neutral-600">
                                                        <span>Owner: {item.owner ?? "Unassigned"}</span>
                                                        <span>Due: {item.dueDate ?? "Not set"}</span>
                                                        {item.estimatedHours !== null && (
                                                            <span>Est: {item.estimatedHours}h</span>
                                                        )}
                                                        <span>Project: {item.project}</span>
                                                    </div>
                                                    <div className="flex items-center gap-2">
                                                        <input
                                                            type="checkbox"
                                                            checked={item.status === "done"}
                                                            onChange={() =>
                                                                updateItem(note.id, item.id, {
                                                                    status: item.status === "done" ? "open" : "done",
                                                                })
                                                            }
                                                            className="h-4 w-4 rounded border-neutral-300 accent-neutral-900"
                                                        />
                                                        <span
                                                            className={`text-sm font-medium ${item.status === "done" ? "line-through text-neutral-400" : ""
                                                                }`}
                                                        >
                                                            {item.task}
                                                        </span>

                                                        <div className="flex flex-wrap items-center gap-1.5 text-xs">
                                                            <span className={`rounded-full px-2 py-0.5 font-medium ${imp.className}`}>
                                                                {imp.text}
                                                            </span>
                                                            <span
                                                                className={`rounded-full px-2 py-0.5 font-medium ${STATUS_STYLE[item.status] ?? "bg-neutral-100 text-neutral-700"
                                                                    }`}
                                                            >
                                                                {item.status.replace("_", " ")}
                                                            </span>
                                                            <button
                                                                type="button"
                                                                onClick={() => deleteItem(note.id, item.id)}
                                                                className="text-xs text-neutral-400 hover:text-red-600"
                                                                aria-label="Delete action item"
                                                            >
                                                                Delete
                                                            </button>
                                                        </div>
                                                    </div>
                                                    {item.sourceQuote && (
                                                        <p className="text-xs italic text-neutral-500">
                                                            &ldquo;{item.sourceQuote}&rdquo;
                                                        </p>
                                                    )}
                                                </li>
                                            );
                                        })}
                                    </ul>
                                ) : (
                                    <p className="text-xs text-neutral-500">
                                        No action items extracted.
                                    </p>
                                )}
                            </article>
                        ))}
                    </div>
                )}
            </section>
        </main>
    );
}