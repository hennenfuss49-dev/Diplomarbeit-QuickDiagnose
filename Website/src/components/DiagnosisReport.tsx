import { ErrorDetailReport } from "./ErrorDetailReport";
import type { ReportDetails } from "../Services/OBDexService";
import { translate as t, fieldLabel } from "../i18n";

import {
    Document,
    Page,
    Text,
    View,
    StyleSheet
} from "@react-pdf/renderer";

import type { DataSet } from "../Services/types";

interface DiagnosisReportProps {
    details?: ReportDetails;
    title: string;
    datasets: DataSet[];
}

const colors = {
    primary: "#142B42",
    accent: "#2678B5",
    text: "#1E293B",
    secondary: "#64748B",
    border: "#DCE3EB",
    background: "#F5F7FA",
    sectionHeader: "#E8EEF5",
    white: "#FFFFFF"
};

const styles = StyleSheet.create({
    page: {
        padding: 35,
        paddingBottom: 65,
        fontSize: 10,
        fontFamily: "Helvetica",
        color: colors.text,
        backgroundColor: colors.white
    },

    // Header
    header: {
        backgroundColor: colors.primary,
        padding: 22,
        borderRadius: 6,
        marginBottom: 28
    },

    brand: {
        fontSize: 10,
        fontWeight: "bold",
        color: "#7DC4F0",
        letterSpacing: 2,
        marginBottom: 14
    },

    title: {
        fontSize: 23,
        fontWeight: "bold",
        color: colors.white,
        marginBottom: 10,
        lineHeight: 1.2
    },

    subtitle: {
        fontSize: 9,
        color: "#BBCBDB"
    },

    // Dataset sections
    section: {
        marginBottom: 22
    },

    sectionTitle: {
        fontSize: 13,
        fontWeight: "bold",
        color: colors.primary,
        backgroundColor: colors.sectionHeader,
        paddingVertical: 10,
        paddingHorizontal: 12,
        borderLeftWidth: 3,
        borderLeftColor: colors.accent,
        borderRadius: 3,
        marginBottom: 10
    },

    // Individual datapoints
    record: {
        marginBottom: 10,
        borderWidth: 0.7,
        borderColor: colors.border,
        borderRadius: 4
    },

    recordTitle: {
        fontSize: 11,
        fontWeight: "bold",
        color: colors.primary,
        padding: 10,
        backgroundColor: colors.sectionHeader
    },

    // Table rows
    row: {
        flexDirection: "row",
        alignItems: "flex-start",
        paddingVertical: 9,
        paddingHorizontal: 12,
        borderBottomWidth: 0.5,
        borderBottomColor: colors.border
    },

    rowEven: {
        backgroundColor: colors.background
    },

    rowOdd: {
        backgroundColor: colors.white
    },

    rowLast: {
        borderBottomWidth: 0
    },

    name: {
        width: "35%",
        paddingRight: 12,
        fontSize: 9,
        color: colors.secondary,
        lineHeight: 1.4
    },

    value: {
        width: "65%",
        fontSize: 10,
        fontWeight: "bold",
        color: colors.text,
        lineHeight: 1.4
    },

    nested: {
        marginLeft: 12,
        marginTop: 5
    },

    empty: {
        fontSize: 10,
        color: colors.secondary,
        backgroundColor: colors.background,
        padding: 14,
        borderRadius: 4,
        fontStyle: "italic",
        textAlign: "center"
    },

    // Footer
    footer: {
        position: "absolute",
        bottom: 22,
        left: 35,
        right: 35,
        paddingTop: 10,
        borderTopWidth: 0.7,
        borderTopColor: colors.border,
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center"
    },

    footerBrand: {
        fontSize: 8,
        color: colors.secondary
    },

    footerPage: {
        fontSize: 8,
        color: colors.secondary
    }
});

// Convert values to printable text
function formatValue(value: unknown): string {
    if (value === null || value === undefined) {
        return "-";
    }

    if (typeof value === "boolean") {
        return t(value ? "Yes" : "No");
    }

    if (typeof value === "object") {
        return JSON.stringify(value);
    }

    return t(String(value));
}

// Render any datapoint, regardless of structure
function renderDataPoint(
    point: Record<string, unknown>,
    index: number
) {
    const fields = Object.entries(point);

    return (
        <View key={index} style={styles.record}>
            {fields.map(([key, value], fieldIndex) => (
                <View
                    key={key}
                    style={[
                        styles.row,
                        fieldIndex % 2 === 0
                            ? styles.rowEven
                            : styles.rowOdd,
                        fieldIndex === fields.length - 1
                            ? styles.rowLast
                            : {}
                    ]}
                    wrap={false}
                >
                    <Text style={styles.name}>
                        {fieldLabel(key)}
                    </Text>

                    <Text style={styles.value}>
                        {formatValue(value)}
                    </Text>
                </View>
            ))}
        </View>
    );
}

export const DiagnosisReport = ({
                                    title, details,
                                    datasets
                                }: DiagnosisReportProps) => {

    return (
        <Document>
            <Page size="A4" style={styles.page}>

                {/* Header */}
                <View style={styles.header}>
                    <Text style={styles.brand}>
                        QUICKDIAGNOSE
                    </Text>

                    <Text style={styles.title}>
                        {title}
                    </Text>

                    <Text style={styles.subtitle}>
                        {t("Generated")}: {new Date().toLocaleString(document.documentElement.lang)}
                    </Text>
                </View>

                {/* All datasets */}
                {datasets.map((dataset, index) => (
                    <View
                        key={`${dataset.name}-${index}`}
                        style={styles.section}
                    >
                        <Text
                            style={styles.sectionTitle}
                            minPresenceAhead={40}
                        >
                            {fieldLabel(dataset.name)}
                        </Text>

                        {dataset.datapoints.length === 0 ? (
                            <Text style={styles.empty}>
                                {t("No data available")}
                            </Text>
                        ) : (
                            dataset.datapoints.map((point, i) =>
                                renderDataPoint(point, i)
                            )
                        )}
                    </View>
                ))}

                {details && <ErrorDetailReport report={details} />}

                {/* Footer */}
                <View style={styles.footer} fixed>
                    <Text style={styles.footerBrand}>
                        QuickDiagnose | {t("Vehicle Diagnostics")}
                    </Text>

                    <Text
                        style={styles.footerPage}
                        render={({ pageNumber, totalPages }) =>
                            `${t("Page")} ${pageNumber} ${t("of")} ${totalPages}`
                        }
                    />
                </View>

            </Page>
        </Document>
    );
};
