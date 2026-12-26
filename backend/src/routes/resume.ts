import { Hono } from "hono";
import type { Bindings } from "../types/bindings";
import type { Variables } from "../types/hono";
import { MOCK_RESUME } from "../lib/mockResume";

const resume = new Hono<{
  Bindings: Bindings;
  Variables: Variables;
}>();

const RESUME_FILE = import.meta.env.DEV ? "resume.md" : import.meta.env.VITE_RESUME_FILE;
const FILES_DOMAIN = import.meta.env.VITE_FILES_DOMAIN;
const FILES_ZONE_ID = import.meta.env.VITE_FILES_ZONE_ID;

async function invalidateResumeCache(token: string) {
  const response = await fetch(
    `https://api.cloudflare.com/client/v4/zones/${FILES_ZONE_ID}/invalidate_cache`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        files: [`https://${FILES_DOMAIN}/${RESUME_FILE}`],
      }),
    },
  );

  if (!response.ok) {
    throw new Error(`Cloudflare cache invalidation failed with status ${response.status}`);
  }

  const result: unknown = await response.json();

  if (
    typeof result !== "object" ||
    result === null ||
    !("success" in result) ||
    result.success !== true
  ) {
    throw new Error("Cloudflare cache invalidation was unsuccessful");
  }
}

resume.get("/", async (c) => {
  let object = await c.env.BUCKET.get(RESUME_FILE);

  if (!object) {
    if (!import.meta.env.DEV) {
      return c.json({ error: "Resume not found" }, 404);
    }

    await c.env.BUCKET.put(RESUME_FILE, MOCK_RESUME, {
      httpMetadata: {
        contentType: "text/markdown; charset=utf-8",
      },
    });
    object = await c.env.BUCKET.get(RESUME_FILE);

    if (!object) {
      throw new Error("Could not initialize the local resume in the R2 bucket.");
    }
  }

  return c.text(await object.text());
});

resume.put("/", async (c) => {
  const content = await c.req.text();

  await c.env.BUCKET.put(RESUME_FILE, content, {
    httpMetadata: {
      contentType: "text/markdown; charset=utf-8",
    },
  });

  if (import.meta.env.DEV) {
    console.info({
      event: "resume_cache_invalidation_skipped",
      message: "Skipping resume cache invalidation in development.",
    });
  } else {
    try {
      await invalidateResumeCache(c.env.CLOUDFLARE_CACHE_PURGE_TOKEN);
    } catch (error) {
      console.error(error, {
        event: "resume_cache_invalidation_failed",
        message: "Resume was saved, but CDN cache invalidation failed.",
      });

      return c.json({ error: "Resume was saved, but the CDN cache could not be refreshed." }, 502);
    }
  }

  return c.json({ success: true });
});

export default resume;
