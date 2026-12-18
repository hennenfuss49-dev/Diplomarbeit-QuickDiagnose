import { Text, View, StyleSheet, Link } from "@react-pdf/renderer";
import type { ReportDetails } from "../Services/OBDexService";
import { translate as t } from "../i18n";

const styles = StyleSheet.create({
    heading: { fontSize: 16, color: "#142B42", fontWeight: "bold", marginBottom: 6 },
    code: { fontSize: 12, padding: 10, backgroundColor: "#E8EEF5", color: "#142B42", fontWeight: "bold", marginBottom: 6 },
    label: { color: "#226099", fontWeight: "bold", marginVertical: 5 },
    note: { color: "#52647A", fontSize: 9, marginBottom: 10, lineHeight: 1.4 },
    entry: { marginBottom: 16, lineHeight: 1.4 }
});

export function ErrorDetailReport({ report }: { report: ReportDetails }) {
    const lang = document.documentElement.lang === "de" ? "de" : "en";
    const local = (value?: { de?: string; en?: string }) => value?.[lang] || value?.en || value?.de;
    const range = (pair: number[]) => pair.map(value => value.toLocaleString(lang)).join(" – ");
    const yesNo = (value?: boolean) => value === undefined ? undefined : t(value ? "Yes" : "No");

    return (
        <View break>
            <Text style={styles.heading}>{t("OBDex details")}</Text>
            <Text style={styles.note}>{t("General reference information, not a confirmed diagnosis.")}</Text>
            {report.offline ? <Text>{t("Could not load OBDex data.")}</Text> :
                report.entries.map(({ code, detail }) => {
                    if (!detail) return <Text key={code}>{code} — {t("No OBDex entry for this code.")}</Text>;
                    const { repair, flags } = detail;
                    const rows = (items: Record<string, string | undefined>) =>
                        Object.entries(items).flatMap(([key, value]) => value ? [t(key) + ": " + value] : []);
                    const contents = {
                        "Description": [local(detail.description), ...rows({
                            "Affected components": detail.affected_components?.map(id => t(id.replace(/_/g, " "))).join(", ")
                        })],
                        "Possible causes": detail.common_causes?.map(c => local(c.label) + " (" + t(c.likelihood) + ")"),
                        "Typical symptoms": detail.symptoms?.map(local),
                        "Repair estimates": rows({
                            "Difficulty": repair?.difficulty && t(repair.difficulty.replace(/_/g, " ")),
                            "DIY possible": yesNo(repair?.diy_possible),
                            "Estimated cost": repair?.estimated_cost_eur && range(repair.estimated_cost_eur) + " EUR",
                            "Estimated time": repair?.estimated_hours && range(repair.estimated_hours) + " h"
                        }),
                        "Technical characteristics": rows({
                            "Malfunction indicator lamp (MIL)": yesNo(flags?.mil),
                            "Emissions relevant": yesNo(flags?.emissions_relevant),
                            "Drive cycle required": yesNo(flags?.drive_cycle_required),
                            "Limp mode possible": yesNo(flags?.limp_mode_possible),
                            "Related codes": detail.related_codes?.join(", ")
                        })
                    };

                    return (
                        <View key={code} style={styles.entry}>
                            <Text style={styles.code} minPresenceAhead={48}>{code}  |  {local(detail.title)}</Text>
                            {report.sections.map(section => {
                                const lines = contents[section]?.filter(Boolean);
                                if (!lines?.length) return null;
                                return (
                                    <View key={section}>
                                        <Text style={styles.label} minPresenceAhead={20}>{t(section)}</Text>
                                        {lines.map((line, i) => <Text key={i}>{line}</Text>)}
                                    </View>
                                );
                            })}
                            {detail.reviewed && <Text style={styles.note}>{t("Last reviewed")}: {detail.reviewed}</Text>}
                        </View>
                    );
                })}
            <Link src="https://github.com/foerbsnavi/OBDex">{t("Source")}: OBDex (CC0)</Link>
        </View>
    );
}
