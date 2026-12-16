import { useEffect } from "react";

export default function ThemeFavicon() {
  useEffect(() => {
    const darkMode = window.matchMedia("(prefers-color-scheme: dark)");

    const updateFavicon = () => {
      const favicon = document.querySelector<HTMLLinkElement>('link[rel="icon"]');

      if (favicon) {
        favicon.href = darkMode.matches ? "/favicon-dark.ico" : "/favicon-light.ico";
      }
    };

    updateFavicon();

    darkMode.addEventListener("change", updateFavicon);

    return () => {
      darkMode.removeEventListener("change", updateFavicon);
    };
  }, []);

  return null;
}
