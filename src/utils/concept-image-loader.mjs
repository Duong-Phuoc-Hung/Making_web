const DEFAULT_IMAGE_LOAD_TIMEOUT_MS = 4_000;

/**
 * Loads and decodes one image candidate with bounded waiting and cancellation.
 * Clearing the source on timeout or abort releases the browser's request and
 * guarantees that an abandoned candidate cannot hold up the carousel forever.
 *
 * @param {{src: string, srcSet?: string, sizes?: string}} candidate
 * @param {AbortSignal} signal
 * @param {number} [timeoutMs]
 * @param {() => HTMLImageElement} [imageFactory]
 * @returns {Promise<boolean>}
 */
export function loadImageCandidate(
  candidate,
  signal,
  timeoutMs = DEFAULT_IMAGE_LOAD_TIMEOUT_MS,
  imageFactory = () => new Image()
) {
  if (!candidate || typeof candidate.src !== "string" || candidate.src.trim() === "") {
    throw new TypeError("candidate.src must be a non-empty image URL");
  }
  if (!signal || typeof signal.addEventListener !== "function" || typeof signal.removeEventListener !== "function") {
    throw new TypeError("signal must be an AbortSignal");
  }
  if (!Number.isFinite(timeoutMs) || timeoutMs <= 0) {
    throw new RangeError("timeoutMs must be a positive finite number");
  }
  if (typeof imageFactory !== "function") {
    throw new TypeError("imageFactory must be a function");
  }

  return new Promise((resolve, reject) => {
    let image;
    try {
      image = imageFactory();
    } catch (error) {
      reject(error);
      return;
    }

    let settled = false;
    let timeoutId;

    const clearRequestSource = () => {
      image.removeAttribute("src");
      image.removeAttribute("srcset");
      image.removeAttribute("sizes");
    };

    const cleanup = () => {
      image.removeEventListener("load", handleLoad);
      image.removeEventListener("error", handleError);
      signal.removeEventListener("abort", handleAbort);
      if (timeoutId !== undefined) clearTimeout(timeoutId);
    };

    const finish = (available, releaseSource = false) => {
      if (settled) return;
      settled = true;
      cleanup();
      if (releaseSource) clearRequestSource();
      resolve(available);
    };

    const handleLoad = () => {
      if (image.naturalWidth <= 0) {
        finish(false);
        return;
      }
      if (typeof image.decode !== "function") {
        finish(true);
        return;
      }
      try {
        void image.decode().then(
          () => finish(image.naturalWidth > 0),
          () => finish(false)
        );
      } catch {
        finish(false);
      }
    };

    const handleError = () => finish(false);
    const handleAbort = () => finish(false, true);

    if (signal.aborted) {
      finish(false, true);
      return;
    }

    image.decoding = "async";
    image.fetchPriority = "low";
    image.addEventListener("load", handleLoad);
    image.addEventListener("error", handleError);
    signal.addEventListener("abort", handleAbort, { once: true });
    timeoutId = setTimeout(() => finish(false, true), timeoutMs);

    try {
      if (candidate.sizes) image.sizes = candidate.sizes;
      if (candidate.srcSet) image.srcset = candidate.srcSet;
      image.src = candidate.src;
      if (image.complete) handleLoad();
    } catch {
      finish(false, true);
    }
  });
}

/**
 * Tries a WebP source and then its JPEG equivalent. Both attempts inherit the
 * same abort signal so replacing a selection cancels either in-flight request.
 *
 * @param {{id: string, image: string}} slide
 * @param {AbortSignal} signal
 * @param {number} [timeoutMs]
 * @param {() => HTMLImageElement} [imageFactory]
 * @returns {Promise<"webp" | "jpeg" | null>}
 */
export async function preloadConceptImage(
  slide,
  signal,
  timeoutMs = DEFAULT_IMAGE_LOAD_TIMEOUT_MS,
  imageFactory = () => new Image()
) {
  if (!slide || typeof slide.id !== "string" || typeof slide.image !== "string" || slide.image.trim() === "") {
    throw new TypeError("slide must include a string id and image URL");
  }

  const isResort = slide.id === "resort";
  const sizes = isResort ? "(max-width: 768px) 100vw, 66vw" : undefined;
  const webpPath = slide.image.replace(/\.jpe?g$/i, ".webp");
  const webpAvailable = await loadImageCandidate(
    {
      src: webpPath,
      srcSet: isResort ? "/images/resort-villa-sm.webp 640w, /images/resort-villa.webp 1200w" : undefined,
      sizes
    },
    signal,
    timeoutMs,
    imageFactory
  );
  if (webpAvailable) return "webp";
  if (signal.aborted) return null;

  const jpegAvailable = await preloadJpegConceptImage(slide, signal, timeoutMs, imageFactory);
  return jpegAvailable ? "jpeg" : null;
}

/**
 * Loads the JPEG source without retrying WebP. This is used when the currently
 * rendered WebP failed, so a working JPEG can be committed to the actual view.
 *
 * @param {{id: string, image: string}} slide
 * @param {AbortSignal} signal
 * @param {number} [timeoutMs]
 * @param {() => HTMLImageElement} [imageFactory]
 * @returns {Promise<boolean>}
 */
export function preloadJpegConceptImage(
  slide,
  signal,
  timeoutMs = DEFAULT_IMAGE_LOAD_TIMEOUT_MS,
  imageFactory = () => new Image()
) {
  if (!slide || typeof slide.id !== "string" || typeof slide.image !== "string" || slide.image.trim() === "") {
    throw new TypeError("slide must include a string id and image URL");
  }
  const isResort = slide.id === "resort";
  return loadImageCandidate(
    {
      src: slide.image,
      srcSet: isResort ? "/images/resort-villa-sm.jpg 640w, /images/resort-villa.jpg 1200w" : undefined,
      sizes: isResort ? "(max-width: 768px) 100vw, 66vw" : undefined
    },
    signal,
    timeoutMs,
    imageFactory
  );
}

/**
 * Produces exactly the source attributes the hero should render for a verified format.
 *
 * @param {{id: string, image: string}} slide
 * @param {"webp" | "jpeg"} format
 * @returns {{webpSrcSet: string | undefined, jpegSrc: string, jpegSrcSet: string | undefined, sizes: string | undefined}}
 */
export function getConceptImageSource(slide, format) {
  if (!slide || typeof slide.id !== "string" || typeof slide.image !== "string" || slide.image.trim() === "") {
    throw new TypeError("slide must include a string id and image URL");
  }
  if (format !== "webp" && format !== "jpeg") {
    throw new TypeError("format must be webp or jpeg");
  }

  const isResort = slide.id === "resort";
  return {
    webpSrcSet: format === "webp"
      ? isResort
        ? "/images/resort-villa-sm.webp 640w, /images/resort-villa.webp 1200w"
        : slide.image.replace(/\.jpe?g$/i, ".webp")
      : undefined,
    jpegSrc: slide.image,
    jpegSrcSet: format === "jpeg" && isResort
      ? "/images/resort-villa-sm.jpg 640w, /images/resort-villa.jpg 1200w"
      : undefined,
    sizes: isResort ? "(max-width: 768px) 100vw, 66vw" : undefined
  };
}
