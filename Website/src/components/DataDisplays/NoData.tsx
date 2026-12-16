import { useLanguage } from "../../i18n";
import "./NoData.css";

interface NoDataProps {
    message?: string;
}

export const NoData = ({
                           message = "No data available"
                       }: NoDataProps) => {
    const { t } = useLanguage();
    return (
        <div className="noData">
            <span className="noDataIcon">—</span>
            <span>{t(message)}</span>
        </div>
    );
};