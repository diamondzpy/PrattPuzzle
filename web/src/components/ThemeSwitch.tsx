import { useState } from "react";
import { Icon } from "./Icons";

const THEME_KEY = "pratt-theme";

function savedTheme() {
  try {
    return localStorage.getItem(THEME_KEY) === "dark";
  } catch {
    return false;
  }
}

export function ThemeSwitch() {
  const [dark, setDark] = useState(savedTheme);

  function toggleTheme() {
    setDark(!dark);
    try {
      localStorage.setItem(THEME_KEY, dark ? "light" : "dark");
    } catch {
      // The switch also works without persistent storage.
    }
  }

  return (
    <button className="theme-switch" type="button" role="switch" aria-checked={dark}
      aria-label="Dark mode" onClick={toggleTheme}>
      <Icon name="sun" size={18} />
      <Icon name="moon" size={18} />
    </button>
  );
}
