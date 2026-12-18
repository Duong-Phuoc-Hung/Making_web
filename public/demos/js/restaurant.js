"use strict";

(() => {
  const MENUS = {
    omnivore: {
      kicker: "THỰC ĐƠN TASTING · HẢI SẢN & BÒ Ủ KHÔ",
      headline: "Ba hương vị trong một buổi tối",
      courses: [
        {
          tag: "01 · KHAI VỊ",
          title: "Salad rau mầm Đơn Dương & phô mai tươi",
          desc: "Rau cải non thu hoạch lúc 5 giờ sáng, cà chua bi nướng chậm, sốt dầu ô-liu chanh vàng và hạt điều rang.",
          price: "165.000đ (minh họa)"
        },
        {
          tag: "02 · MÓN CHÍNH",
          title: "Thăn bò ủ khô 21 ngày kèm mì tươi thảo mộc",
          desc: "Thịt bò áp chảo gang chín vừa (medium-rare), sốt tiêu xanh Phú Quốc dịu nhẹ và sợi mì trứng trộn bơ nâu.",
          price: "385.000đ (minh họa)"
        }
      ],
      pairings: {
        wine: {
          tag: "03 · PAIRING VANG",
          title: "Pinot Noir hữu cơ & vang trắng ủ thùng gỗ sồi",
          desc: "Hai ly 90ml cân bằng vị béo của bơ nâu, vị ngọt thịt bò ủ khô và độ thanh của salad cải non.",
          price: "240.000đ (minh họa)",
          total: "Trọn set minh họa: 790.000đ / thực khách"
        },
        tea: {
          tag: "03 · PAIRING TRÀ Ủ LẠNH",
          title: "Trà hoa atiso Đà Lạt lên men 48 giờ (không cồn)",
          desc: "Chiết xuất lạnh kết hợp vỏ cam sành và gừng non giúp làm sạch vị giác giữa hai món mặn.",
          price: "145.000đ (minh họa)",
          total: "Trọn set minh họa: 695.000đ / thực khách"
        }
      }
    },
    plant: {
      kicker: "THỰC ĐƠN TASTING · THỰC VẬT THEO MÙA",
      headline: "Vườn nông sản cao nguyên trên bàn tối",
      courses: [
        {
          tag: "01 · KHAI VỊ",
          title: "Củ dền nướng than củi & kem hạt điều lên men",
          desc: "Củ dền Đơn Dương bọc muối ủ tro ấm, dùng kèm dầu lá thì là và hạt bí xanh rang giòn.",
          price: "155.000đ (minh họa)"
        },
        {
          tag: "02 · MÓN CHÍNH",
          title: "Nấm hầu thủ áp chảo bơ thực vật & nước dùng kombu",
          desc: "Nấm hầu thủ Đà Lạt ướp tương tamari ủ 18 tháng, ăn cùng cơm gạo lứt dẻo và măng tây nướng.",
          price: "295.000đ (minh họa)"
        }
      ],
      pairings: {
        wine: {
          tag: "03 · PAIRING VANG",
          title: "Gamay ủ tự nhiên & Chardonnay vùng lạnh",
          desc: "Nốt hương quả mọng đỏ tươi mát nâng độ ngọt tự nhiên của củ dền nướng và nấm áp chảo.",
          price: "225.000đ (minh họa)",
          total: "Trọn set minh họa: 675.000đ / thực khách"
        },
        tea: {
          tag: "03 · PAIRING TRÀ Ủ LẠNH",
          title: "Kombucha ô long Bảo Lộc & lê lên men",
          desc: "Hương trà rang nhẹ, bọt gas mịn tự nhiên không đường tinh luyện, lý tưởng cho bữa tối thực vật.",
          price: "140.000đ (minh họa)",
          total: "Trọn set minh họa: 590.000đ / thực khách"
        }
      }
    }
  };

  const menuButtons = Array.from(document.querySelectorAll("[data-menu-type]"));
  const pairingButtons = Array.from(document.querySelectorAll("[data-pairing-type]"));

  const sheetKickerEl = document.getElementById("tasting-kicker");
  const sheetHeadingEl = document.getElementById("tasting-heading");
  const courseListEl = document.getElementById("tasting-courses");
  const totalBadgeEl = document.getElementById("tasting-total");

  if (!menuButtons.length || !pairingButtons.length || !courseListEl) {
    return;
  }

  let activeMenu = "omnivore";
  let activePairing = "wine";

  const createCourseNode = (course) => {
    const li = document.createElement("li");
    li.className = "tasting-course-item";

    const tag = document.createElement("span");
    tag.className = "course-tag";
    tag.textContent = course.tag;

    const body = document.createElement("div");
    body.className = "tasting-course-body";

    const title = document.createElement("h3");
    title.textContent = course.title;

    const desc = document.createElement("p");
    desc.textContent = course.desc;

    body.append(title, desc);

    const price = document.createElement("span");
    price.className = "course-price";
    price.textContent = course.price;

    li.append(tag, body, price);
    return li;
  };

  const renderMenu = () => {
    const menuData = MENUS[activeMenu];
    if (!menuData) return;
    const pairingData = menuData.pairings[activePairing];
    if (!pairingData) return;

    if (sheetKickerEl) sheetKickerEl.textContent = menuData.kicker;
    if (sheetHeadingEl) sheetHeadingEl.textContent = menuData.headline;

    const items = [
      ...menuData.courses.map(createCourseNode),
      createCourseNode(pairingData)
    ];
    courseListEl.replaceChildren(...items);

    if (totalBadgeEl) totalBadgeEl.textContent = pairingData.total;

    for (const btn of menuButtons) {
      const pressed = btn.getAttribute("data-menu-type") === activeMenu;
      btn.setAttribute("aria-pressed", pressed ? "true" : "false");
    }

    for (const btn of pairingButtons) {
      const pressed = btn.getAttribute("data-pairing-type") === activePairing;
      btn.setAttribute("aria-pressed", pressed ? "true" : "false");
    }
  };

  for (const btn of menuButtons) {
    btn.addEventListener("click", () => {
      const next = btn.getAttribute("data-menu-type");
      if (next && MENUS[next]) {
        activeMenu = next;
        renderMenu();
      }
    });
  }

  for (const btn of pairingButtons) {
    btn.addEventListener("click", () => {
      const next = btn.getAttribute("data-pairing-type");
      if (next === "wine" || next === "tea") {
        activePairing = next;
        renderMenu();
      }
    });
  }

  renderMenu();
})();
