import { type CloudflareConfig, bindings } from "cf/config";

export default {
  worker: {
    name: "backend",
    compatibilityDate: "2026-12-16",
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
    entrypoint: "./src/index.ts",
    domains: ["api.ramnelov.com"],
    env: {
      BUCKET: bindings.r2({ name: "ramnelov-files" }),
    },
  },
} satisfies CloudflareConfig;
