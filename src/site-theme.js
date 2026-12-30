import { useEffect, useRef, useState } from "react";
import { readThemeCookie, rememberThemeCookie } from "./preference-cookies.js";

export function themeSchedule(now) {
  const hour = now.getHours();
  const next = new Date(now);
  if (hour < 6) next.setHours(6, 0, 0, 0);
  else if (hour < 18) next.setHours(18, 0, 0, 0);
  else {
    next.setDate(next.getDate() + 1);
    next.setHours(6, 0, 0, 0);
  }
  return { theme: hour < 6 || hour >= 18 ? "dark" : "light", next: next.getTime() };
}

function activeTheme(now, manual) {
  const override = manual?.expires > now.getTime() ? manual : readThemeCookie();
  return override?.expires > now.getTime() ? override.theme : themeSchedule(now).theme;
}

export function initializeTheme() {
  document.documentElement.dataset.theme = activeTheme(new Date());
}

export function useSiteTheme() {
  const [theme, setTheme] = useState("dark");
  const manual = useRef(null);

  function apply(value) {
    document.documentElement.dataset.theme = value;
    setTheme(value);
  }

  useEffect(() => {
    let timer;
    function refresh() {
      window.clearTimeout(timer);
      const now = new Date();
      apply(activeTheme(now, manual.current));
      timer = window.setTimeout(refresh, Math.min(themeSchedule(now).next - now.getTime(), 60000));
    }

    refresh();
    window.addEventListener("pageshow", refresh);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("pageshow", refresh);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, []);

  function toggle() {
    const now = new Date();
    const current = activeTheme(now, manual.current);
    const next = current === "dark" ? "light" : "dark";
    manual.current = { theme: next, expires: themeSchedule(now).next };
    rememberThemeCookie(manual.current, now.getTime());
    apply(next);
  }

  return { theme, toggle };
}
