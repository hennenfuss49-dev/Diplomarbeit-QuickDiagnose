import { useEffect, useRef, useState } from "react";
import { fieldLabel, useLanguage } from "../i18n";
import type { DatasetStore } from "../context/DataContext";
import { sections, Section } from "../Services/OBDexService";
import { PDFReportService } from "../Services/PDFReportService";
import "./ModalView.css";

interface ModalViewProps {
    datasets: DatasetStore;
    onClose: () => void;
}

function toggle<T>(values: T[], key: T) {
    return values.includes(key) ? values.filter(value => value !== key) : [...values, key];
}

export const ModalView = ({ datasets, onClose }: ModalViewProps) => {
    const { lang, t } = useLanguage();
    const dialog = useRef<HTMLDialogElement>(null);
    const names = Object.keys(datasets);
    const [selected, setSelected] = useState(names);
    const [options, setOptions] = useState<Section[]>(["Description", "Possible causes", "Typical symptoms"]);
    const [busy, setBusy] = useState(false);
    const [failed, setFailed] = useState(false);
    const included = names.filter(name => selected.includes(name));
    const withCodes = included.includes("error_codes");
    const hasCodes = withCodes && datasets.error_codes.some(p => typeof p.code === "string" && p.code.trim());

    useEffect(() => {
        const node = dialog.current!;
        node.showModal();
        return () => node.close();
    }, []);

    async function download() {
        setBusy(true);
        setFailed(false);
        try {
            await PDFReportService.generateReport({
                title: "QuickDiagnose - " + t("Vehicle Report"),
                filename: lang === "de" ? "Fahrzeugbericht.pdf" : "Vehicle_Diagnosis.pdf",
                datasets: included.map(name => ({ name, type: "dataset", datapoints: datasets[name] })),
                sections: hasCodes ? options : []
            });
            onClose();
        } catch {
            setFailed(true);
            setBusy(false);
        }
    }

    return (
        <dialog ref={dialog} className="reportDialog" aria-labelledby="reportTitle"
                onCancel={event => busy ? event.preventDefault() : onClose()}>
            <header>
                <h2 id="reportTitle">{t("Generate PDF Report")}</h2>
                <button disabled={busy} onClick={onClose} aria-label={t("Close")}>×</button>
            </header>
            <div className="reportBody">
                <fieldset disabled={busy}>
                    <legend>{t("Report contents")}</legend>
                    {names.map(name => (
                        <label key={name}>
                            <input type="checkbox" checked={selected.includes(name)}
                                   onChange={() => setSelected(toggle(selected, name))}/>
                            {fieldLabel(name)}
                            <small>{datasets[name].length}</small>
                        </label>
                    ))}
                    {!included.length && <p>{t(names.length ? "Select at least one dataset." : "Connect your vehicle to receive data.")}</p>}
                </fieldset>
                <fieldset disabled={busy || !hasCodes}>
                    <legend>{t("OBDex details")}</legend>
                    {hasCodes ? <>
                        {sections.map(section => (
                            <label key={section}>
                                <input type="checkbox" checked={options.includes(section)}
                                       onChange={() => setOptions(toggle(options, section))}/>
                                {t(section)}
                            </label>
                        ))}
                        <p>{t("Requires internet on first use.")} {t("Unavailable fields are omitted.")}</p>
                    </> : <p>{t(withCodes ? "No codes to look up." : "Select error codes to include details.")}</p>}
                </fieldset>
                {failed && <p role="alert">{t("Export failed. Please try again.")}</p>}
            </div>
            <footer>
                <button disabled={busy} onClick={onClose}>{t("Cancel")}</button>
                <button disabled={busy || !included.length} onClick={download}>
                    {t(busy ? "Generating PDF…" : "Export PDF")}
                </button>
            </footer>
        </dialog>
    );
};
