import crypto from "node:crypto";

interface StripeEventLike {
  type?: string;
  data?: {
    object?: {
      customer_details?: {
        email?: string | null;
      };
      customer_email?: string | null;
    };
  };
}

export function verifyStripeWebhookSignature(
  payload: string,
  signatureHeader: string | null,
  webhookSecret: string
): boolean {
  if (!signatureHeader) return false;

  const parts = signatureHeader.split(",").reduce<Record<string, string>>((acc, part) => {
    const [key, value] = part.split("=");
    if (key && value) {
      acc[key] = value;
    }
    return acc;
  }, {});

  const timestamp = parts.t;
  const signature = parts.v1;

  if (!timestamp || !signature) return false;

  const signedPayload = `${timestamp}.${payload}`;
  const expectedSignature = crypto
    .createHmac("sha256", webhookSecret)
    .update(signedPayload)
    .digest("hex");

  try {
    return crypto.timingSafeEqual(Buffer.from(signature), Buffer.from(expectedSignature));
  } catch {
    return false;
  }
}

export function extractPurchasedEmail(event: StripeEventLike): string | null {
  if (event.type !== "checkout.session.completed") {
    return null;
  }

  return (
    event.data?.object?.customer_details?.email ?? event.data?.object?.customer_email ?? null
  );
}
