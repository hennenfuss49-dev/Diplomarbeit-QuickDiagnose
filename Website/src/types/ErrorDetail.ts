// https://github.com/foerbsnavi/OBDex/blob/main/schema/code.schema.json
type Letter = "a" | "b" | "c" | "d" | "e" | "f" | "g" | "h" | "i" | "j"
    | "k" | "l" | "m" | "n" | "o" | "p" | "q" | "r" | "s" | "t"
    | "u" | "v" | "w" | "x" | "y" | "z";
type Translations = Partial<Record<`${Letter}${Letter}`, string>>;
type LocalizedText = Translations & { en: string };
type Range = [min: number, max: number];

export type ErrorDetail = {
    /** Uppercase DTC matching ^[PBCU][0-3][0-9A-F]{3}$ */
    code: string;
    category: "powertrain" | "body" | "chassis" | "network";
    applies_to?: {
        engines?: string[];
        models?: string[];
        years?: [from: number, to: number];
    };
    title: LocalizedText;
    description?: Translations;
    affected_components?: string[];
    common_causes?: {
        id: string;
        likelihood: "low" | "medium" | "high";
        label: LocalizedText;
    }[];
    repair?: {
        difficulty?: "easy" | "medium" | "hard" | "shop_only";
        diy_possible?: boolean;
        estimated_cost_eur?: Range;
        estimated_hours?: Range;
    };
    flags?: {
        mil?: boolean;
        emissions_relevant?: boolean;
        drive_cycle_required?: boolean;
        limp_mode_possible?: boolean;
    };
    related_codes?: string[];
    symptoms?: LocalizedText[];
    references?: string[];
    sources: [string, ...string[]];
    /** Date of the last OBDex review (YYYY-MM-DD). */
    reviewed?: string;
};
