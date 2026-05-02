import { NextResponse } from "next/server";
import { z } from "zod";

import { ACCESS_COOKIE, ACCESS_COOKIE_VALUE } from "@/lib/paywall";
import { readStore } from "@/lib/store";

const unlockSchema = z.object({
  email: z.string().email()
});

export async function POST(request: Request) {
  try {
    const payload = unlockSchema.parse(await request.json());
    const store = await readStore();

    const hasActivePurchase = store.purchases.some(
      (purchase) =>
        purchase.email.toLowerCase() === payload.email.toLowerCase() && purchase.status === "active"
    );

    if (!hasActivePurchase) {
      return NextResponse.json(
        { error: "No active purchase found for that email." },
        { status: 403 }
      );
    }

    const response = NextResponse.json({ unlocked: true });
    response.cookies.set({
      name: ACCESS_COOKIE,
      value: ACCESS_COOKIE_VALUE,
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      maxAge: 60 * 60 * 24 * 30,
      path: "/"
    });

    return response;
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Invalid email format.", details: error.flatten() },
        { status: 400 }
      );
    }

    return NextResponse.json({ error: "Failed to unlock access." }, { status: 500 });
  }
}
