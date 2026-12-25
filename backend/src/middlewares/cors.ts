import { cors } from "hono/cors";

const websiteDomain = import.meta.env.VITE_WEBSITE_DOMAIN;
const allowedOrigins = new Set([`https://${websiteDomain}`, `https://www.${websiteDomain}`]);

export const corsMiddleware = cors({
  origin: (origin) => (allowedOrigins.has(origin) ? origin : undefined),
  credentials: true,
  allowMethods: ["GET", "PUT", "OPTIONS"],
  allowHeaders: ["Content-Type"],
});
