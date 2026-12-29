import { NextRequest, NextResponse } from "next/server";
import { GoogleGenAI } from "@google/genai";
import { z } from "zod";
import { db } from "@/db";
import { actionItems, extractionLogs, notes } from "@/db/schema";
import {
    extractRequestSchema,
    extractionResultSchema,
} from "@/lib/extraction-schema";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export async function POST(req: NextRequest) {
    const clientKey =
        req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";

    let rawBody: unknown;
    try {
        rawBody = await req.json();
    } catch {
        return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
    }

    const parsed = extractRequestSchema.safeParse(rawBody);
    if (!parsed.success) {
        return NextResponse.json(
            { error: "Validation failed", details: parsed.error.flatten() },
            { status: 400 }
        );
    }

    const { title, noteDate, rawText } = parsed.data;
    const model = process.env.GEMINI_MODEL || "gemini-4-hydrogen";

    const prompt = [
        `You extract structured tasks and a concise summary from raw notes.`,
        `Anchor date for this note (YYYY-MM-DD): ${noteDate}.`,
        `Resolve relative dates ("tomorrow", "Friday", "next week") against ${noteDate}.`,
        `If a task lacks a clear owner or due date, set those fields to null and set status to "needs_clarification". Otherwise set status to "open".`,
        `Importance must be 30 (high), 20 (medium), or 10 (low).`,
        `Include a short exact excerpt in sourceQuote for every action item.`,
        `Raw note:\n"""\n${rawText}\n"""`,
    ].join("\n\n");

    try {
        const response = await ai.models.generateContent({
            model,
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseJsonSchema: z.toJSONSchema(extractionResultSchema),
            },
        });

        const text = response.text;
        if (!text) {
            throw new Error("Gemini returned an empty response");
        }

        const result = extractionResultSchema.parse(JSON.parse(text));

        const [insertedNote] = await db
            .insert(notes)
            .values({
                title: title || result.title,
                noteDate,
                rawText,
                summary: result.summary,
            })
            .returning();

        const insertedItems =
            result.actionItems.length > 0
                ? await db
                    .insert(actionItems)
                    .values(
                        result.actionItems.map((item) => ({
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
                    )
                    .returning()
                : [];

        await db.insert(extractionLogs).values({
            clientKey,
            charCount: rawText.length,
            status: "ok",
        });

        return NextResponse.json(
            { note: insertedNote, actionItems: insertedItems },
            { status: 201 }
        );
    } catch (err) {
        console.error("Extraction failed:", err);
        await db.insert(extractionLogs).values({
            clientKey,
            charCount: rawText.length,
            status: "error",
        });
        return NextResponse.json(
            { error: "Failed to extract action items" },
            { status: 500 }
        );
    }
}