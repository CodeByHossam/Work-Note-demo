// Centralized server configuration.
// Values come from server/.env locally and from Render's Environment
// variables in production. Secrets never belong in source control.

const path = require("path");
require("dotenv").config({
  path: path.join(__dirname, "..", ".env"),
  quiet: true,
});

const isRender = process.env.RENDER === "true";
const nodeEnv =
  process.env.NODE_ENV || (isRender ? "production" : "development");
const port = Number(process.env.PORT) || 3500;
const mongoUri = process.env.MONGODB_URI;
const jwtSecret = process.env.JWT_SECRET;
const jwtExpiresIn = process.env.JWT_EXPIRES_IN || "15m";

if (!mongoUri) {
  throw new Error(
    "MONGODB_URI is missing. Add it to server/.env or the Render environment.",
  );
}

if (!jwtSecret) {
  throw new Error(
    "JWT_SECRET is missing. Add it to server/.env or the Render environment.",
  );
}

// CLIENT_URLS accepts a comma-separated list, e.g.
// CLIENT_URLS=https://work-note-app.onrender.com
const clientUrls = (process.env.CLIENT_URLS || "")
  .split(",")
  .map((url) => url.trim().replace(/\/+$/, ""))
  .filter(Boolean);

// Known deployed frontend. This is a public URL, not a secret, and acts as a
// fallback if CLIENT_URLS is missing in Render. CLIENT_URLS can add or
// replace origins without a code change.
const deployedClientUrls = ["https://work-note-app.onrender.com"];

// Local Vite dev/preview origins. These are never enabled in production.
const developmentOrigins = [
  "http://localhost:5173",
  "http://127.0.0.1:5173",
  "http://localhost:4173",
  "http://127.0.0.1:4173",
];

const corsOrigins = [
  ...new Set([
    ...clientUrls,
    ...deployedClientUrls,
    ...(nodeEnv === "production" ? [] : developmentOrigins),
  ]),
];

module.exports = {
  nodeEnv,
  isProduction: nodeEnv === "production",
  port,
  mongoUri,
  jwtSecret,
  jwtExpiresIn,
  corsOrigins,
};
