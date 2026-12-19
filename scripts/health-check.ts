import { env } from "node:process";

async function main() {
  const url = env.HEALTH_CHECK_URL;

  if (!url) {
    throw new Error("HEALTH_CHECK_URL is required");
  }

  const response = await fetch(url, {
    signal: AbortSignal.timeout(30_000),
  });

  console.log(`HTTP ${response.status}`);

  if (!response.ok) {
    throw new Error("Website health check failed");
  }

  console.log("Website is healthy!");
}

main().catch((error) => {
  console.error("Health check failed:", error);
  process.exitCode = 1;
});
