"use strict";

(() => {
  const help = document.querySelector("#help");
  const open = document.querySelector("#open-help");
  const close = document.querySelector("#close-help");
  const fullscreen = document.querySelector("#fullscreen");
  const canvas = document.querySelector("#scene");
  const status = document.querySelector("#status");
  open.addEventListener("click", () => help.showModal());
  close.addEventListener("click", () => help.close());
  document.querySelector("#start-zero").addEventListener("click", () => help.close());
  fullscreen.addEventListener("click", async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await document.documentElement.requestFullscreen();
      canvas.focus({ preventScroll: true });
    } catch {
      status.textContent = "Browser fullscreen is unavailable. The vault still fills this window.";
    }
  });
  document.addEventListener("fullscreenchange", () => {
    const expanded = !!document.fullscreenElement;
    const label = expanded ? "Exit full screen" : "Full screen";
    fullscreen.title = label;
    fullscreen.setAttribute("aria-label", label);
    fullscreen.querySelector("use").setAttribute("href", expanded ? "icons.svg#compress" : "icons.svg#expand");
  });
})();
