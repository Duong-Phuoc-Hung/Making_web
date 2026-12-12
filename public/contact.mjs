import { renderStudioContact } from "./contact-utils.mjs?v=4";

for (const container of document.querySelectorAll("[data-studio-contact]")) {
  renderStudioContact(container);
}

const contactDialog = document.querySelector("#contact-dialog");
const closeButton = document.querySelector("#contact-dialog-close");
const dismissButton = document.querySelector("#contact-dialog-dismiss");
const contactDescription = document.querySelector("#contact-dialog-description");
const defaultContactDescription = contactDescription instanceof HTMLElement ? contactDescription.textContent.trim() : "";

function closeContactDialog() {
  if (!(contactDialog instanceof HTMLDialogElement) || !contactDialog.open) return;
  contactDialog.close();
}

for (const link of document.querySelectorAll('a[href="#brief"]:not([data-plan-select]), [data-open-contact]')) {
  link.addEventListener("click", (event) => {
    if (!(contactDialog instanceof HTMLDialogElement) || typeof contactDialog.showModal !== "function") return;
    if (contactDescription instanceof HTMLElement) {
      const planName = link.dataset.contactPlan?.trim();
      const contactContext = link.dataset.contactContext?.trim().slice(0, 220);
      const contextLines = [];
      if (planName) contextLines.push(`Bạn đang quan tâm gói ${planName}.`);
      if (contactContext) contextLines.push(`Bạn đã chọn: ${contactContext}.`);
      contextLines.push(defaultContactDescription);
      contactDescription.textContent = contextLines.join(" ");
    }
    event.preventDefault();
    contactDialog.showModal();
    closeButton?.focus();
  });
}

closeButton?.addEventListener("click", closeContactDialog);
dismissButton?.addEventListener("click", closeContactDialog);
contactDialog?.addEventListener("click", (event) => {
  if (event.target === contactDialog) closeContactDialog();
});

document.addEventListener("click", async (event) => {
  const button = event.target instanceof Element ? event.target.closest("[data-copy-phone]") : null;
  if (!(button instanceof HTMLButtonElement)) return;
  const rawPhone = button.dataset.copyPhone?.trim();
  if (!rawPhone || !navigator.clipboard?.writeText) return;
  const originalLabel = button.textContent;
  try {
    await navigator.clipboard.writeText(rawPhone);
    button.textContent = button.classList.contains("contact-copy-pill") ? "Đã chép ✓" : "Đã sao chép số Zalo / điện thoại ✓";
    window.setTimeout(() => {
      button.textContent = originalLabel;
    }, 2200);
  } catch {
    button.textContent = `Số liên hệ: ${rawPhone}`;
  }
});
