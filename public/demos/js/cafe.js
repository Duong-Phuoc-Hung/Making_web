"use strict";

(() => {
  const tabs = Array.from(document.querySelectorAll('[role="tab"][data-menu-panel]'));
  const panels = Array.from(document.querySelectorAll('[role="tabpanel"][data-panel-id]'));

  const activateTab = (targetId) => {
    for (const tab of tabs) {
      const selected = tab.getAttribute("data-menu-panel") === targetId;
      tab.setAttribute("aria-selected", selected ? "true" : "false");
      tab.setAttribute("tabindex", selected ? "0" : "-1");
    }
    for (const panel of panels) {
      const matches = panel.getAttribute("data-panel-id") === targetId;
      panel.hidden = !matches;
    }
  };

  tabs.forEach((tab, index) => {
    const isInitial = tab.getAttribute("aria-selected") === "true";
    tab.setAttribute("tabindex", isInitial ? "0" : "-1");
    tab.addEventListener("click", () => {
      const targetId = tab.getAttribute("data-menu-panel");
      if (targetId) activateTab(targetId);
    });
    tab.addEventListener("keydown", (event) => {
      let nextIndex = index;
      if (event.key === "ArrowRight" || event.key === "ArrowDown") {
        nextIndex = (index + 1) % tabs.length;
      } else if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
        nextIndex = (index - 1 + tabs.length) % tabs.length;
      } else if (event.key === "Home") {
        nextIndex = 0;
      } else if (event.key === "End") {
        nextIndex = tabs.length - 1;
      } else {
        return;
      }
      event.preventDefault();
      const nextTab = tabs[nextIndex];
      const targetId = nextTab.getAttribute("data-menu-panel");
      if (targetId) activateTab(targetId);
      nextTab.focus();
    });
  });

  const slider = document.getElementById("brew-dose");
  const doseOut = document.getElementById("brew-dose-value");
  const waterOut = document.getElementById("brew-water-value");
  const bloomOut = document.getElementById("brew-bloom-value");
  const timeOut = document.getElementById("brew-time-value");
  const grindOut = document.getElementById("brew-grind-value");

  const updateBrewRatio = () => {
    if (!slider) return;
    const dose = Number(slider.value);
    if (!Number.isFinite(dose)) return;

    const totalWater = Math.round(dose * 16);
    const bloomWater = Math.round(dose * 2.5);
    const totalSeconds = 135 + Math.round((dose - 15) * 5);
    const mins = Math.floor(totalSeconds / 60);
    const secs = String(totalSeconds % 60).padStart(2, "0");

    if (doseOut) doseOut.textContent = `${dose}g`;
    if (waterOut) waterOut.textContent = `${totalWater} ml (1:16)`;
    if (bloomOut) bloomOut.textContent = `${bloomWater} ml · 35 giây`;
    if (timeOut) timeOut.textContent = `${mins}:${secs}`;
    if (grindOut) {
      grindOut.textContent = dose >= 21 ? "Cỡ vừa - thô (750 µm)" : "Cỡ vừa (650 µm)";
    }
  };

  if (slider) {
    slider.addEventListener("input", updateBrewRatio);
    updateBrewRatio();
  }
})();
