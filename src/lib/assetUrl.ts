const CDN_BASE = (import.meta.env.VITE_ASSETS_BASE_URL as string | undefined)?.replace(/\/$/, "");

/**
 * Resolves a root-relative public asset path (e.g. "/mithun.webp") to the CDN
 * URL when VITE_ASSETS_BASE_URL is configured, otherwise falls back to the
 * local /public copy so the app still works without any CDN set up.
 */
export function assetUrl(path: string): string {
  if (!CDN_BASE || !path.startsWith("/")) return encodeURI(path);
  return `${CDN_BASE}${encodeURI(path)}`;
}

/** The 480 or 960 px copy of a photo, made by scripts/small-photos.py and shipped with the site itself. */
export const smallUrl = (path: string, width: 480 | 960) => encodeURI(`/small${path}.${width}.webp`);

/** Lets the browser take the smallest copy that is still sharp. Originals are wider than 960 where it matters, so "1600w" only has to rank last. */
export const photoSet = (path: string) => `${smallUrl(path, 480)} 480w, ${smallUrl(path, 960)} 960w, ${assetUrl(path)} 1600w`;
