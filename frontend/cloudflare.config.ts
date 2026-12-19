import type { CloudflareConfig } from "cf/config";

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
    domains: ["ramnelov.com", "www.ramnelov.com"],
  },
} satisfies CloudflareConfig;
