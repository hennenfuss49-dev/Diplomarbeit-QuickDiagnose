import { loadDatabase } from "../../Services/OBDexService";
import { useLanguage } from "../../i18n";
import "./ErrorCodeDetailPage.css";
import { Link, useParams } from "react-router-dom";
import { useEffect, useState } from "react";
import type { ErrorDetail } from "../../types/ErrorDetail";
import { DropDownComponent } from "../../components/DropDownComponent";

function Facts({ title, rows }: {
    title: string;
    rows: Record<string, string | boolean | undefined>;
}) {
    const { t } = useLanguage();
    const entries = Object.entries(rows).filter(([, value]) => value !== undefined && value !== "");
    if (!entries.length) return null;

    return (
        <DropDownComponent title={title}>
            <dl>
                {entries.map(([label, value]) => (
                    <div key={label}>
                        <dt>{t(label)}</dt>
                        <dd>{t(typeof value === "boolean" ? (value ? "Yes" : "No") : value ?? "")}</dd>
                    </div>
                ))}
            </dl>
        </DropDownComponent>
    );
}

export const ErrorCodeDetailPage = () => {
    const { lang, t } = useLanguage();
    const code = useParams().code?.toUpperCase();
    const [codes, setCodes] = useState<Map<string, ErrorDetail>>();
    const [failed, setFailed] = useState(false);

    useEffect(() => {
        let active = true;
        loadDatabase().then(data => {
            if (active) setCodes(data);
        }).catch(() => {
            if (active) setFailed(true);
        });
        return () => { active = false; };
    }, []);

    const detail = codes?.get(code ?? "");
    const message = failed ? "Could not load OBDex data."
        : codes ? "No OBDex entry for this code." : "Loading details…";

    return (
        <main className="errorDetail" key={code}>
            <header>
                <Link to="/errorCodes">← {t("All error codes")}</Link>
                <h1><code>{code}</code> {detail?.title[lang] ?? detail?.title.en}</h1>
                {detail ? <span>{t(detail.category)}</span> : <span role="status">{t(message)}</span>}
            </header>
            {detail && <DetailSections detail={detail} />}
        </main>
    );
};

function DetailSections({ detail }: { detail: ErrorDetail }) {
    const { lang, t } = useLanguage();
    const { repair, flags, applies_to, symptoms, common_causes, related_codes,
        affected_components, description, references, sources, reviewed } = detail;
    const text = description?.[lang] ?? description?.en ?? description?.de;
    const costs = repair?.estimated_cost_eur;
    const hours = repair?.estimated_hours;

    return (
        <>
            {text && <DropDownComponent title={t("Description")}><p>{text}</p></DropDownComponent>}

            {!!affected_components?.length && (
                <DropDownComponent title={t("Affected components")}>
                    <ul>{affected_components.map(part => <li key={part}>{t(part.replace(/_/g, " "))}</li>)}</ul>
                </DropDownComponent>
            )}

            {!!common_causes?.length && (
                <DropDownComponent title={t("Possible causes")}>
                    <table>
                        <thead><tr><th>{t("Cause")}</th><th>{t("Likelihood")}</th></tr></thead>
                        <tbody>
                            {common_causes.map(cause => (
                                <tr key={cause.id}>
                                    <td>{cause.label[lang] ?? cause.label.en}</td>
                                    <td><span className={cause.likelihood}>{t(cause.likelihood)}</span></td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </DropDownComponent>
            )}

            {!!symptoms?.length && (
                <DropDownComponent title={t("Typical symptoms")}>
                    <ul>{symptoms.map((item, index) => <li key={index}>{item[lang] ?? item.en}</li>)}</ul>
                </DropDownComponent>
            )}

            <Facts title={t("Repair estimates")} rows={{
                "Difficulty": repair?.difficulty?.replace(/_/g, " "),
                "DIY possible": repair?.diy_possible,
                "Estimated cost": costs && "€" + costs.map(n => n.toLocaleString(lang)).join(" – €"),
                "Estimated time": hours && hours.map(n => n.toLocaleString(lang)).join(" – ") + " h"
            }} />

            <Facts title={t("Technical characteristics")} rows={{
                "Malfunction indicator lamp (MIL)": flags?.mil,
                "Emissions relevant": flags?.emissions_relevant,
                "Drive cycle required": flags?.drive_cycle_required,
                "Limp mode possible": flags?.limp_mode_possible
            }} />

            {!!related_codes?.length && (
                <DropDownComponent title={t("Related codes")}>
                    <nav>{related_codes.map(id => <Link key={id} to={"/errorCodes/" + id}>{id}</Link>)}</nav>
                </DropDownComponent>
            )}

            <Facts title={t("Vehicle applicability")} rows={{
                "Engines": applies_to?.engines?.join(", "),
                "Models": applies_to?.models?.join(", "),
                "Model years": applies_to?.years?.join(" – ")
            }} />

            <DropDownComponent title={t("Sources and references")}>
                <p>OBDex{reviewed && " · " + t("Last reviewed") + " " + reviewed}</p>
                <ul>
                    {Array.from(new Set([...sources, ...(references ?? [])])).map(source => (
                        <li key={source}>
                            {/^https?:\/\//i.test(source)
                                ? <a href={source} target="_blank" rel="noreferrer">{source}</a>
                                : source}
                        </li>
                    ))}
                </ul>
            </DropDownComponent>
        </>
    );
}
