import { existsSync } from "node:fs";
import process from "node:process";
import { type CloudflareConfig, bindings } from "cf/config";

if (existsSync(".env")) {
  process.loadEnvFile(".env");
}

const apiDomain = process.env.API_DOMAIN;
const filesBucketName = process.env.FILES_BUCKET_NAME;

if (!apiDomain) {
  throw new Error("API_DOMAIN must be set to configure the backend domain.");
}

if (!filesBucketName) {
  throw new Error("FILES_BUCKET_NAME must be set to configure the R2 binding.");
}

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
    domains: [apiDomain],
    env: {
      BUCKET: bindings.r2({ name: filesBucketName }),
    },
  },
} satisfies CloudflareConfig;
