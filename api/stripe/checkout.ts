import { z } from "zod";
import Stripe from "stripe";
import { createRouter, publicQuery } from "../middleware";
import { env } from "../lib/env";
import { getDb } from "../queries/connection";
import { orders } from "../../db/schema";
import { eq } from "drizzle-orm";

// Initialize Stripe
const stripe = new Stripe(env.stripeSecretKey || "", {
  apiVersion: "2026-04-22.dahlia",
});

// Helper to get shipping address from session
function getShippingAddress(session: unknown): Record<string, unknown> | null {
  // Access shipping data safely from the session
  const shipping = (session as Record<string, unknown>).shipping;
  if (shipping && typeof shipping === 'object') {
    return shipping as Record<string, unknown>;
  }
  return null;
}

export const stripeRouter = createRouter({
  createSession: publicQuery
    .input(
      z.object({
        items: z.array(
          z.object({
            name: z.string(),
            price: z.number(),
            quantity: z.number(),
            image: z.string().optional(),
          })
        ),
        successUrl: z.string(),
        cancelUrl: z.string(),
      })
    )
    .mutation(async ({ input }) => {
      try {
        const { items, successUrl, cancelUrl } = input;

        if (!items.length) {
          throw new Error("Cart is empty");
        }

        const lineItems = items.map((item) => ({
          price_data: {
            currency: "usd",
            product_data: {
              name: item.name,
              images: item.image ? [item.image] : undefined,
            },
            unit_amount: Math.round(item.price * 100),
          },
          quantity: item.quantity,
        }));

        const session = await stripe.checkout.sessions.create({
          payment_method_types: ["card"],
          line_items: lineItems,
          mode: "payment",
          success_url: successUrl,
          cancel_url: cancelUrl,
          shipping_address_collection: {
            allowed_countries: ["US", "CA", "VN", "GB", "AU", "FR", "DE", "JP"],
          },
          phone_number_collection: {
            enabled: true,
          },
          metadata: {
            items: JSON.stringify(items.map((i) => ({ name: i.name, qty: i.quantity }))),
          },
        });

        const db = getDb();
        await db.insert(orders).values({
          stripeSessionId: session.id,
          status: "pending",
          totalAmount: String(items.reduce((sum, item) => sum + item.price * item.quantity, 0)),
          items: JSON.stringify(items),
        });

        return { sessionId: session.id, url: session.url };
      } catch (error) {
        console.error("Stripe checkout error:", error);
        throw new Error(
          error instanceof Error ? error.message : "Failed to create checkout session"
        );
      }
    }),

  getSession: publicQuery
    .input(z.object({ sessionId: z.string() }))
    .query(async ({ input }) => {
      try {
        const session = await stripe.checkout.sessions.retrieve(input.sessionId, {
          expand: ["line_items", "customer"],
        });

        if (session.payment_status === "paid") {
          const shippingAddr = getShippingAddress(session);
          const db = getDb();
          await db
            .update(orders)
            .set({
              status: "completed",
              stripePaymentIntentId: session.payment_intent as string,
              customerEmail: session.customer_details?.email || null,
              customerName: session.customer_details?.name || null,
              shippingAddress: shippingAddr ? JSON.stringify(shippingAddr) : null,
            })
            .where(eq(orders.stripeSessionId, input.sessionId));
        }

        return session;
      } catch (error) {
        console.error("Get session error:", error);
        throw new Error("Failed to retrieve session");
      }
    }),
});

// Webhook handler
export async function handleStripeWebhook(
  signature: string,
  body: string
): Promise<{ received: boolean }> {
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET || "";

  if (!webhookSecret) {
    console.warn("No webhook secret configured");
    return { received: true };
  }

  try {
    const event = stripe.webhooks.constructEvent(body, signature, webhookSecret);

    switch (event.type) {
      case "checkout.session.completed": {
        const session = event.data.object;
        const shippingAddr = getShippingAddress(session);
        const db = getDb();

        await db
          .update(orders)
          .set({
            status: "completed",
            stripePaymentIntentId: session.payment_intent as string,
            customerEmail: session.customer_details?.email || null,
            customerName: session.customer_details?.name || null,
            shippingAddress: shippingAddr ? JSON.stringify(shippingAddr) : null,
          })
          .where(eq(orders.stripeSessionId, session.id));

        console.log(`Order ${session.id} marked as completed`);
        break;
      }

      case "payment_intent.payment_failed": {
        const paymentIntent = event.data.object;
        console.log(`Payment failed: ${paymentIntent.id}`);
        break;
      }

      default:
        console.log(`Unhandled event type: ${event.type}`);
    }

    return { received: true };
  } catch (error) {
    console.error("Webhook error:", error);
    throw error;
  }
}
