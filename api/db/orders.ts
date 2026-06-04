import { z } from "zod";
import { createRouter, publicQuery } from "../middleware";
import { getDb } from "../queries/connection";
import { orders } from "../../db/schema";
import { eq } from "drizzle-orm";

export const orderRouter = createRouter({
  list: publicQuery.query(async () => {
    const db = getDb();
    const allOrders = await db.select().from(orders);
    return allOrders;
  }),

  getBySessionId: publicQuery
    .input(z.object({ sessionId: z.string() }))
    .query(async ({ input }) => {
      const db = getDb();
      const result = await db
        .select()
        .from(orders)
        .where(eq(orders.stripeSessionId, input.sessionId))
        .limit(1);
      return result[0] ?? null;
    }),

  getByPaymentIntent: publicQuery
    .input(z.object({ paymentIntentId: z.string() }))
    .query(async ({ input }) => {
      const db = getDb();
      const result = await db
        .select()
        .from(orders)
        .where(eq(orders.stripePaymentIntentId, input.paymentIntentId))
        .limit(1);
      return result[0] ?? null;
    }),
});
