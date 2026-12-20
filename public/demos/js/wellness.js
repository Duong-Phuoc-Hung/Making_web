(function () {
  "use strict";

  var FOCUS_RECS = {
    neck: {
      cardId: "neck",
      summary: "Gợi ý phù hợp: Thiền thở & giải tỏa vai gáy · 60 phút · 480.000đ (giá minh họa)."
    },
    sleep: {
      cardId: "sleep",
      summary: "Gợi ý phù hợp: Tư vấn thói quen nghỉ ngơi · 30 phút · 290.000đ (giá minh họa)."
    },
    deep: {
      cardId: "deep",
      summary: "Gợi ý phù hợp: Trị liệu thảo mộc & đá nóng · 75 phút · 690.000đ (giá minh họa)."
    }
  };

  var BREATH_PHASES = [
    { key: "inhale", label: "Hít vào chậm qua mũi", seconds: 4 },
    { key: "hold", label: "Giữ hơi nhẹ nhàng", seconds: 7 },
    { key: "exhale", label: "Thở ra dài qua miệng", seconds: 8 }
  ];

  function initFocusRecommender() {
    var buttons = document.querySelectorAll("[data-focus]");
    var cards = document.querySelectorAll(".service-card[data-focus-card]");
    var noteEl = document.getElementById("ay-focus-note");
    if (!buttons.length || !cards.length) return;

    function selectFocus(key) {
      var rec = FOCUS_RECS[key];
      if (!rec) return;
      buttons.forEach(function (btn) {
        btn.setAttribute("aria-pressed", btn.getAttribute("data-focus") === key ? "true" : "false");
      });
      cards.forEach(function (card) {
        card.classList.toggle("is-recommended", card.getAttribute("data-focus-card") === rec.cardId);
      });
      if (noteEl) {
        noteEl.textContent = rec.summary;
      }
    }

    buttons.forEach(function (btn) {
      btn.addEventListener("click", function () {
        var key = btn.getAttribute("data-focus");
        if (key) selectFocus(key);
      });
    });
  }

  function initBreathingPacer() {
    var toggleBtn = document.getElementById("breath-toggle");
    var resetBtn = document.getElementById("breath-reset");
    var orbEl = document.getElementById("breath-orb");
    var timerEl = document.getElementById("breath-timer");
    var phaseEl = document.getElementById("breath-phase");
    var cycleEl = document.getElementById("breath-cycle");
    if (!toggleBtn || !resetBtn || !orbEl || !timerEl || !phaseEl) return;

    var timerId = null;
    var isRunning = false;
    var phaseIndex = 0;
    var remaining = BREATH_PHASES[0].seconds;
    var cycleCount = 0;

    function clearTimer() {
      if (timerId !== null) {
        window.clearInterval(timerId);
        timerId = null;
      }
    }

    function updatePhaseAnnouncement(phaseLabel) {
      phaseEl.textContent = phaseLabel;
    }

    function renderIdleState() {
      orbEl.setAttribute("data-phase", "idle");
      timerEl.textContent = "4·7·8";
      phaseEl.textContent = "Sẵn sàng · Nhấn bắt đầu khi bạn ngồi thoải mái";
      if (cycleEl) cycleEl.textContent = "Chu kỳ: 0";
      toggleBtn.textContent = "Bắt đầu nhịp thở";
      toggleBtn.setAttribute("aria-pressed", "false");
    }

    function renderActiveStep(phaseChanged) {
      var phase = BREATH_PHASES[phaseIndex];
      orbEl.setAttribute("data-phase", phase.key);
      timerEl.textContent = remaining + "s";
      if (phaseChanged) {
        updatePhaseAnnouncement(phase.label + " (" + phase.seconds + " giây)");
      }
      if (cycleEl) cycleEl.textContent = "Chu kỳ: " + (cycleCount + 1);
    }

    function tick() {
      remaining -= 1;
      if (remaining > 0) {
        renderActiveStep(false);
        return;
      }
      phaseIndex += 1;
      if (phaseIndex >= BREATH_PHASES.length) {
        phaseIndex = 0;
        cycleCount += 1;
      }
      remaining = BREATH_PHASES[phaseIndex].seconds;
      renderActiveStep(true);
    }

    function startPacer() {
      if (isRunning) return;
      isRunning = true;
      toggleBtn.textContent = "Tạm dừng";
      toggleBtn.setAttribute("aria-pressed", "true");
      renderActiveStep(true);
      timerId = window.setInterval(tick, 1000);
    }

    function pausePacer() {
      if (!isRunning) return;
      isRunning = false;
      clearTimer();
      toggleBtn.textContent = "Tiếp tục";
      toggleBtn.setAttribute("aria-pressed", "false");
      phaseEl.textContent = "Đã tạm dừng · Nhấn tiếp tục hoặc đặt lại";
    }

    function resetPacer() {
      isRunning = false;
      clearTimer();
      phaseIndex = 0;
      remaining = BREATH_PHASES[0].seconds;
      cycleCount = 0;
      renderIdleState();
    }

    toggleBtn.addEventListener("click", function () {
      if (isRunning) {
        pausePacer();
      } else {
        startPacer();
      }
    });

    function handleVisibilityChange() {
      if (document.hidden && isRunning) pausePacer();
    }

    resetBtn.addEventListener("click", resetPacer);
    document.addEventListener("visibilitychange", handleVisibilityChange);
    window.addEventListener("pagehide", function () {
      clearTimer();
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    });

    renderIdleState();
  }

  document.addEventListener("DOMContentLoaded", function () {
    initFocusRecommender();
    initBreathingPacer();
  });
})();
