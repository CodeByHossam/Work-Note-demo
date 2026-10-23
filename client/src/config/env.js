// Centralized deployment configuration for the client.
// Values are read from client/.env locally and from Render's Environment
// variables in production. Only variables prefixed with VITE_ are exposed
// to the browser, so never put secrets in this file.

const isProductionBuild = import.meta.env.PROD;

// Production fallback so a missing Render environment variable does not
// silently point the deployed site at localhost. VITE_API_URL still wins.
const defaultApiUrl = isProductionBuild
  ? "https://work-note-api.onrender.com/api"
  : "http://localhost:3500/api";

const rawApiUrl = (import.meta.env.VITE_API_URL || defaultApiUrl)
  .trim()
  .replace(/\/+$/, "");

if (isProductionBuild && !import.meta.env.VITE_API_URL) {
  console.warn(
    "VITE_API_URL is not set. Using the default Render API URL " +
      "https://work-note-api.onrender.com/api.",
  );
}

// Accept both "https://host" and "https://host/api" so the same value works
// whether or not the /api suffix is included.
export const API_BASE_URL = rawApiUrl.endsWith("/api")
  ? rawApiUrl
  : `${rawApiUrl}/api`;

export const IS_PRODUCTION = import.meta.env.PROD;
