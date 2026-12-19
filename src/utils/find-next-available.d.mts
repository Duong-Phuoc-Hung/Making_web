export declare function findNextAvailableIndex(
  currentIndex: number,
  itemCount: number,
  canLoad: (candidateIndex: number) => Promise<boolean>,
  shouldCancel?: () => boolean
): Promise<number | null>;
