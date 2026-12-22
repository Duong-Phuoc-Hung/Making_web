const HEADING_SELECTOR = "h1, h2, h3, h4, h5, h6";
const NATIVELY_FOCUSABLE_SELECTOR = "a[href], area[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), iframe, [contenteditable='true']";

/**
 * Keeps every element behind the mobile navigation dialog non-interactive.
 * Null entries are expected because some pages have no matching background region.
 *
 * @param {readonly (HTMLElement | null)[]} elements
 * @param {boolean} isInert
 * @returns {void}
 */
export function setMobileNavigationBackgroundInert(elements, isInert) {
  for (const element of elements) {
    if (element) element.inert = isInert;
  }
}

/**
 * Moves keyboard and assistive-technology focus to an in-page navigation destination.
 * Headings are preferred; a programmatic-only tabindex is added only when an element
 * would otherwise be unreachable by focus. The trigger is a safe fallback if no target exists.
 *
 * @param {HTMLElement | null} destination
 * @param {HTMLElement | null} fallback
 * @returns {boolean} Whether the destination received focus.
 */
export function focusNavigationDestination(destination, fallback) {
  if (!destination) {
    fallback?.focus();
    return false;
  }

  const heading = destination.matches(HEADING_SELECTOR)
    ? destination
    : destination.querySelector(HEADING_SELECTOR);
  const focusTarget = heading ?? destination;

  if (!focusTarget.matches(NATIVELY_FOCUSABLE_SELECTOR) && !focusTarget.hasAttribute("tabindex")) {
    focusTarget.setAttribute("tabindex", "-1");
  }

  focusTarget.focus({ preventScroll: true });
  return true;
}

/**
 * Transfers focus to visible desktop navigation only when the closing drawer owns focus.
 * The caller must make the header interactive before invoking this helper.
 *
 * @param {Pick<HTMLElement, "contains"> | null} drawer
 * @param {HTMLElement | null} desktopTarget
 * @param {Element | null} activeElement
 * @returns {boolean} Whether focus was transferred.
 */
export function focusDesktopNavigationIfDrawerHasFocus(drawer, desktopTarget, activeElement) {
  if (!drawer || !desktopTarget || !activeElement || !drawer.contains(activeElement)) {
    return false;
  }

  desktopTarget.focus({ preventScroll: true });
  return true;
}
