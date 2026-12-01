/**
 * Umami analytics (https://umami.is). The tracker script is loaded in the
 * root layout and only reports from the production domain, so local dev and
 * preview deploys aren't counted. The website ID is public (it's in the page
 * HTML), so it lives here rather than in an env var.
 */
export const UMAMI_WEBSITE_ID = "8ddcc1ec-38d1-4623-a440-a08c08993485";
export const UMAMI_SCRIPT_URL = "https://cloud.umami.is/script.js";

type EventData = Record<string, string | number | boolean>;

declare global {
  interface Window {
    umami?: {
      track: (event: string, data?: EventData) => void;
    };
  }
}

/** Send a custom event. No-op if the tracker isn't loaded (dev, blockers). */
export const trackEvent = (event: string, data?: EventData) => {
  window.umami?.track(event, data);
};
