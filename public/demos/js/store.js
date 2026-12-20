"use strict";

(() => {
  const MAX_BOX_ITEMS = 4;

  const filterButtons = Array.from(document.querySelectorAll("[data-pantry-filter]"));
  const productCards = Array.from(document.querySelectorAll("[data-category]"));
  const selectButtons = Array.from(document.querySelectorAll("[data-jar-id]"));
  const filterCountEl = document.getElementById("pantry-filter-count");

  const boxCountEl = document.getElementById("giftbox-count");
  const boxListEl = document.getElementById("giftbox-items");
  const boxTotalEl = document.getElementById("giftbox-total");
  const boxStatusEl = document.getElementById("giftbox-status");
  const resetBtn = document.getElementById("giftbox-reset");

  const selectedJars = new Map();

  const formatVnd = (amount) => `${amount.toLocaleString("vi-VN")}đ`;

  const applyFilter = (category) => {
    let visibleCount = 0;
    for (const card of productCards) {
      const cardCat = card.getAttribute("data-category");
      const matches = category === "all" || cardCat === category;
      card.hidden = !matches;
      if (matches) visibleCount += 1;
    }

    for (const btn of filterButtons) {
      const pressed = btn.getAttribute("data-pantry-filter") === category;
      btn.setAttribute("aria-pressed", pressed ? "true" : "false");
    }

    if (filterCountEl) {
      filterCountEl.textContent = `Đang hiển thị ${visibleCount} / ${productCards.length} hũ mẫu`;
    }
  };

  const renderGiftBox = () => {
    const entries = Array.from(selectedJars.values());
    const total = entries.reduce((sum, item) => sum + item.price, 0);

    if (boxCountEl) {
      boxCountEl.textContent = `${entries.length} / ${MAX_BOX_ITEMS} hũ`;
    }

    if (boxListEl) {
      if (entries.length === 0) {
        const emptyLi = document.createElement("li");
        emptyLi.className = "giftbox-empty";
        emptyLi.textContent = "Chưa chọn hũ nào. Chọn tối đa 4 hũ ở kệ bên trái để xem dự trù hộp quà minh họa.";
        boxListEl.replaceChildren(emptyLi);
      } else {
        const nodes = entries.map((item) => {
          const li = document.createElement("li");
          const nameSpan = document.createElement("span");
          nameSpan.textContent = item.name;
          const priceSpan = document.createElement("strong");
          priceSpan.textContent = formatVnd(item.price);
          li.append(nameSpan, priceSpan);
          return li;
        });
        boxListEl.replaceChildren(...nodes);
      }
    }

    if (boxTotalEl) {
      boxTotalEl.textContent = `${formatVnd(total)} (giá minh họa)`;
    }

    for (const btn of selectButtons) {
      const id = btn.getAttribute("data-jar-id");
      const isSelected = id ? selectedJars.has(id) : false;
      const isFull = !isSelected && selectedJars.size >= MAX_BOX_ITEMS;
      btn.setAttribute("aria-pressed", isSelected ? "true" : "false");
      if (isFull) {
        btn.setAttribute("aria-disabled", "true");
        btn.textContent = "Hộp mẫu đã đủ 4 hũ";
      } else {
        btn.removeAttribute("aria-disabled");
        btn.textContent = isSelected ? "Đã chọn · Bỏ khỏi hộp mẫu" : "Chọn vào hộp mẫu";
      }
    }
  };

  for (const btn of filterButtons) {
    btn.addEventListener("click", () => {
      const category = btn.getAttribute("data-pantry-filter") || "all";
      applyFilter(category);
    });
  }

  for (const btn of selectButtons) {
    btn.addEventListener("click", () => {
      const id = btn.getAttribute("data-jar-id");
      const name = btn.getAttribute("data-jar-name") || "Sản phẩm mẫu";
      const price = Number(btn.getAttribute("data-jar-price") || "0");
      if (!id) return;

      if (selectedJars.has(id)) {
        selectedJars.delete(id);
        if (boxStatusEl) boxStatusEl.textContent = `Đã bỏ ${name} khỏi hộp quà minh họa.`;
      } else if (selectedJars.size >= MAX_BOX_ITEMS) {
        if (boxStatusEl) {
          boxStatusEl.textContent = `Hộp quà minh họa chứa tối đa ${MAX_BOX_ITEMS} hũ. Hãy bỏ bớt 1 hũ để đổi lựa chọn.`;
        }
      } else {
        selectedJars.set(id, { id, name, price });
        if (boxStatusEl) boxStatusEl.textContent = `Đã thêm ${name} vào hộp quà minh họa.`;
      }

      renderGiftBox();
    });
  }

  if (resetBtn) {
    resetBtn.addEventListener("click", () => {
      selectedJars.clear();
      if (boxStatusEl) boxStatusEl.textContent = "Đã làm mới danh sách hộp quà minh họa.";
      renderGiftBox();
    });
  }

  applyFilter("all");
  renderGiftBox();
})();
