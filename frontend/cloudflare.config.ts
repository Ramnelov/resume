import process from "node:process";
import type { CloudflareConfig } from "cf/config";
import { existsSync } from "node:fs";

if (existsSync(".env")) {
  process.loadEnvFile(".env");
}

const websiteDomain = process.env.WEBSITE_DOMAIN;

export default {
  worker: {
    name: "frontend",
    compatibilityDate: "2026-12-08",
    observability: {
      enabled: true,
      logs: {
        enabled: true,
      },
      traces: {
        enabled: true,
        headSamplingRate: 0.05,
      },
      issues: {
        enabled: true,
      },
    },
    assets: {
      notFoundHandling: "single-page-application",
    },
    ...(websiteDomain ? { domains: [websiteDomain, `www.${websiteDomain}`] } : {}),
  },
} satisfies CloudflareConfig;
