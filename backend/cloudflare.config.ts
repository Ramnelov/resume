import { existsSync } from "node:fs";
import process from "node:process";
import { type CloudflareConfig, bindings } from "cf/config";

if (existsSync(".env")) {
  process.loadEnvFile(".env");
}

const apiDomain = process.env.API_DOMAIN;
const filesBucketName = process.env.FILES_BUCKET_NAME;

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
    ...(apiDomain ? { domains: [apiDomain] } : {}),
    env: {
      BUCKET: bindings.r2({ name: filesBucketName ?? "dev-bucket" }),
    },
  },
} satisfies CloudflareConfig;
