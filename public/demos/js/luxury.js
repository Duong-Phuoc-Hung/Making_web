"use strict";

(() => {
  const PLATES = {
    "look-01": {
      code: "LOOK 01 · SILHOUETTE",
      title: "Áo khoác Dáng Dài Linen Thô",
      summary:
        "Dệt từ sợi lanh Bỉ nhuộm màu cát tự nhiên, ve áo khâu lược thủ công không dựng keo cứng, lót lụa tơ tằm Bảo Lộc thoáng khí cho khí hậu nhiệt đới.",
      gsm: "280 gsm · Lanh Bỉ & Lụa Bảo Lộc",
      ready: {
        hours: "26 giờ hoàn thiện",
        edition: "25 chiếc · Size S / M / L",
        price: "8.400.000đ (giá minh họa)",
        note: "Chỉnh sửa gấu tay và chiều dài tà áo miễn phí trong 48 giờ sau khi nhận."
      },
      bespoke: {
        hours: "38 giờ may đo riêng",
        edition: "Đo 18 thông số · 1 lần thử mộc (toile)",
        price: "11.200.000đ (giá minh họa)",
        note: "Cân chỉnh độ dốc vai, vòng ngực và độ mở ve áo theo dáng đứng tự nhiên của từng khách hàng."
      }
    },
    "look-02": {
      code: "LOOK 02 · BIAS-CUT",
      title: "Đầm Lụa Bias-Cut Cổ Đổ",
      summary:
        "Lụa satin Bảo Lộc cắt xéo 45 độ giúp tà váy rủ tự nhiên theo chuyển động cơ thể mà không cần khóa kéo kim loại hay đường chiết ly cứng.",
      gsm: "19 momme · Lụa Satin Bảo Lộc",
      ready: {
        hours: "18 giờ hoàn thiện",
        edition: "20 chiếc · Size XS / S / M",
        price: "6.200.000đ (giá minh họa)",
        note: "Canh chuẩn độ sâu cổ đổ và chiều dài gấu váy phù hợp chiều cao giày dự tiệc."
      },
      bespoke: {
        hours: "28 giờ may đo riêng",
        edition: "Đo 14 thông số · Khâu viền tay",
        price: "8.100.000đ (giá minh họa)",
        note: "Để vải nghỉ 48 giờ trên ma-nơ-canh theo đúng chiều cao khách trước khi khâu gấu cuộn thủ công."
      }
    },
    "look-03": {
      code: "LOOK 03 · TAILORING",
      title: "Quần Tây Hai Ly Cạp Cao",
      summary:
        "Len merino pha tơ sống từ Ý, hai ly sâu phía trước và cạp bản vừa giữ phom ống thẳng đứng suốt cả ngày di chuyển hoặc ngồi làm việc.",
      gsm: "240 gsm · Merino & Tơ sống",
      ready: {
        hours: "16 giờ hoàn thiện",
        edition: "25 chiếc · Eo 64 – 82 cm",
        price: "4.150.000đ (giá minh họa)",
        note: "Nới hoặc bóp lưng quần tối đa 3 cm hoàn toàn miễn phí tại phòng thử Quận 3."
      },
      bespoke: {
        hours: "24 giờ may đo riêng",
        edition: "Đo 12 thông số · Cạp lót vải cotton",
        price: "5.450.000đ (giá minh họa)",
        note: "Điều chỉnh độ rơi ống quần theo đôi giày khách mang và tùy chọn khuy xà cừ hoặc sừng tự nhiên."
      }
    },
    "look-04": {
      code: "LOOK 04 · ORGANZA",
      title: "Sơ Mi Tơ Organza Dệt Tay",
      summary:
        "Tơ organza Bảo Lộc dệt thủ công bán xuyên thấu, nút xà cừ tự nhiên và đường may Pháp (French seam) giấu mép hoàn toàn mặt trong.",
      gsm: "45 gsm · Tơ Organza Bảo Lộc",
      ready: {
        hours: "14 giờ hoàn thiện",
        edition: "25 chiếc · Size S / M / L",
        price: "3.650.000đ (giá minh họa)",
        note: "Kèm áo hai dây lụa màu ngà đồng bộ để phối nhiều lớp cho công sở hoặc buổi tối."
      },
      bespoke: {
        hours: "22 giờ may đo riêng",
        edition: "Đo 15 thông số · Cổ tay cá nhân",
        price: "4.750.000đ (giá minh họa)",
        note: "Thêu tay chữ cái tên viết tắt của chủ nhân ở gấu tay áo trái bằng chỉ tơ đồng màu."
      }
    }
  };

  const tabButtons = Array.from(document.querySelectorAll("[data-plate-id]"));
  const modeButtons = Array.from(document.querySelectorAll("[data-tailoring-mode]"));
  const ledgerRows = Array.from(document.querySelectorAll("[data-ledger-id]"));

  const plateCodeEl = document.getElementById("plate-code");
  const plateModeBadgeEl = document.getElementById("plate-mode-badge");
  const plateTitleEl = document.getElementById("plate-title");
  const plateSummaryEl = document.getElementById("plate-summary");
  const plateNoteEl = document.getElementById("plate-fitting-note");
  const plateGsmEl = document.getElementById("plate-spec-gsm");
  const plateHoursEl = document.getElementById("plate-spec-hours");
  const plateEditionEl = document.getElementById("plate-spec-edition");
  const platePriceEl = document.getElementById("plate-spec-price");

  if (!tabButtons.length || !modeButtons.length || !plateTitleEl) {
    return;
  }

  let activePlateId = "look-01";
  let activeMode = "ready";

  const renderPlate = () => {
    const plate = PLATES[activePlateId];
    if (!plate) return;
    const modeData = plate[activeMode];

    if (plateCodeEl) plateCodeEl.textContent = plate.code;
    if (plateModeBadgeEl) {
      plateModeBadgeEl.textContent = activeMode === "bespoke" ? "May đo Bespoke" : "Sẵn theo size";
    }
    plateTitleEl.textContent = plate.title;
    if (plateSummaryEl) plateSummaryEl.textContent = plate.summary;
    if (plateNoteEl) plateNoteEl.textContent = modeData.note;
    if (plateGsmEl) plateGsmEl.textContent = plate.gsm;
    if (plateHoursEl) plateHoursEl.textContent = modeData.hours;
    if (plateEditionEl) plateEditionEl.textContent = modeData.edition;
    if (platePriceEl) platePriceEl.textContent = modeData.price;

    for (const tab of tabButtons) {
      const isSelected = tab.getAttribute("data-plate-id") === activePlateId;
      tab.setAttribute("aria-selected", isSelected ? "true" : "false");
      tab.setAttribute("tabindex", isSelected ? "0" : "-1");
    }

    for (const btn of modeButtons) {
      const isPressed = btn.getAttribute("data-tailoring-mode") === activeMode;
      btn.setAttribute("aria-pressed", isPressed ? "true" : "false");
    }

    for (const row of ledgerRows) {
      const match = row.getAttribute("data-ledger-id") === activePlateId;
      row.classList.toggle("is-highlighted", match);
    }
  };

  tabButtons.forEach((tab, index) => {
    tab.addEventListener("click", () => {
      const nextId = tab.getAttribute("data-plate-id");
      if (nextId && PLATES[nextId]) {
        activePlateId = nextId;
        renderPlate();
      }
    });
    tab.addEventListener("keydown", (event) => {
      let nextIndex = index;
      if (event.key === "ArrowRight" || event.key === "ArrowDown") {
        nextIndex = (index + 1) % tabButtons.length;
      } else if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
        nextIndex = (index - 1 + tabButtons.length) % tabButtons.length;
      } else if (event.key === "Home") {
        nextIndex = 0;
      } else if (event.key === "End") {
        nextIndex = tabButtons.length - 1;
      } else {
        return;
      }
      event.preventDefault();
      const nextTab = tabButtons[nextIndex];
      const nextId = nextTab.getAttribute("data-plate-id");
      if (nextId && PLATES[nextId]) {
        activePlateId = nextId;
        renderPlate();
      }
      nextTab.focus();
    });
  });

  for (const btn of modeButtons) {
    btn.addEventListener("click", () => {
      const nextMode = btn.getAttribute("data-tailoring-mode");
      if (nextMode === "ready" || nextMode === "bespoke") {
        activeMode = nextMode;
        renderPlate();
      }
    });
  }

  renderPlate();
})();
