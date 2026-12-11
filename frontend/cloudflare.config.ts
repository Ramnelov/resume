import type { CloudflareConfig } from "cf/config";

export default {
  worker: {
    name: "frontend",
    compatibilityDate: "2026-12-08",
    observability: {
      enabled: true,
    },
    assets: {
      notFoundHandling: "single-page-application",
    },
    domains: ["ramnelov.com"],
  },
} satisfies CloudflareConfig;
