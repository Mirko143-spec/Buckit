import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { signAdminJWT } from "@/admin/auth";
import { ADMIN_CREDENTIALS } from "@/admin/config";
import { createActivityLog } from "@/admin/services/activity-logs";

export async function POST(request: Request) {
  try {
    const { email, password } = await request.json();

    if (
      email !== ADMIN_CREDENTIALS.email ||
      password !== ADMIN_CREDENTIALS.password
    ) {
      return NextResponse.json({ error: "Fel e-post eller lösenord" }, { status: 401 });
    }

    const token = await signAdminJWT({ email });

    const cookieStore = await cookies();
    cookieStore.set("admin_token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 60 * 60 * 2,
      path: "/",
    });

    await createActivityLog({
      action: "ADMIN_LOGIN",
      details: { email },
    });

    return NextResponse.json({ message: "Admin inloggad", email });
  } catch {
    return NextResponse.json({ error: "Något gick fel" }, { status: 500 });
  }
}
