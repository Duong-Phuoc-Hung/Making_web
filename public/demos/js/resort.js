(function () {
  "use strict";

  var VILLA_WINGS = {
    garden: {
      title: "Garden Pavilion · 85 m²",
      desc: "Nép dưới tán cây bản địa tầng thấp, ưu tiên bóng râm tự nhiên, hiên gỗ tếch riêng tư và bồn tắm đá ngoài trời.",
      orientation: "Đông Bắc · Đón nắng sớm dịu",
      pool: "Bồn ngâm đá khoáng 8 m²",
      privacy: "Cách biệt tối thiểu 18 m",
      area: "85 m² trong nhà + 24 m² hiên gỗ"
    },
    lagoon: {
      title: "Lagoon Pool Villa · 120 m²",
      desc: "Mặt tiền nhìn thẳng ra hồ nước mặn tĩnh lặng, phù hợp cho gia đình nhỏ hoặc kỳ nghỉ dài ngày cần sự cân bằng.",
      orientation: "Chính Đông · Gió vịnh đối lưu",
      pool: "Hồ bơi nước mặn tràn viền 28 m²",
      privacy: "Cách biệt tối thiểu 15 m",
      area: "120 m² sàn + lối đi riêng xuống cát"
    },
    ocean: {
      title: "Ocean Cliff Residence · 210 m²",
      desc: "Đặt trên mỏm đá vôi cao nhất bán đảo, tầm nhìn 180° không che chắn ra toàn cảnh vịnh Ninh Vân.",
      orientation: "Đông Nam 180° · Toàn cảnh vịnh",
      pool: "Hồ bơi vô cực trên vách đá 42 m²",
      privacy: "Biệt lập hoàn toàn · 32 m",
      area: "210 m² + bàn ăn ngoài trời 6 khách"
    }
  };

  var DAY_RHYTHMS = {
    "06:30": {
      title: "06:30 · Thiền thở bình minh trên cầu gỗ",
      desc: "Khởi đầu nhẹ nhàng với bài hít thở theo tiếng sóng sớm, tiếp nối bằng trà gừng ấm và trái cây hái tại vườn.",
      tide: "Triều lên nhẹ · +0.9 m",
      light: "Ánh nắng sớm ấm 2800K",
      calm: "Sóng lặng · 4 hải lý/h"
    },
    "10:00": {
      title: "10:00 · Chèo SUP & lặn ngắm rạn san hô",
      desc: "Hướng dẫn viên bản địa dẫn lối qua khu vực nước trong và tĩnh nhất trước khi gió nồm trưa nổi lên.",
      tide: "Triều đạt đỉnh · +1.4 m",
      light: "Nắng rọi xuyên mặt nước trong",
      calm: "Nước êm · Tầm nhìn 10 m"
    },
    "16:30": {
      title: "16:30 · Tắm thảo mộc & đá nóng bản địa",
      desc: "Thư giãn cơ thể với lá sả, vỏ bưởi và tinh dầu tràm trong gian phòng mở hướng về rặng dừa ven đồi.",
      tide: "Triều rút chậm · +0.6 m",
      light: "Nắng chiều dịu trên triền đá",
      calm: "Gió vịnh mát · 26°C"
    },
    "19:00": {
      title: "19:00 · Bữa tối hải sản bên ghềnh đá",
      desc: "Hải sản đánh bắt trong ngày nướng than hoa cùng rượu vang và rau gia vị vườn phục vụ dưới ánh đèn lồng.",
      tide: "Triều thấp tĩnh · +0.3 m",
      light: "Hoàng hôn tím & ánh đèn lồng",
      calm: "Không gian tĩnh · Chỉ tiếng sóng"
    }
  };

  function initVillaSelector() {
    var tabs = Array.prototype.slice.call(document.querySelectorAll("[data-wing]"));
    var cards = document.querySelectorAll(".villa-card[data-wing-card]");
    var titleEl = document.getElementById("wing-title");
    var descEl = document.getElementById("wing-desc");
    var orientationEl = document.getElementById("wing-orientation");
    var poolEl = document.getElementById("wing-pool");
    var privacyEl = document.getElementById("wing-privacy");
    var areaEl = document.getElementById("wing-area");
    if (!tabs.length || !titleEl) return;

    function selectWing(key) {
      var data = VILLA_WINGS[key];
      if (!data) return;
      tabs.forEach(function (tab) {
        var active = tab.getAttribute("data-wing") === key;
        tab.setAttribute("aria-selected", active ? "true" : "false");
        tab.setAttribute("tabindex", active ? "0" : "-1");
      });
      cards.forEach(function (card) {
        card.classList.toggle("is-selected", card.getAttribute("data-wing-card") === key);
      });
      titleEl.textContent = data.title;
      if (descEl) descEl.textContent = data.desc;
      if (orientationEl) orientationEl.textContent = data.orientation;
      if (poolEl) poolEl.textContent = data.pool;
      if (privacyEl) privacyEl.textContent = data.privacy;
      if (areaEl) areaEl.textContent = data.area;
    }

    tabs.forEach(function (tab, index) {
      tab.addEventListener("click", function () {
        var key = tab.getAttribute("data-wing");
        if (key) selectWing(key);
      });
      tab.addEventListener("keydown", function (event) {
        var nextIndex = index;
        if (event.key === "ArrowRight") nextIndex = (index + 1) % tabs.length;
        else if (event.key === "ArrowLeft") nextIndex = (index - 1 + tabs.length) % tabs.length;
        else if (event.key === "Home") nextIndex = 0;
        else if (event.key === "End") nextIndex = tabs.length - 1;
        else return;
        event.preventDefault();
        var nextTab = tabs[nextIndex];
        var key = nextTab.getAttribute("data-wing");
        if (key) selectWing(key);
        nextTab.focus();
      });
    });
  }

  function initDayRhythmSwitcher() {
    var timeBtns = document.querySelectorAll("[data-rhythm-time]");
    var stepCards = document.querySelectorAll(".demo-timeline-step[data-rhythm-step]");
    var titleEl = document.getElementById("rhythm-title");
    var descEl = document.getElementById("rhythm-desc");
    var tideEl = document.getElementById("rhythm-tide");
    var lightEl = document.getElementById("rhythm-light");
    var calmEl = document.getElementById("rhythm-calm");
    if (!timeBtns.length || !titleEl) return;

    function selectTime(slot) {
      var data = DAY_RHYTHMS[slot];
      if (!data) return;
      timeBtns.forEach(function (btn) {
        btn.setAttribute("aria-pressed", btn.getAttribute("data-rhythm-time") === slot ? "true" : "false");
      });
      stepCards.forEach(function (card) {
        card.classList.toggle("is-active", card.getAttribute("data-rhythm-step") === slot);
      });
      titleEl.textContent = data.title;
      if (descEl) descEl.textContent = data.desc;
      if (tideEl) tideEl.textContent = data.tide;
      if (lightEl) lightEl.textContent = data.light;
      if (calmEl) calmEl.textContent = data.calm;
    }

    timeBtns.forEach(function (btn) {
      btn.addEventListener("click", function () {
        var slot = btn.getAttribute("data-rhythm-time");
        if (slot) selectTime(slot);
      });
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    initVillaSelector();
    initDayRhythmSwitcher();
  });
})();
