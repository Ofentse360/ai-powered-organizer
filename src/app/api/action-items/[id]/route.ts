import { NextRequest, NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { actionItems } from "@/db/schema";

const patchSchema = z.object({
    status: z.enum(["open", "needs_clarification", "done"]).optional(),
    owner: z.string().trim().min(1).nullable().optional(),
    dueDate: z
        .string()
        .regex(/^\d{4}-\d{2}-\d{2}$/, "Use YYYY-MM-DD")
        .nullable()
        .optional(),
    importance: z.union([z.literal(10), z.literal(20), z.literal(30)]).optional(),
});

export async function PATCH(
    req: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    const { id } = await params;
    const itemId = Number(id);
    if (!Number.isInteger(itemId) || itemId <= 0) {
        return NextResponse.json({ error: "Invalid item ID" }, { status: 400 });
    }

    let body: unknown;
    try {
        body = await req.json();
    } catch {
        return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
    }

    const parsed = patchSchema.safeParse(body);
    if (!parsed.success) {
        return NextResponse.json(
            { error: "Validation failed", details: parsed.error.flatten() },
            { status: 400 }
        );
    }

    const [updated] = await db
        .update(actionItems)
        .set(parsed.data)
        .where(eq(actionItems.id, itemId))
        .returning();

    if (!updated) {
        return NextResponse.json({ error: "Action item not found" }, { status: 404 });
    }

    return NextResponse.json({ actionItem: updated });
}

export async function DELETE(
    _req: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    const { id } = await params;
    const itemId = Number(id);
    if (!Number.isInteger(itemId) || itemId <= 0) {
        return NextResponse.json({ error: "Invalid item ID" }, { status: 400 });
    }

    const [deleted] = await db
        .delete(actionItems)
        .where(eq(actionItems.id, itemId))
        .returning({ id: actionItems.id });

    if (!deleted) {
        return NextResponse.json({ error: "Action item not found" }, { status: 404 });
    }

    return NextResponse.json({ deletedId: deleted.id });
}