import { useLanguage } from "../../i18n";
//styles
import './History.css'

export const History = () => {
    const { t } = useLanguage();
    return (
        <>{t("History")}</>
    );
};
