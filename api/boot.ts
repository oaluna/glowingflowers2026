import { Hono } from "hono";
import { bodyLimit } from "hono/body-limit";
import type { HttpBindings } from "@hono/node-server";
import { fetchRequestHandler } from "@trpc/server/adapters/fetch";
import { appRouter } from "./router";
import { createContext } from "./context";
import { env } from "./lib/env";
import { handleStripeWebhook } from "./stripe/checkout";

const app = new Hono<{ Bindings: HttpBindings }>();

app.use(bodyLimit({ maxSize: 50 * 1024 * 1024 }));

// Stripe webhook endpoint (must be raw body for signature verification)
app.post("/api/webhooks/stripe", async (c) => {
  try {
    const signature = c.req.header("stripe-signature") || "";
    const body = await c.req.text();
    
    await handleStripeWebhook(signature, body);
    
    return c.json({ received: true });
  } catch (error) {
    console.error("Webhook error:", error);
    return c.json(
      { error: "Webhook handler failed", message: (error as Error).message },
      400
    );
  }
});

// tRPC handler
app.use("/api/trpc/*", async (c) => {
  return fetchRequestHandler({
    endpoint: "/api/trpc",
    req: c.req.raw,
    router: appRouter,
    createContext,
  });
});

app.all("/api/*", (c) => c.json({ error: "Not Found" }, 404));

export default app;

if (env.isProduction) {
  const { serve } = await import("@hono/node-server");
  const { serveStaticFiles } = await import("./lib/vite");
  serveStaticFiles(app);

  const port = parseInt(process.env.PORT || "3000");
  serve({ fetch: app.fetch, port }, () => {
    console.log(`Server running on http://localhost:${port}/`);
  });
}
