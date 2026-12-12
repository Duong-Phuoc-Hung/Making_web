"use strict";

/**
 * Local, owner-independent concept data for the homepage's interactive design atlas.
 * Every image and destination is an existing same-origin asset/page so a selection
 * cannot introduce arbitrary URLs or make claims about real client work.
 */
export const DESIGN_CONCEPTS = Object.freeze({
  interior: Object.freeze({
    id: "interior",
    index: "01",
    name: "FORME",
    category: "Nội thất · Kiến trúc",
    description: "Yên tĩnh, giàu khoảng thở, tập trung vào hình khối.",
    image: "./images/interior-modern.jpg",
    imageAlt: "Ảnh minh họa concept website nội thất FORME Studio",
    href: "./demos/interior.html",
    announcement: "nội thất và kiến trúc"
  }),
  store: Object.freeze({
    id: "store",
    index: "02",
    name: "LÁ & HẠT",
    category: "Thương mại · Bán lẻ",
    description: "Mộc mạc, tươi sáng, kể chuyện qua sản phẩm và nguồn gốc.",
    image: "./images/food-preserves.jpg",
    imageAlt: "Ảnh minh họa concept website cửa hàng LÁ & HẠT",
    href: "./demos/store.html",
    announcement: "thương mại và bán lẻ"
  }),
  wellness: Object.freeze({
    id: "wellness",
    index: "03",
    name: "AN YÊN",
    category: "Wellness · Chăm sóc",
    description: "Dịu mắt, giàu cảm xúc, ưu tiên nhịp đọc thư thái.",
    image: "./images/spa-room.jpg",
    imageAlt: "Ảnh minh họa concept website wellness An Yên",
    href: "./demos/wellness.html",
    announcement: "wellness và chăm sóc"
  }),
  cafe: Object.freeze({
    id: "cafe",
    index: "04",
    name: "NÂU",
    category: "Cà phê · F&B",
    description: "Tương phản đậm, chất liệu ấm, nhịp điệu như một tạp chí.",
    image: "./images/cafe-espresso.jpg",
    imageAlt: "Ảnh minh họa concept website quán cà phê NÂU Roastery",
    href: "./demos/cafe.html",
    announcement: "cà phê và ẩm thực"
  }),
  saas: Object.freeze({
    id: "saas",
    index: "05",
    name: "KHOÁI FLOW",
    category: "Công nghệ · SaaS",
    description: "Rõ cấu trúc, sáng năng lượng, biến tính năng thành câu chuyện.",
    image: "./images/saas-workspace.jpg",
    imageAlt: "Ảnh minh họa concept website phần mềm KHOÁI Flow",
    href: "./demos/saas.html",
    announcement: "công nghệ và SaaS"
  }),
  restaurant: Object.freeze({
    id: "restaurant",
    index: "06",
    name: "BẾP MÙA",
    category: "Nhà hàng · Ẩm thực",
    description: "Đỏ đất, chữ tạp chí, đặt món ăn và câu chuyện bếp làm trung tâm.",
    image: "./images/restaurant-wine.jpg",
    imageAlt: "Ảnh minh họa concept website nhà hàng BẾP MÙA",
    href: "./demos/restaurant.html",
    announcement: "nhà hàng và ẩm thực"
  })
});

/** Return a known concept or null for malformed/unrecognized identifiers. */
export function getDesignConcept(conceptId) {
  if (typeof conceptId !== "string" || !Object.hasOwn(DESIGN_CONCEPTS, conceptId)) return null;
  return DESIGN_CONCEPTS[conceptId];
}

function mountDesignAtlas() {
  if (typeof document === "undefined") return;

  const root = document.querySelector("[data-design-atlas]");
  if (!(root instanceof HTMLElement)) return;

  const image = root.querySelector("#design-lab-image");
  const category = root.querySelector("#design-lab-category");
  const name = root.querySelector("#design-lab-name");
  const index = root.querySelector("#design-lab-index");
  const description = root.querySelector("#design-lab-description");
  const link = root.querySelector("#design-lab-link");
  const counter = root.querySelector("#design-lab-counter");
  const status = root.querySelector("#design-lab-status");
  const controls = [...root.querySelectorAll("button[data-concept-trigger]")];

  if (
    !(image instanceof HTMLImageElement) ||
    !(category instanceof HTMLElement) ||
    !(name instanceof HTMLElement) ||
    !(index instanceof HTMLElement) ||
    !(description instanceof HTMLElement) ||
    !(link instanceof HTMLAnchorElement) ||
    !(counter instanceof HTMLElement) ||
    !(status instanceof HTMLElement) ||
    controls.length === 0
  ) return;

  const activateConcept = (conceptId) => {
    const concept = getDesignConcept(conceptId);
    if (!concept) return false;

    root.dataset.theme = concept.id;
    image.src = concept.image;
    image.alt = concept.imageAlt;
    category.textContent = concept.category;
    name.textContent = concept.name;
    index.textContent = concept.index;
    description.textContent = concept.description;
    link.href = concept.href;
    counter.textContent = `${concept.index} / 06`;
    status.textContent = `Đang xem concept ${concept.index} trên 06: ${concept.name}, ${concept.announcement}.`;

    for (const control of controls) {
      if (!(control instanceof HTMLButtonElement)) continue;
      control.setAttribute("aria-pressed", String(control.dataset.conceptTrigger === concept.id));
    }
    return true;
  };

  for (const control of controls) {
    if (!(control instanceof HTMLButtonElement)) continue;
    control.addEventListener("click", () => activateConcept(control.dataset.conceptTrigger));
  }

  const initialConcept = getDesignConcept(root.dataset.theme) ?? DESIGN_CONCEPTS.interior;
  activateConcept(initialConcept.id);
  root.dataset.ready = "true";
}

mountDesignAtlas();
