import { NextResponse } from "next/server";
import { desc } from "drizzle-orm";
import { db } from "@/db";
import { actionItems, notes } from "@/db/schema";

export async function GET() {
    try {
        const allNotes = await db
            .select()
            .from(notes)
            .orderBy(desc(notes.createdAt));

        const allItems = await db
            .select()
            .from(actionItems)
            .orderBy(desc(actionItems.importance), desc(actionItems.createdAt));

        const itemsByNoteId = new Map<number, typeof allItems>();
        for (const item of allItems) {
            if (item.noteId === null) continue;
            const list = itemsByNoteId.get(item.noteId) ?? [];
            list.push(item);
            itemsByNoteId.set(item.noteId, list);
        }

        const result = allNotes.map((note) => ({
            ...note,
            actionItems: itemsByNoteId.get(note.id) ?? [],
        }));

        return NextResponse.json({ notes: result });
    } catch (err) {
        console.error("Failed to fetch notes:", err);
        return NextResponse.json(
            { error: "Failed to load notes" },
            { status: 500 }
        );
    }
}