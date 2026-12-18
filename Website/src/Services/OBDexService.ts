import type { ErrorDetail } from "../types/ErrorDetail";

export const sections = ["Description", "Possible causes", "Typical symptoms",
    "Repair estimates", "Technical characteristics"] as const;
export type Section = typeof sections[number];

let database: Promise<Map<string, ErrorDetail>> | undefined;

async function download() {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 15000);
    try {
        const response = await fetch("https://foerbsnavi.github.io/OBDex/generic.min.json", {
            signal: controller.signal
        });
        if (!response.ok) throw new Error(response.statusText);
        const data: ErrorDetail[] = await response.json();
        if (!Array.isArray(data)) throw new Error("Invalid OBDex data");
        return new Map(data.filter(item => item?.code && item.title?.en)
            .map(item => [item.code, item]));
    } finally {
        clearTimeout(timeout);
    }
}

export function loadDatabase() {
    // Share an in-flight request, but allow retries after network errors.
    return database ??= download().catch(error => {
        database = undefined;
        throw error;
    });
}

export interface ReportDetails {
    sections: readonly Section[];
    entries: { code: string; detail?: ErrorDetail }[];
    offline: boolean;
}

export async function lookupReport(codes: string[], selected: readonly Section[]): Promise<ReportDetails | undefined> {
    const unique = Array.from(new Set(codes.map(code => code.trim().toUpperCase()).filter(Boolean)));
    if (!selected.length || !unique.length) return;
    const db = await loadDatabase().catch(() => undefined);
    return {
        sections: selected,
        entries: unique.map(code => ({ code, detail: db?.get(code) })),
        offline: !db
    };
}
