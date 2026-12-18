"use strict";

(() => {
  const TELEMETRY_MODES = {
    failover: {
      summary: "p99 38ms | Multi-GPU Auto-Failover ON | ap-southeast-1 -> sg2 < 150ms",
      rows: [
        {
          stage: "ROUTE / PRIMARY",
          cmd: "vllm-cluster-sg1 -> 200 OK (64 req/s)",
          metric: "TTFT 34ms · p99 38ms"
        },
        {
          stage: "FAILOVER / STANDBY",
          cmd: "healthcheck tensorrt-sg2 [hot-standby]",
          metric: "Chuyển tải < 118ms"
        },
        {
          stage: "TELEMETRY / OTEL",
          cmd: "trace_id=9f3a... · circuit-breaker CLOSED",
          metric: "99,98% uptime"
        }
      ]
    },
    pii: {
      summary: "PII Edge Redaction ON | 0 payload leaks | TLS 1.3 BYOC Isolation",
      rows: [
        {
          stage: "EDGE / SCANNER",
          cmd: "pii-mask[cccd, phone, tax_id, api_key]",
          metric: "0,9ms overhead"
        },
        {
          stage: "FIREWALL / PROMPT",
          cmd: "policy-guard v3.2 · injection-score=0.02",
          metric: "0 leaks · PASS"
        },
        {
          stage: "AUDIT / VAULT",
          cmd: "token-map sealed in VPC KMS (no retrain)",
          metric: "ISO-27001 ready"
        }
      ]
    },
    cache: {
      summary: "Semantic Cache 38%–44% hit | redis-vec cosine>=0.94 | FinOps Saving ON",
      rows: [
        {
          stage: "CACHE / LOOKUP",
          cmd: "redis-vec@ap-southeast-1 (cosine=0.962)",
          metric: "HIT · 6ms response"
        },
        {
          stage: "TOKEN / SAVED",
          cmd: "prompt-cache[system_v4 + rag_ctx]",
          metric: "38%–44% cost saved"
        },
        {
          stage: "QUOTA / TENANT",
          cmd: "dept=support-bot · budget-cap=72%",
          metric: "Auto-throttle ready"
        }
      ]
    }
  };

  function initTelemetryModes() {
    const modeButtons = Array.from(document.querySelectorAll(".pro-mode-btn[data-mode]"));
    const summaryEl = document.getElementById("vectra-console-summary");
    const rowElements = Array.from(document.querySelectorAll("#vectra-trace-rows .pro-console-row"));

    if (modeButtons.length === 0 || rowElements.length === 0) return;

    function applyTelemetryMode(modeKey) {
      const config = TELEMETRY_MODES[modeKey] || TELEMETRY_MODES.failover;

      for (const btn of modeButtons) {
        const isActive = btn.dataset.mode === modeKey;
        btn.setAttribute("aria-pressed", isActive ? "true" : "false");
      }

      if (summaryEl) {
        summaryEl.textContent = config.summary;
      }

      config.rows.forEach((rowData, index) => {
        const rowEl = rowElements[index];
        if (!rowEl) return;
        const stageEl = rowEl.querySelector(".pro-trace-stage");
        const cmdEl = rowEl.querySelector(".pro-trace-cmd");
        const metricEl = rowEl.querySelector(".pro-trace-metric");

        if (stageEl) stageEl.textContent = rowData.stage;
        if (cmdEl) cmdEl.textContent = rowData.cmd;
        if (metricEl) metricEl.textContent = rowData.metric;
      });
    }

    for (const btn of modeButtons) {
      btn.addEventListener("click", () => {
        const modeKey = btn.dataset.mode || "failover";
        applyTelemetryMode(modeKey);
      });
    }

    applyTelemetryMode("failover");
  }

  function initVolumeSlider() {
    const slider = document.getElementById("vectra-volume-slider");
    const volumeValueEl = document.getElementById("vectra-volume-value");
    const savingsEl = document.getElementById("vectra-est-savings");
    const latencyEl = document.getElementById("vectra-est-latency");
    const cachedTokensEl = document.getElementById("vectra-est-cached");
    const clusterEl = document.getElementById("vectra-est-cluster");
    const liveNoteEl = document.getElementById("vectra-estimator-note");

    if (!slider) return;

    function computeMetrics(millions) {
      const vol = Math.min(500, Math.max(10, Number(millions) || 120));
      const hitRate = Math.min(44, Math.round(32 + (vol / 500) * 12));
      const savedMillions = ((vol * hitRate) / 100).toFixed(1).replace(".", ",");
      const p99Ms = Math.max(26, Math.round(43 - (hitRate - 32) * 1.1));
      let clusterProfile = "1x H100 · BYOC Standard";
      if (vol >= 250) {
        clusterProfile = "4x H100 Multi-AZ · Auto-Scale";
      } else if (vol >= 100) {
        clusterProfile = "2x H100 · Active-Standby";
      }
      return { vol, hitRate, savedMillions, p99Ms, clusterProfile };
    }

    function renderMetrics(announce) {
      const m = computeMetrics(slider.value);

      if (volumeValueEl) volumeValueEl.textContent = `${m.vol}M tokens / tháng`;
      if (savingsEl) savingsEl.textContent = `~${m.hitRate}% chi phí`;
      if (latencyEl) latencyEl.textContent = `${m.p99Ms} ms p99`;
      if (cachedTokensEl) cachedTokensEl.textContent = `${m.savedMillions}M tokens`;
      if (clusterEl) clusterEl.textContent = m.clusterProfile;

      if (announce && liveNoteEl) {
        liveNoteEl.textContent = `Ước tính minh họa cho ${m.vol}M tokens/tháng: tiết kiệm ~${m.hitRate}% (${m.savedMillions}M cached), p99 ${m.p99Ms}ms trên ${m.clusterProfile}.`;
      }
    }

    slider.addEventListener("input", () => {
      renderMetrics(false);
    });

    slider.addEventListener("change", () => {
      renderMetrics(true);
    });

    renderMetrics(true);
  }

  initTelemetryModes();
  initVolumeSlider();
})();
