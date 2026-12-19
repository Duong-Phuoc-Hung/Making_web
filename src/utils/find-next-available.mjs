/**
 * Finds the next loadable item after the current one without retrying any item
 * more than once. Returning null means no alternative was available or the
 * caller cancelled the search.
 *
 * @param {number} currentIndex The currently displayed zero-based item index.
 * @param {number} itemCount Total number of items in the sequence.
 * @param {(candidateIndex: number) => Promise<boolean>} canLoad Resolves true when a candidate is ready.
 * @param {() => boolean} [shouldCancel] Optional cancellation predicate checked between candidates.
 * @returns {Promise<number | null>} The next available index, or null when no candidate can be shown.
 */
export async function findNextAvailableIndex(
  currentIndex,
  itemCount,
  canLoad,
  shouldCancel = () => false
) {
  if (!Number.isSafeInteger(itemCount) || itemCount < 1) {
    throw new RangeError("itemCount must be a positive safe integer");
  }
  if (!Number.isSafeInteger(currentIndex) || currentIndex < 0 || currentIndex >= itemCount) {
    throw new RangeError("currentIndex must identify an item in the sequence");
  }
  if (typeof canLoad !== "function") {
    throw new TypeError("canLoad must be a function");
  }
  if (typeof shouldCancel !== "function") {
    throw new TypeError("shouldCancel must be a function");
  }

  for (let offset = 1; offset < itemCount; offset += 1) {
    if (shouldCancel()) return null;
    const candidateIndex = (currentIndex + offset) % itemCount;
    if (await canLoad(candidateIndex)) return candidateIndex;
  }

  return null;
}
