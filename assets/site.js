"use strict";

// Light/dark theme toggle (light by default; the choice is remembered when storage is available).
const themeToggle = document.querySelector(".theme-toggle");
if (themeToggle) {
  const update = () => {
    const isDark = document.documentElement.dataset.theme === "dark";
    const label = `Switch to ${isDark ? "light" : "dark"} mode`;
    themeToggle.setAttribute("aria-label", label);
    themeToggle.title = label;
    document.querySelector('meta[name="theme-color"]').content = isDark ? "#15181c" : "#ffffff";
  };
  update();
  themeToggle.hidden = false;
  themeToggle.addEventListener("click", () => {
    const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    try { localStorage.setItem("amin-theme", next); } catch { /* Switching still works without storage. */ }
    update();
  });
}

// Show/hide BibTeX entries.
for (const button of document.querySelectorAll(".bib-toggle")) {
  button.addEventListener("click", () => {
    const panel = document.getElementById(button.getAttribute("aria-controls"));
    const open = button.getAttribute("aria-expanded") === "true";
    button.setAttribute("aria-expanded", String(!open));
    panel.hidden = open;
  });
}

// Copy BibTeX to the clipboard, or select it when the clipboard is unavailable.
for (const button of document.querySelectorAll(".copy-bib")) {
  button.addEventListener("click", async () => {
    const citation = document.getElementById(button.dataset.copy);
    const status = document.getElementById("copy-status");
    try {
      if (!navigator.clipboard || !window.isSecureContext) throw new Error("Clipboard unavailable");
      await navigator.clipboard.writeText(citation.textContent.trim());
      button.textContent = "Copied";
      status.textContent = "BibTeX copied to clipboard.";
      window.setTimeout(() => { button.textContent = "Copy"; }, 2000);
    } catch {
      const selection = window.getSelection();
      const range = document.createRange();
      range.selectNodeContents(citation);
      selection.removeAllRanges();
      selection.addRange(range);
      status.textContent = "BibTeX selected. Use your browser's Copy command.";
    }
  });
}

// Highlight the current section in the navigation bar.
const navLinks = Array.from(document.querySelectorAll('nav a[href^="#"]'));
if ("IntersectionObserver" in window && navLinks.length) {
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      for (const link of navLinks) {
        if (link.getAttribute("href") === `#${entry.target.id}`) link.setAttribute("aria-current", "location");
        else link.removeAttribute("aria-current");
      }
    }
  }, { rootMargin: "-80px 0px -65% 0px", threshold: 0 });
  for (const section of document.querySelectorAll("main section[id]")) observer.observe(section);
}
