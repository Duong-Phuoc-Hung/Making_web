export declare function setMobileNavigationBackgroundInert(
  elements: readonly (HTMLElement | null)[],
  isInert: boolean
): void;

export declare function focusNavigationDestination(
  destination: HTMLElement | null,
  fallback: HTMLElement | null
): boolean;

export declare function focusDesktopNavigationIfDrawerHasFocus(
  drawer: Pick<HTMLElement, "contains"> | null,
  desktopTarget: HTMLElement | null,
  activeElement: Element | null
): boolean;
