import { createFileRoute } from "@tanstack/react-router";
import { ObjectId } from "mongodb";
import { donations } from "@/server/db.server";
import { verifyDogpayWebhook } from "@/server/dogpay.server";
import { applyDogpayPayment } from "@/server/donations.server";

// DogPay posts pay order updates here. Put this URL
// (https://orvellacares.org/api/dogpay-webhook) in your DogPay API Management
// dashboard as the Webhook URL. The donation id is sent as callId.
export const Route = createFileRoute("/api/dogpay-webhook")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const raw = await request.text();
        if (!verifyDogpayWebhook(raw, request.headers.get("wh-signature")))
          return new Response("Invalid signature", { status: 401 });

        let payload: { event_identifier?: string; data?: Record<string, unknown> };
        try {
          payload = JSON.parse(raw) as typeof payload;
        } catch {
          return new Response("Bad json", { status: 400 });
        }
        const data = payload.data ?? {};
        const callId = typeof data["callId"] === "string" ? data["callId"] : "";
        const orderId = typeof data["id"] === "string" ? data["id"] : "";
        const status = typeof data["status"] === "string" ? data["status"] : "";

        const col = await donations();
        let d = null;
        if (/^[0-9a-f]{24}$/i.test(callId)) {
          d = await col.findOne({ _id: new ObjectId(callId) });
        }
        if (!d && orderId) d = await col.findOne({ providerRef: orderId });
        if (d && d.method === "dogpay" && status) {
          const rawUsd = data["usdAmount"] ?? data["amount"];
          const usd = rawUsd !== undefined ? Number(rawUsd) : undefined;
          await applyDogpayPayment(d, status, usd);
        }
        return new Response("ok", { status: 200 });
      },
    },
  },
});