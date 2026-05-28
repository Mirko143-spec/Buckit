import { db } from "@/db";
import { users } from "@/db/schema";
import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { signJWT } from "@/lib/auth";
import { cookies } from "next/headers";

export async function POST(request: Request) {
  try {
    const { email, password } = await request.json();

    if (!email || !password) {
      return NextResponse.json({ error: "E-post och lösenord krävs" }, { status: 400 });
    }

    const user = await db.query.users.findFirst({
      where: eq(users.email, email),
    });

    if (!user) {
      return NextResponse.json({ error: "Fel e-post eller lösenord" }, { status: 401 });
    }

    if (!user.isActive) {
      return NextResponse.json({ error: "Kontot är inaktiverat. Kontakta support." }, { status: 403 });
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);

    if (!isPasswordValid) {
      return NextResponse.json({ error: "Fel e-post eller lösenord" }, { status: 401 });
    }

    if (!user.emailConfirmed) {
      return NextResponse.json({ error: "Bekräfta din e-post först. Kolla din inkorg för bekräftelsemejlet." }, { status: 403 });
    }

    const token = await signJWT({ userId: user.id, email: user.email });

    const cookieStore = await cookies();
    cookieStore.set("auth_token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 60 * 60 * 24,
      path: "/",
    });

    return NextResponse.json({
      message: "Inloggad!",
      user: { id: user.id, name: user.name, email: user.email }
    });

  } catch {
    return NextResponse.json({ error: "Något gick fel" }, { status: 500 });
  }
}
