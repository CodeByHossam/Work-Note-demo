// Centralized deployment configuration for the client.
// Values are read from client/.env locally and from Render's Environment
// variables in production. Only variables prefixed with VITE_ are exposed
// to the browser, so never put secrets in this file.

const rawApiUrl = (
  import.meta.env.VITE_API_URL || "http://localhost:3500/api"
)
  .trim()
  .replace(/\/+$/, "");

if (import.meta.env.PROD && !import.meta.env.VITE_API_URL) {
  console.warn(
    "VITE_API_URL is not set. The production build will call localhost. " +
      "Add it in the Render Static Site environment.",
  );
}

// Accept both "https://host" and "https://host/api" so the same value works
// whether or not the /api suffix is included.
export const API_BASE_URL = rawApiUrl.endsWith("/api")
  ? rawApiUrl
  : `${rawApiUrl}/api`;

export const IS_PRODUCTION = import.meta.env.PROD;
