import {ReactNode, useState} from "react";
import arrowDown from "../assets/img/dropDown/ArrowDown.png";
import "./DropDownComponent.css";

interface DropDownComponentProps {
    title: string | undefined;
    children: ReactNode;
}

export const DropDownComponent = (props: DropDownComponentProps) => {
    const [showContent, setShowContent] = useState(false);
    return (
        <div className={"dropDown"}>
            <div className={"dropDownHeader"}>
                <h3 className={"dropDownTitle"}>{props.title}</h3>
                <button
                    type="button"
                    className="dropDownButton"
                    aria-label={props.title || "Details"}
                    aria-expanded={showContent}
                    onClick={() => setShowContent(prev => !prev)}
                >
                    <img src={arrowDown} alt="" />
                </button>
            </div>
            <div className="dropDownPanel" inert={!showContent}>
                <div className="dropDownContent">{props.children}</div>
            </div>
        </div>
    );
};
