import {
    pgTable,
    serial,
    text,
    integer,
    timestamp,
    date,
} from "drizzle-orm/pg-core";

export const notes = pgTable("notes", {
    id: serial("id").primaryKey(),
    title: text("title").notNull(),
    noteDate: date("note_date").notNull(),
    rawText: text("raw_text").notNull(),
    summary: text("summary").notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const actionItems = pgTable("action_items", {
    id: serial("id").primaryKey(),
    noteId: integer("note_id").references(() => notes.id, {
        onDelete: "set null",
    }),
    task: text("task").notNull(),
    owner: text("owner"),
    dueDate: date("due_date"),
    importance: integer("importance").notNull().default(20), // 30=high, 20=med, 10=low
    estimatedHours: integer("estimated_hours"),
    project: text("project").notNull().default("General"),
    status: text("status").notNull().default("open"), // open | needs_clarification | done
    sourceQuote: text("source_quote"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const events = pgTable("events", {
    id: serial("id").primaryKey(),
    title: text("title").notNull(),
    date: date("date").notNull(),
    startTime: text("start_time").notNull(),
    endTime: text("end_time").notNull(),
});

export const extractionLogs = pgTable("extraction_logs", {
    id: serial("id").primaryKey(),
    clientKey: text("client_key").notNull(),
    charCount: integer("char_count").notNull(),
    status: text("status").notNull(), // ok | retried | error
    createdAt: timestamp("created_at").defaultNow().notNull(),
});