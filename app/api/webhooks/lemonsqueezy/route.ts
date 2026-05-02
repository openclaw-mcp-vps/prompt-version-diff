import { randomUUID } from "node:crypto";

import { NextResponse } from "next/server";

import { extractPurchasedEmail, verifyStripeWebhookSignature } from "@/lib/lemonsqueezy";
import { updateStore } from "@/lib/store";

export async function POST(request: Request) {
  const payload = await request.text();
  const secret = process.env.STRIPE_WEBHOOK_SECRET;

  if (secret) {
    const signature = request.headers.get("stripe-signature");
    const isValid = verifyStripeWebhookSignature(payload, signature, secret);

    if (!isValid) {
      return NextResponse.json({ error: "Invalid webhook signature." }, { status: 401 });
    }
  }

  let event: unknown;

  try {
    event = JSON.parse(payload);
  } catch {
    return NextResponse.json({ error: "Malformed JSON payload." }, { status: 400 });
  }

  const email = extractPurchasedEmail(event as never);

  if (email) {
    await updateStore((store) => {
      const existing = store.purchases.find((purchase) => purchase.email.toLowerCase() === email.toLowerCase());

      if (!existing) {
        store.purchases.push({
          id: randomUUID(),
          email,
          source: "stripe",
          status: "active",
          createdAt: new Date().toISOString()
        });
      }
    });
  }

  return NextResponse.json({ received: true });
}
