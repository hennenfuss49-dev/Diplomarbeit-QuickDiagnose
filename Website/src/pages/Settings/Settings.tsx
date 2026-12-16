import { useLanguage } from "../../i18n";
//stles
import './Settings.css'
import {TabView} from "../../components/TabComponent/TabView";
import {TabViewPage} from "../../components/TabComponent/TabViewPage";
import {useTheme} from "../../hooks/useTheme";
import {getConnectionType, setConnectionType} from "../../Services/ServiceFactory";
import {useState} from "react";

export const Settings = () => {
    const { lang, t, setLanguage } = useLanguage();
    const { toggleTheme, mode } = useTheme();

    const [currentConnectionType, setCurrentConnectionType] = useState(() => {
        return getConnectionType();
    });

    return (
        <div >
            <h1>{t("Settings")}</h1>
            <TabView title={t("Settings")}  buttons={[
                { key: "general", title: t("General") },
                { key: "security", title: t("Security") },
                { key: "services", title: t("Services") },
            ]}>
                <TabViewPage key={"services"} title={t("Services")} >
                    <div className={"tabViewPageEntry"}>
                        <label htmlFor="service">{t("Connection Service")}</label>
                        <select id="service" name="service"   value={currentConnectionType}
                                onChange={(e) => {
                                    setConnectionType(e.target.value as "websocket" | "bluetooth")
                                    setCurrentConnectionType(e.target.value as "websocket" | "bluetooth")
                                }}>
                            <option value="websocket">Websocket</option>
                            <option value="bluetooth">Bluetooth</option>
                        </select>
                    </div>
                </TabViewPage>
                <TabViewPage key={"security"} title={t("Security")} >

                </TabViewPage>
                <TabViewPage key={"general"} title={t("General")} >
                    <div className={"tabViewPageEntry"}>
                        <label htmlFor="appearance">{t("Appearance")}</label>
                        <select id="appearance" name="appearance"   value={mode}
                                onChange={(e) => toggleTheme(e.target.value)}>
                            <option value="dark">{t("Dark")}</option>
                            <option value="light">{t("Light")}</option>
                        </select>
                    </div>
                    <div className="tabViewPageEntry">
                        <label htmlFor="language">{t("Language")}</label>
                        <select id="language" value={lang}
                                onChange={e => setLanguage(e.target.value === "de" ? "de" : "en")}>
                            <option value="de" lang="de">Deutsch</option>
                            <option value="en" lang="en">English</option>
                        </select>
                    </div>
                </TabViewPage>
            </TabView>
        </div>
    );
};
