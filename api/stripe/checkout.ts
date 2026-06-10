import Stripe from "stripe";
import { z } from "zod";
import * as dbRelations from "../../db/relations";
import { orders } from "../../db/schema";
import { eq } from "drizzle-orm";

// Initialize Stripe
const stripe = new Stripe(
  process.env.STRIPE_SECRET_KEY ||
    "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",
);

// Helper to get shipping address from session
function getShippingAddress(session: unknown): Record<string, unknown> | null {
  const shipping = (session as Record<string, unknown>).shipping;
  if (shipping && typeof shipping === "object") {
    return shipping as Record<string, unknown>;
  }
  return null;
}

function getDb() {
  const relations = dbRelations as any;
  if (typeof relations.getDb === "function") {
    return relations.getDb();
  }
  if (relations.db) {
    return relations.db;
  }
  if (relations.default) {
    return relations.default;
  }
  throw new Error("Database client not found");
}

const createSessionSchema = z.object({
  items: z.array(
    z.object({
      name: z.string(),
      price: z.number(),
      quantity: z.number(),
      imgUrl: z.string().optional(),
    })
  ),
  successUrl: z.string(),
  cancelUrl: z.string(),
});

const getSessionSchema = z.object({
  sessionId: z.string(),
});

export const stripeRouter = {
  createSession: async (input: z.infer<typeof createSessionSchema>) => {
    const { items, successUrl, cancelUrl } = createSessionSchema.parse(input);

    if (!items.length) {
      throw new Error("Cart is empty");
    }

    const lineItems = items.map((item) => ({
      price_data: {
        currency: "usd",
        product_data: {
          name: item.name,
          images: item.imgUrl ? [item.imgUrl] : undefined,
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
        allowed_countries: ["US"],
      },
      phone_number_collection: {
        enabled: true,
      },
      metadata: {
        items: JSON.stringify(items.map((item) => ({ name: item.name, qty: item.quantity }))),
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
  },

  getSession: async (input: z.infer<typeof getSessionSchema>) => {
    const { sessionId } = getSessionSchema.parse(input);

    const session = await stripe.checkout.sessions.retrieve(sessionId, {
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
        .where(eq(orders.stripeSessionId, sessionId));
    }

    return session;
  },
};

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
        const session = event.data.object as any;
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
        const paymentIntent = event.data.object as any;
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
