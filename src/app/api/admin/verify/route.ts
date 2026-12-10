import { NextResponse } from "next/server";
import {
  ADMIN_COOKIE_NAME,
  computeAdminSessionToken,
  getExpectedAdminPassword,
} from "@/lib/admin-auth";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const submittedKey = String(body.accessKey || body.password || "").trim();
    const submittedEmail = String(
      body.email || process.env.ADMIN_EMAIL || "admin@hatake.it"
    )
      .trim()
      .toLowerCase();

    const expectedPassword = getExpectedAdminPassword();
    if (!expectedPassword || submittedKey !== expectedPassword) {
      return NextResponse.json(
        { ok: false, error: "Invalid Admin .env password." },
        { status: 401 }
      );
    }

    const res = NextResponse.json({
      ok: true,
      adminEmail: submittedEmail || "admin@hatake.it",
      mode: "env-admin-key",
    });

    res.cookies.set(ADMIN_COOKIE_NAME, computeAdminSessionToken(), {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 12,
    });

    return res;
  } catch {
    return NextResponse.json(
      { ok: false, error: "Verification error." },
      { status: 400 }
    );
  }
}

export async function DELETE() {
  const res = NextResponse.json({ ok: true });
  res.cookies.delete(ADMIN_COOKIE_NAME);
  return res;
}
