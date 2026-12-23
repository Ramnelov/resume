import { Hono } from "hono";
import { auth } from "./middlewares/auth";
import { Variables } from "./types/hono";

const app = new Hono<{ Variables: Variables }>();

app.use("/*", auth);

app.get("/", (c) => {
  const user = c.get("user");

  return c.json({
    email: user.email,
    name: user.name,
  });
});

export default app;
