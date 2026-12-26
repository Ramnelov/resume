import { Hono } from "hono";
import { auth } from "./middlewares/auth";
import { corsMiddleware } from "./middlewares/cors";
import { Variables } from "./types/hono";
import resume from "./routes/resume";

const app = new Hono<{ Variables: Variables }>();

app.use("/*", corsMiddleware);
app.use("/*", auth);

app.onError((err, c) => {
  console.error(err, { event: "request_failed", message: "Request failed" });

  return c.json({ error: "Internal server error" }, 500);
});

app.get("/", (c) => {
  const user = c.get("user");

  return c.json({
    email: user.email,
  });
});

app.route("/resume", resume);

export default app;
