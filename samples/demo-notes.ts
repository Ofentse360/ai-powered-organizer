export type SampleNote = {
    title: string;
    noteDate: string; // YYYY-MM-DD
    rawText: string;
    summary: string;
    actionItems: {
        task: string;
        owner: string | null;
        dueDate: string | null;
        importance: number; // 30=high, 20=med, 10=low
        estimatedHours: number | null;
        project: string;
        status: "open" | "needs_clarification" | "done";
        sourceQuote: string;
    }[];
};

export const SAMPLE_NOTES: SampleNote[] = [
    {
        title: "Q1 Product Sync — Onboarding Flow",
        noteDate: "2026-12-28",
        rawText: `Meeting with Maya and Sam about the new onboarding checklist.
- Maya will ship the updated welcome email copy by 2026-12-31.
- Someone needs to audit the mobile signup drop-off on Android before next week's review, not sure who is taking it yet.
- Sam to add rate limiting to POST /api/extract (around 3 hours) by 2027-01-04.
- We should also refresh the FAQ screenshots eventually.`,
        summary:
            "Aligned on Q1 onboarding improvements: Maya owns the welcome email copy, Sam will add API rate limiting, and the team still needs to assign the Android drop-off audit and schedule FAQ screenshot updates.",
        actionItems: [
            {
                task: "Ship updated welcome email copy",
                owner: "Maya",
                dueDate: "2026-12-31",
                importance: 30,
                estimatedHours: 2,
                project: "Onboarding",
                status: "open",
                sourceQuote:
                    "Maya will ship the updated welcome email copy by 2026-12-31.",
            },
            {
                task: "Audit mobile signup drop-off on Android",
                owner: null,
                dueDate: null,
                importance: 20,
                estimatedHours: null,
                project: "Onboarding",
                status: "needs_clarification",
                sourceQuote:
                    "Someone needs to audit the mobile signup drop-off on Android before next week's review, not sure who is taking it yet.",
            },
            {
                task: "Add rate limiting to POST /api/extract",
                owner: "Sam",
                dueDate: "2027-01-04",
                importance: 30,
                estimatedHours: 3,
                project: "Backend",
                status: "open",
                sourceQuote:
                    "Sam to add rate limiting to POST /api/extract (around 3 hours) by 2027-01-04.",
            },
            {
                task: "Refresh FAQ screenshots",
                owner: null,
                dueDate: null,
                importance: 10,
                estimatedHours: 1,
                project: "Docs",
                status: "needs_clarification",
                sourceQuote: "We should also refresh the FAQ screenshots eventually.",
            },
        ],
    },
    {
        title: "Client Discovery Call — Retail Portal",
        noteDate: "2026-12-27",
        rawText: `Quick call with Kabelo (client stakeholder).
They want CSV export for monthly invoices before the end of the month (2026-12-31).
Alex offered to draft the API contract and share it for review by tomorrow (2026-12-28).
Billing approvals still need a sign-off owner from the client side — Kabelo will confirm later.`,
        summary:
            "Discussed invoice CSV export requirements with Kabelo. Alex will deliver the draft API contract, while client-side sign-off ownership for billing approvals remains pending.",
        actionItems: [
            {
                task: "Draft CSV export API contract and share for review",
                owner: "Alex",
                dueDate: "2026-12-28",
                importance: 30,
                estimatedHours: 2,
                project: "Retail Portal",
                status: "done",
                sourceQuote:
                    "Alex offered to draft the API contract and share it for review by tomorrow (2026-12-28).",
            },
            {
                task: "Confirm client-side sign-off owner for billing approvals",
                owner: "Kabelo",
                dueDate: null,
                importance: 20,
                estimatedHours: null,
                project: "Retail Portal",
                status: "needs_clarification",
                sourceQuote:
                    "Billing approvals still need a sign-off owner from the client side — Kabelo will confirm later.",
            },
            {
                task: "Deliver CSV export for monthly invoices",
                owner: null,
                dueDate: "2026-12-31",
                importance: 30,
                estimatedHours: 4,
                project: "Retail Portal",
                status: "open",
                sourceQuote:
                    "They want CSV export for monthly invoices before the end of the month (2026-12-31).",
            },
        ],
    },
    {
        title: "Weekly Ops Check-in",
        noteDate: "2026-12-26",
        rawText: `Ops standup notes:
- Rotate staging DB credentials after the holiday freeze (2027-01-05) — Priya leading (1 hour).
- Verify Vercel preview env variables match Production before Friday.
- Investigate intermittent latency spikes on EU region once traffic returns.`,
        summary:
            "Routine ops check-in covering post-freeze credential rotation by Priya, preview/prod env parity checks, and follow-up investigation into EU latency spikes.",
        actionItems: [
            {
                task: "Rotate staging DB credentials",
                owner: "Priya",
                dueDate: "2027-01-05",
                importance: 20,
                estimatedHours: 1,
                project: "Ops",
                status: "open",
                sourceQuote:
                    "Rotate staging DB credentials after the holiday freeze (2027-01-05) — Priya leading (1 hour).",
            },
            {
                task: "Verify Vercel preview env variables match Production",
                owner: null,
                dueDate: "2027-01-01",
                importance: 20,
                estimatedHours: 1,
                project: "Ops",
                status: "open",
                sourceQuote:
                    "Verify Vercel preview env variables match Production before Friday.",
            },
            {
                task: "Investigate intermittent latency spikes on EU region",
                owner: null,
                dueDate: null,
                importance: 10,
                estimatedHours: null,
                project: "Ops",
                status: "needs_clarification",
                sourceQuote:
                    "Investigate intermittent latency spikes on EU region once traffic returns.",
            },
        ],
    },
];

export const SAMPLE_EVENTS = [
    {
        title: "Sprint Planning",
        date: "2026-12-30",
        startTime: "09:30",
        endTime: "10:30",
    },
    {
        title: "Client Demo — Retail Portal",
        date: "2026-12-31",
        startTime: "14:00",
        endTime: "15:00",
    },
];