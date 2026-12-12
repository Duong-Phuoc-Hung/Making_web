import { studioContact } from "./site-config.mjs?v=4";

function safeHttpsUrl(value, acceptedHosts = []) {
  if (typeof value !== "string" || !value.trim()) return null;
  try {
    const url = new URL(value.trim());
    if (url.protocol !== "https:" || url.username || url.password) return null;
    if (acceptedHosts.length > 0 && !acceptedHosts.some((host) => url.hostname === host || url.hostname === `www.${host}`)) return null;
    return url;
  } catch {
    return null;
  }
}

/** Copy only a validated phone number through the browser Clipboard API. */
export async function copyPhoneNumber(rawPhone, clipboard = globalThis.navigator?.clipboard) {
  if (typeof rawPhone !== "string" || !/^\+?[0-9]{9,15}$/.test(rawPhone)) return "invalid";
  if (!clipboard || typeof clipboard.writeText !== "function") return "unavailable";
  try {
    await clipboard.writeText(rawPhone);
    return "copied";
  } catch {
    return "failed";
  }
}

export function renderStudioContact(container) {
  if (!(container instanceof HTMLElement)) return;
  container.replaceChildren();
  const channels = [];
  const email = typeof studioContact.email === "string" ? studioContact.email.trim() : "";
  const phone = typeof studioContact.phone === "string" ? studioContact.phone.trim() : "";
  const zaloUrl = safeHttpsUrl(studioContact.zaloUrl, ["zalo.me"]);
  const facebookUrl = safeHttpsUrl(studioContact.facebookUrl, ["facebook.com"]);
  const instagramUrl = safeHttpsUrl(studioContact.instagramUrl, ["instagram.com"]);
  const websiteUrl = safeHttpsUrl(studioContact.websiteUrl);
  const address = typeof studioContact.address === "string" ? studioContact.address.trim() : "";

  if (/^[A-Za-z0-9._+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/.test(email)) channels.push({ kind: "Email", label: email, meta: "Gửi email trực tiếp", href: `mailto:${email}` });
  if (/^\+?[0-9][0-9 ()-]{6,18}[0-9]$/.test(phone)) channels.push({ kind: "Điện thoại", label: phone, meta: "Gọi tư vấn trực tiếp", href: `tel:${phone.replace(/[^+\d]/g, "")}` });
  if (zaloUrl && /^\/[A-Za-z0-9_.-]+\/?$/.test(zaloUrl.pathname)) channels.push({ kind: "Zalo", label: phone || zaloUrl.pathname.replace(/\//g, ""), meta: "Nhắn tin nhanh qua Zalo", href: zaloUrl.href });
  if (facebookUrl && /^\/[A-Za-z0-9_.-]+\/?$/.test(facebookUrl.pathname)) channels.push({ kind: "Facebook", label: "Mở trang Facebook", meta: "Trao đổi qua Messenger", href: facebookUrl.href });
  if (instagramUrl && /^\/[A-Za-z0-9_.-]+\/?$/.test(instagramUrl.pathname)) channels.push({ kind: "Instagram", label: "Mở Instagram", meta: "Nhắn tin trực tiếp", href: instagramUrl.href });
  if (websiteUrl) channels.push({ kind: "Website", label: websiteUrl.hostname, meta: "Trang cá nhân", href: websiteUrl.href });

  if (channels.length) {
    const list = document.createElement("ul");
    list.className = "contact-channel-list";
    for (const channel of channels) {
      const item = document.createElement("li");
      const link = document.createElement("a");
      link.href = channel.href;
      if (channel.href.startsWith("https://")) {
        link.target = "_blank";
        link.rel = "noopener noreferrer";
      }

      const info = document.createElement("span");
      info.className = "contact-channel-info";

      const badge = document.createElement("span");
      badge.className = "contact-channel-kind";
      badge.textContent = channel.kind;

      const value = document.createElement("strong");
      value.className = "contact-channel-value";
      value.textContent = channel.label;

      const meta = document.createElement("small");
      meta.className = "contact-channel-meta";
      meta.textContent = channel.meta;

      info.append(badge, value, meta);

      const arrow = document.createElement("span");
      arrow.className = "contact-channel-arrow";
      arrow.setAttribute("aria-hidden", "true");
      arrow.textContent = "↗";

      link.append(info, arrow);
      item.append(link);
      list.append(item);
    }
    container.append(list);
  }
  if (phone && /^\+?[0-9][0-9 ()-]{6,18}[0-9]$/.test(phone)) {
    const copyRow = document.createElement("div");
    copyRow.className = "contact-copy-row";

    const copyButton = document.createElement("button");
    copyButton.type = "button";
    copyButton.className = "contact-copy-button";
    copyButton.dataset.copyPhone = phone.replace(/[^+\d]/g, "");
    copyButton.textContent = `Sao chép số ${phone}`;

    const copyStatus = document.createElement("p");
    copyStatus.className = "contact-copy-status";
    copyStatus.dataset.copyPhoneStatus = "";
    copyStatus.setAttribute("role", "status");
    copyStatus.setAttribute("aria-live", "polite");
    copyStatus.setAttribute("aria-atomic", "true");
    copyRow.append(copyButton, copyStatus);

    container.append(copyRow);
  }
  if (address) {
    const addressElement = document.createElement("p");
    addressElement.className = "contact-address";
    addressElement.textContent = `Địa chỉ · ${address}`;
    container.append(addressElement);
  }
  if (channels.length === 0 && !address) {
    const note = document.createElement("p");
    note.className = "contact-placeholder";
    note.textContent = "Thông tin liên hệ của chủ website chưa được cung cấp. Khi có email, số điện thoại hoặc kênh cá nhân đã xác nhận, thông tin sẽ hiển thị tại đây.";
    container.append(note);
  }
}
