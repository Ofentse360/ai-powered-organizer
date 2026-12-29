import { config } from "dotenv";
config({ path: ".env.local" });

import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import { count } from "drizzle-orm";
import * as schema from "./schema";
import { SAMPLE_EVENTS, SAMPLE_NOTES } from "../../samples/demo-notes";

if (!process.env.DATABASE_URL) {
    throw new Error("DATABASE_URL is not set in .env.local");
}

const sql = neon(process.env.DATABASE_URL);
const db = drizzle(sql, { schema });

async function seed() {
    const [{ value: existingNotes }] = await db
        .select({ value: count() })
        .from(schema.notes);

    if (existingNotes > 0) {
        console.log(`Database already has ${existingNotes} notes — skipping seed.`);
        return;
    }

    console.log("Seeding sample notes and action items...");
    for (const sample of SAMPLE_NOTES) {
        const [insertedNote] = await db
            .insert(schema.notes)
            .values({
                title: sample.title,
                noteDate: sample.noteDate,
                rawText: sample.rawText,
                summary: sample.summary,
            })
            .returning({ id: schema.notes.id });

        if (sample.actionItems.length > 0) {
            await db.insert(schema.actionItems).values(
                sample.actionItems.map((item) => ({
                    noteId: insertedNote.id,
                    task: item.task,
                    owner: item.owner,
                    dueDate: item.dueDate,
                    importance: item.importance,
                    estimatedHours: item.estimatedHours,
                    project: item.project,
                    status: item.status,
                    sourceQuote: item.sourceQuote,
                }))
            );
        }
    }

    console.log("Seeding sample events...");
    await db.insert(schema.events).values(SAMPLE_EVENTS);

    console.log("Seed complete.");
}

seed()
    .then(() => process.exit(0))
    .catch((err) => {
        console.error("Seed failed:", err);
        process.exit(1);
    });