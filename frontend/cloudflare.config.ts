import process from "node:process";
import type { CloudflareConfig } from "cf/config";
import { existsSync } from "node:fs";

if (existsSync(".env")) {
  process.loadEnvFile(".env");
}

const websiteDomain = process.env.WEBSITE_DOMAIN!;

if (!websiteDomain) {
  throw new Error("WEBSITE_DOMAIN must be set to configure the frontend domains.");
}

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
    domains: [websiteDomain, `www.${websiteDomain}`],
  },
} satisfies CloudflareConfig;
