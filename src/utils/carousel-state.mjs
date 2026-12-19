const isIndex = (index, itemCount) => Number.isSafeInteger(index) && index >= 0 && index < itemCount;

/**
 * Returns the bounded neighbor in a fixed-column mobile grid for arrow keys.
 * An invalid move returns null instead of wrapping into another visual row.
 *
 * @param {number} index Current zero-based item index.
 * @param {number} itemCount Number of items in the grid.
 * @param {number} columns Number of columns in the responsive grid.
 * @param {string} key Keyboard event key.
 * @returns {number | null}
 */
export function getGridArrowTarget(index, itemCount, columns, key) {
  if (!Number.isSafeInteger(itemCount) || itemCount < 1) {
    throw new RangeError("itemCount must be a positive safe integer");
  }
  if (!isIndex(index, itemCount)) {
    throw new RangeError("index must identify an item in the grid");
  }
  if (!Number.isSafeInteger(columns) || columns < 1) {
    throw new RangeError("columns must be a positive safe integer");
  }

  const column = index % columns;
  switch (key) {
    case "ArrowLeft":
      return column > 0 ? index - 1 : null;
    case "ArrowRight":
      return column + 1 < columns && index + 1 < itemCount ? index + 1 : null;
    case "ArrowUp":
      return index - columns >= 0 ? index - columns : null;
    case "ArrowDown":
      return index + columns < itemCount ? index + columns : null;
    default:
      return null;
  }
}

/**
 * Recovery continues while a tab is hidden; only explicit cancellation stops it.
 *
 * @param {AbortSignal} signal
 * @returns {boolean}
 */
export function shouldCancelImageRecovery(signal) {
  if (!signal || typeof signal.aborted !== "boolean") {
    throw new TypeError("signal must be an AbortSignal");
  }
  return signal.aborted;
}

/**
 * Defers an autoplay scan while the current sample's image recovery is active.
 *
 * @param {string | null} recoveringSlideId
 * @returns {boolean}
 */
export function canStartAutoAdvance(recoveringSlideId) {
  return recoveringSlideId === null;
}

/**
 * Keeps an in-flight recovery when the user reselects the same failed sample.
 *
 * @param {number} targetIndex
 * @param {number} displayedIndex
 * @param {string} targetSlideId
 * @param {string | null} recoveringSlideId
 * @returns {boolean}
 */
export function shouldPreserveRecoveryOnSelect(targetIndex, displayedIndex, targetSlideId, recoveringSlideId) {
  return Number.isSafeInteger(targetIndex) &&
    Number.isSafeInteger(displayedIndex) &&
    targetIndex === displayedIndex &&
    typeof targetSlideId === "string" &&
    targetSlideId.length > 0 &&
    targetSlideId === recoveringSlideId;
}

/**
 * Restores selection and optional radio focus to the visible sample when image
 * recovery supersedes a manual request, or moves both to the recovered sample.
 *
 * @param {{displayedIndex: number, selectedIndex: number, focusedIndex: number | null, recoveredIndex: number | null, itemCount: number}} state
 * @returns {{displayedIndex: number, selectedIndex: number, focusedIndex: number | null}}
 */
export function reconcileSelectionAfterRecovery(state) {
  if (!state || !Number.isSafeInteger(state.itemCount) || state.itemCount < 1) {
    throw new RangeError("itemCount must be a positive safe integer");
  }
  if (!isIndex(state.displayedIndex, state.itemCount) || !isIndex(state.selectedIndex, state.itemCount)) {
    throw new RangeError("displayedIndex and selectedIndex must identify carousel items");
  }
  if (state.focusedIndex !== null && !isIndex(state.focusedIndex, state.itemCount)) {
    throw new RangeError("focusedIndex must be null or identify a carousel item");
  }
  if (state.recoveredIndex !== null && !isIndex(state.recoveredIndex, state.itemCount)) {
    throw new RangeError("recoveredIndex must be null or identify a carousel item");
  }

  const targetIndex = state.recoveredIndex ?? state.displayedIndex;
  return {
    displayedIndex: targetIndex,
    selectedIndex: targetIndex,
    focusedIndex: state.focusedIndex === null ? null : targetIndex
  };
}
