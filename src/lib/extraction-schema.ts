import { z } from "zod";

export const extractRequestSchema = z.object({
    title: z.string().trim().min(1).max(200).optional(),
    noteDate: z
        .string()
        .regex(/^\d{4}-\d{2}-\d{2}$/, "Use YYYY-MM-DD format"),
    rawText: z.string().trim().min(10, "Note text is too short").max(20_000),
});

export const extractedItemSchema = z.object({
    task: z.string().min(1),
    owner: z.string().nullable(),
    dueDate: z
        .string()
        .regex(/^\d{4}-\d{2}-\d{2}$/)
        .nullable(),
    importance: z.union([z.literal(10), z.literal(20), z.literal(30)]),
    estimatedHours: z.number().int().min(1).max(40).nullable(),
    project: z.string().min(1).default("General"),
    status: z.enum(["open", "needs_clarification"]),
    sourceQuote: z.string().min(1),
});

export const extractionResultSchema = z.object({
    title: z.string().min(1),
    summary: z.string().min(1),
    actionItems: z.array(extractedItemSchema),
});

export type ExtractionResult = z.infer<typeof extractionResultSchema>;