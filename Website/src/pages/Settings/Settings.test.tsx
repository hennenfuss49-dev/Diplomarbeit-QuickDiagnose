import { fireEvent, render, screen } from "@testing-library/react";
import { Settings } from "./Settings";
import { ThemeProvider } from "../../context/ThemeContext";
import { setLanguage } from "../../i18n";

test("switches the settings language immediately and restores the saved selection", () => {
    setLanguage("en");
    const page = render(<ThemeProvider><Settings /></ThemeProvider>);
    fireEvent.change(screen.getByLabelText("Language"), { target: { value: "de" } });
    expect(screen.getByText("Einstellungen")).toBeInTheDocument();
    expect(screen.getByLabelText("Sprache")).toHaveValue("de");
    expect(document.documentElement.lang).toBe("de");
    jest.isolateModules(() => {
        expect(require("../../i18n").translate("History")).toBe("Verlauf");
    });
    fireEvent.change(screen.getByLabelText("Sprache"), { target: { value: "en" } });
    expect(screen.getByText("Settings")).toBeInTheDocument();
    expect(document.documentElement.lang).toBe("en");
    page.unmount();
    localStorage.clear();
});
