// SPDX-License-Identifier: GPL-3.0-or-later

// Light or dark theme of the landing page. Without a choice the page follows
// the system. This file is loaded in the head, before the page is drawn, so a
// visitor who chose a theme never sees the other one flash. The button is
// written with `hidden`, so nothing dead shows where scripts do not run.

(() => {
  const KEY = "elzevir-theme";
  const root = document.documentElement;

  // Storage can be blocked by the browser: the choice then lasts for the page.
  const read = () => {
    try {
      return localStorage.getItem(KEY);
    } catch {
      return null;
    }
  };
  const keep = (theme) => {
    try {
      localStorage.setItem(KEY, theme);
    } catch {
      // Nothing to do: the theme is already applied to this page.
    }
  };

  const chosen = read();
  if (chosen === "light" || chosen === "dark") {
    root.dataset.theme = chosen;
  }

  document.addEventListener("DOMContentLoaded", () => {
    const button = document.querySelector(".theme-toggle");
    if (!button) {
      return;
    }
    button.hidden = false;
    button.addEventListener("click", () => {
      const system = matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
      const next = (root.dataset.theme ?? system) === "dark" ? "light" : "dark";
      root.dataset.theme = next;
      keep(next);
    });
  });
})();
