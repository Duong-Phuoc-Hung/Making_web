export interface ImageCandidate {
  readonly src: string;
  readonly srcSet?: string;
  readonly sizes?: string;
}

export type ImageFactory = () => HTMLImageElement;

export interface ConceptImageSource {
  readonly webpSrcSet: string | undefined;
  readonly jpegSrc: string;
  readonly jpegSrcSet: string | undefined;
  readonly sizes: string | undefined;
}

export declare function getConceptImageSource(
  slide: Readonly<{ id: string; image: string }>,
  format: "webp" | "jpeg"
): ConceptImageSource;

export declare function loadImageCandidate(
  candidate: ImageCandidate,
  signal: AbortSignal,
  timeoutMs?: number,
  imageFactory?: ImageFactory
): Promise<boolean>;

export declare function preloadConceptImage(
  slide: Readonly<{ id: string; image: string }>,
  signal: AbortSignal,
  timeoutMs?: number,
  imageFactory?: ImageFactory
): Promise<"webp" | "jpeg" | null>;

export declare function preloadJpegConceptImage(
  slide: Readonly<{ id: string; image: string }>,
  signal: AbortSignal,
  timeoutMs?: number,
  imageFactory?: ImageFactory
): Promise<boolean>;
