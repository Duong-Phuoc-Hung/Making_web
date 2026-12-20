(function () {
  "use strict";

  var MATERIALS = {
    oak: {
      code: "MAT-01 · SMOKED OAK",
      title: "Gỗ sồi trắng hun khói lau dầu",
      origin: "Xuất xứ: Bắc Mỹ · Tẩm sấy chuẩn ẩm 10–12%",
      swatchClass: "forme-swatch forme-swatch--oak",
      finish: "Lau dầu thực vật mờ 5%, giữ nguyên vân nổi tự nhiên",
      acoustic: "Hệ số hấp thụ trung bình 0.18 NRC khi ghép nan tiêu âm",
      care: "Lau ẩm nhẹ định kỳ, phủ dầu bảo dưỡng lại sau mỗi 24 tháng",
      zone: "Hệ tủ cao phòng khách, vách đầu giường, mặt bậc cầu thang"
    },
    travertine: {
      code: "MAT-02 · HONED TRAVERTINE",
      title: "Đá Travertine mài mờ lỗ rỗng tự nhiên",
      origin: "Xuất xứ: Tivoli · Đổ keo khoáng chống thấm bề mặt",
      swatchClass: "forme-swatch forme-swatch--travertine",
      finish: "Mài honed lì không bóng gương, bo cạnh R3 chống sứt",
      acoustic: "Tạo khối nhiệt ổn định, kết hợp thảm len để cân bằng vang",
      care: "Tránh dung dịch tẩy axit mạnh, lau bằng nước sạch pH trung tính",
      zone: "Đảo bếp trung tâm, bệ lavabo phòng tắm và bệ lò sưởi"
    },
    lime: {
      code: "MAT-03 · MINERAL LIME",
      title: "Vữa vôi khoáng trát bay thủ công",
      origin: "Xuất xứ: Bột đá vôi tôi ủ tự nhiên · Không VOC",
      swatchClass: "forme-swatch forme-swatch--lime",
      finish: "Trát 2 lớp bay thép tạo độ chuyển sắc nhẹ theo góc nắng",
      acoustic: "Bề mặt vi xốp giúp tán xạ âm tần số cao dịu hơn sơn bóng",
      care: "Phủ sáp khoáng bảo vệ tại khu vực hành lang hay chạm tay",
      zone: "Mảng tường giếng trời, phòng ngủ chính và vách phòng đọc"
    }
  };

  function initTypologyFilter() {
    var filterButtons = document.querySelectorAll("[data-typology]");
    var projectCards = document.querySelectorAll(".forme-project-card[data-project-type]");
    var ledgerRows = document.querySelectorAll(".demo-ledger-row[data-project-type]");
    var statusEl = document.getElementById("forme-filter-status");
    if (!filterButtons.length || !projectCards.length) return;

    function applyFilter(selected) {
      var visibleCount = 0;
      projectCards.forEach(function (card) {
        var match = selected === "all" || card.getAttribute("data-project-type") === selected;
        card.hidden = !match;
        if (match) visibleCount += 1;
      });
      ledgerRows.forEach(function (row) {
        var match = selected === "all" || row.getAttribute("data-project-type") === selected;
        row.hidden = !match;
      });
      filterButtons.forEach(function (btn) {
        var isCurrent = btn.getAttribute("data-typology") === selected;
        btn.setAttribute("aria-pressed", isCurrent ? "true" : "false");
      });
      if (statusEl) {
        statusEl.textContent = "Hiển thị " + visibleCount + " / " + projectCards.length + " công trình tiêu biểu";
      }
    }

    filterButtons.forEach(function (btn) {
      btn.addEventListener("click", function () {
        var typology = btn.getAttribute("data-typology") || "all";
        applyFilter(typology);
      });
    });
  }

  function initMaterialInspector() {
    var tabs = Array.prototype.slice.call(document.querySelectorAll("[data-material]"));
    var swatchEl = document.getElementById("mat-swatch");
    var titleEl = document.getElementById("mat-title");
    var originEl = document.getElementById("mat-origin");
    var finishEl = document.getElementById("mat-finish");
    var acousticEl = document.getElementById("mat-acoustic");
    var careEl = document.getElementById("mat-care");
    var zoneEl = document.getElementById("mat-zone");
    if (!tabs.length || !titleEl) return;

    function selectMaterial(key) {
      var spec = MATERIALS[key];
      if (!spec) return;
      tabs.forEach(function (tab) {
        var active = tab.getAttribute("data-material") === key;
        tab.setAttribute("aria-selected", active ? "true" : "false");
        tab.setAttribute("tabindex", active ? "0" : "-1");
      });
      if (swatchEl) swatchEl.className = spec.swatchClass;
      titleEl.textContent = spec.title;
      if (originEl) originEl.textContent = spec.code + " · " + spec.origin;
      if (finishEl) finishEl.textContent = spec.finish;
      if (acousticEl) acousticEl.textContent = spec.acoustic;
      if (careEl) careEl.textContent = spec.care;
      if (zoneEl) zoneEl.textContent = spec.zone;
    }

    tabs.forEach(function (tab, index) {
      tab.addEventListener("click", function () {
        var key = tab.getAttribute("data-material");
        if (key) selectMaterial(key);
      });

      tab.addEventListener("keydown", function (event) {
        var nextIndex = index;
        if (event.key === "ArrowDown" || event.key === "ArrowRight") {
          nextIndex = (index + 1) % tabs.length;
        } else if (event.key === "ArrowUp" || event.key === "ArrowLeft") {
          nextIndex = (index - 1 + tabs.length) % tabs.length;
        } else if (event.key === "Home") {
          nextIndex = 0;
        } else if (event.key === "End") {
          nextIndex = tabs.length - 1;
        } else {
          return;
        }
        event.preventDefault();
        var nextTab = tabs[nextIndex];
        var key = nextTab.getAttribute("data-material");
        if (key) selectMaterial(key);
        nextTab.focus();
      });
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    initTypologyFilter();
    initMaterialInspector();
  });
})();
