import type { MiddlewareHandler } from "hono";
import { Variables } from "../types/hono";

export type AuthUser = {
  email?: string;
  name?: string;
};

export const auth: MiddlewareHandler<{ Variables: Variables }> = async (c, next) => {
  let identity: AuthUser | undefined;

  if (import.meta.env?.DEV) {
    identity = {
      email: "test@example.com",
      name: "Local Developer",
    };
  } else {
    identity = await c.executionCtx.access?.getIdentity();
  }

  if (!identity) {
    return c.json({ error: "Unauthorized" }, 401);
  }

  c.set("user", identity);

  await next();
};
