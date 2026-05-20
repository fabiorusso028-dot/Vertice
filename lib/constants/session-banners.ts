/** One-shot messages passed between pages via sessionStorage (client only). */

export const ESTIMATE_BANNER_KEY = "vertice.estimateBanner";

export function setEstimateBanner(message: string) {
  if (typeof window === "undefined") return;
  sessionStorage.setItem(ESTIMATE_BANNER_KEY, message);
}

export function consumeEstimateBanner(): string | null {
  if (typeof window === "undefined") return null;
  const message = sessionStorage.getItem(ESTIMATE_BANNER_KEY);
  if (message) {
    sessionStorage.removeItem(ESTIMATE_BANNER_KEY);
  }
  return message;
}
