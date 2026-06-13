import { createContext, useEffect, useState } from "react";
import i18n from "../i18n";

const ThemeContext = createContext();

export const ThemeProvider = ({ children }) => {
  const [theme, setTheme] = useState(() =>
    localStorage.getItem("kitchy-theme") || "dark"
  );

  const [lang, setLang] = useState(() =>
    localStorage.getItem("kitchy-lang") || i18n.language || "en"
  );

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("kitchy-theme", theme);
  }, [theme]);

  useEffect(() => {
    i18n.changeLanguage(lang);
    document.documentElement.setAttribute("dir", lang === "ar" ? "rtl" : "ltr");
    document.documentElement.setAttribute("lang", lang);
    localStorage.setItem("kitchy-lang", lang);
  }, [lang]);

  const toggleTheme = () =>
    setTheme((prev) => (prev === "dark" ? "light" : "dark"));

  const toggleLang = () =>
    setLang((prev) => (prev === "en" ? "ar" : "en"));

  return (
    <ThemeContext.Provider
      value={{ theme, toggleTheme, lang, toggleLang }}
    >
      {children}
    </ThemeContext.Provider>
  );
};

export { ThemeContext };
