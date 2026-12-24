import { Hono } from "hono";
import type { Bindings } from "../types/bindings";
import type { Variables } from "../types/hono";

const resume = new Hono<{
  Bindings: Bindings;
  Variables: Variables;
}>();

const RESUME_FILE = import.meta.env.VITE_RESUME_FILE;

resume.get("/", async (c) => {
  const object = await c.env.BUCKET.get(RESUME_FILE);

  if (!object) {
    return c.json({ error: "Resume not found" }, 404);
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

  return c.json({ success: true });
});

export default resume;
