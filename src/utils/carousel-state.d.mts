export declare function getGridArrowTarget(
  index: number,
  itemCount: number,
  columns: number,
  key: string
): number | null;

export declare function shouldCancelImageRecovery(signal: AbortSignal): boolean;

export declare function canStartAutoAdvance(recoveringSlideId: string | null): boolean;

export declare function shouldPreserveRecoveryOnSelect(
  targetIndex: number,
  displayedIndex: number,
  targetSlideId: string,
  recoveringSlideId: string | null
): boolean;

export interface SelectionRecoveryState {
  readonly displayedIndex: number;
  readonly selectedIndex: number;
  readonly focusedIndex: number | null;
  readonly recoveredIndex: number | null;
  readonly itemCount: number;
}

export interface ReconciledSelectionState {
  readonly displayedIndex: number;
  readonly selectedIndex: number;
  readonly focusedIndex: number | null;
}

export declare function reconcileSelectionAfterRecovery(
  state: SelectionRecoveryState
): ReconciledSelectionState;
