import { createFileRoute } from "@tanstack/react-router";
import { ObjectId } from "mongodb";
import { donations } from "@/server/db.server";
import { verifyCryptomusWebhook } from "@/server/cryptomus.server";
import { applyCryptomusPayment } from "@/server/donations.server";

// Cryptomus posts payment status updates here. The donation id is the order_id.
export const Route = createFileRoute("/api/cryptomus-callback")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        let payload: Record<string, unknown>;
        try {
          payload = (await request.json()) as Record<string, unknown>;
        } catch {
          return new Response("Bad json", { status: 400 });
        }
        if (!verifyCryptomusWebhook(payload))
          return new Response("Invalid signature", { status: 401 });

        const orderId = typeof payload["order_id"] === "string" ? payload["order_id"] : "";
        if (!/^[0-9a-f]{24}$/i.test(orderId))
          return new Response("Bad order", { status: 400 });

        const col = await donations();
        const d = await col.findOne({ _id: new ObjectId(orderId) });
        if (!d) return new Response("Not found", { status: 404 });
        if (d.method !== "cryptomus") return new Response("Not a card donation", { status: 400 });

        const status = typeof payload["status"] === "string" ? payload["status"] : "";
        const amount =
          typeof payload["amount"] === "string" ? Number(payload["amount"]) : undefined;
        await applyCryptomusPayment(d, status, amount);
        return new Response("ok", { status: 200 });
      },
    },
  },
});