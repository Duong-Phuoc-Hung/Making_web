"use strict";

(() => {
  const DEPT_LABELS = {
    all: "Tất cả phòng ban",
    procurement: "Mua hàng",
    accounting: "Kế toán",
    legal: "Pháp chế"
  };

  function initKanbanFilter() {
    const filterButtons = Array.from(document.querySelectorAll(".kf-filter-btn[data-dept]"));
    const tasks = Array.from(document.querySelectorAll(".saas-ui-task[data-dept]"));
    const columns = Array.from(document.querySelectorAll(".saas-ui-col"));
    const statusEl = document.getElementById("kf-kanban-status");

    if (filterButtons.length === 0 || tasks.length === 0) return;

    function applyDepartmentFilter(deptKey) {
      let visibleTotal = 0;

      for (const btn of filterButtons) {
        const isActive = btn.dataset.dept === deptKey;
        btn.setAttribute("aria-pressed", isActive ? "true" : "false");
      }

      for (const task of tasks) {
        const match = deptKey === "all" || task.dataset.dept === deptKey;
        task.hidden = !match;
        if (match) visibleTotal += 1;
      }

      for (const col of columns) {
        const colTasks = Array.from(col.querySelectorAll(".saas-ui-task[data-dept]"));
        const colVisible = colTasks.filter((item) => !item.hidden).length;
        const countBadge = col.querySelector(".saas-ui-col-count");
        const emptyHint = col.querySelector(".saas-ui-empty");

        if (countBadge) {
          countBadge.textContent = String(colVisible);
        }
        if (emptyHint) {
          emptyHint.hidden = colVisible > 0;
        }
      }

      if (statusEl) {
        const label = DEPT_LABELS[deptKey] || DEPT_LABELS.all;
        statusEl.textContent = `SLA 99,4% · ${visibleTotal} phiếu (${label})`;
      }
    }

    for (const btn of filterButtons) {
      btn.addEventListener("click", () => {
        const deptKey = btn.dataset.dept || "all";
        applyDepartmentFilter(deptKey);
      });
    }

    applyDepartmentFilter("all");
  }

  function initBillingToggle() {
    const billingButtons = Array.from(document.querySelectorAll(".kf-billing-btn[data-billing]"));
    const planPrices = Array.from(document.querySelectorAll(".saas-plan-price[data-monthly][data-annual]"));
    const planCycles = Array.from(document.querySelectorAll(".saas-plan-cycle[data-monthly-note][data-annual-note]"));
    const noteEl = document.getElementById("kf-billing-note");

    if (billingButtons.length === 0 || planPrices.length === 0) return;

    function applyBillingCycle(cycle) {
      const isAnnual = cycle === "annual";

      for (const btn of billingButtons) {
        const isActive = btn.dataset.billing === cycle;
        btn.setAttribute("aria-pressed", isActive ? "true" : "false");
      }

      for (const priceEl of planPrices) {
        const amountEl = priceEl.querySelector(".kf-price-amount");
        if (!amountEl) continue;
        amountEl.textContent = isAnnual
          ? (priceEl.dataset.annual || priceEl.dataset.monthly || "")
          : (priceEl.dataset.monthly || "");
      }

      for (const cycleEl of planCycles) {
        cycleEl.textContent = isAnnual
          ? (cycleEl.dataset.annualNote || "")
          : (cycleEl.dataset.monthlyNote || "");
      }

      if (noteEl) {
        noteEl.textContent = isAnnual
          ? "Đang xem giá minh họa chu kỳ năm (giảm 20% so với thanh toán từng tháng)."
          : "Đang xem giá minh họa thanh toán theo tháng.";
      }
    }

    for (const btn of billingButtons) {
      btn.addEventListener("click", () => {
        const cycle = btn.dataset.billing === "annual" ? "annual" : "monthly";
        applyBillingCycle(cycle);
      });
    }

    applyBillingCycle("monthly");
  }

  initKanbanFilter();
  initBillingToggle();
})();
