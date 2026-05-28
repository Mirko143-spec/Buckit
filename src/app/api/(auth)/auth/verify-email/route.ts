import { db } from "@/db";
import { users } from "@/db/schema";
import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { signJWT, verifyJWT } from "@/lib/auth";
import { cookies } from "next/headers";

export async function POST(request: Request) {
  try {
    const { token } = await request.json();

    if (!token) {
      return NextResponse.json({ error: "Token krävs" }, { status: 400 });
    }

    const user = await db.query.users.findFirst({
      where: eq(users.emailConfirmToken, token),
    });

    if (!user) {
      // Token kan vara förbrukad från en tidigare lyckad verifiering
      // (t.ex. om komponenten remountade och skickade en andra request).
      // Kolla om användaren redan är inloggad via auth_cookie istället.
      const cookieStore = await cookies();
      const authToken = cookieStore.get("auth_token")?.value;
      if (authToken) {
        const payload = await verifyJWT(authToken);
        if (payload) {
          const alreadyConfirmed = await db.query.users.findFirst({
            where: eq(users.id, payload.userId),
          });
          if (alreadyConfirmed?.emailConfirmed) {
            return NextResponse.json({
              message: "E-postadressen är redan bekräftad",
              user: { id: alreadyConfirmed.id, name: alreadyConfirmed.name, email: alreadyConfirmed.email },
            });
          }
        }
      }
      return NextResponse.json({ error: "Ogiltig eller utgången länk" }, { status: 400 });
    }

    if (user.emailConfirmed) {
      // Already confirmed - still log them in
      const jwt = await signJWT({ userId: user.id, email: user.email });
      const cookieStore = await cookies();
      cookieStore.set("auth_token", jwt, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        maxAge: 60 * 60 * 24,
        path: "/",
      });
      return NextResponse.json({ message: "E-postadressen är redan bekräftad", user: { id: user.id, name: user.name, email: user.email } });
    }

    await db.update(users)
      .set({ emailConfirmed: true, emailConfirmToken: null })
      .where(eq(users.id, user.id));

    // Auto-login after verification
    const jwt = await signJWT({ userId: user.id, email: user.email });
    const cookieStore = await cookies();
    cookieStore.set("auth_token", jwt, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 60 * 60 * 24,
      path: "/",
    });

    return NextResponse.json({
      message: "E-postadressen är nu bekräftad!",
      user: { id: user.id, name: user.name, email: user.email },
    });
  } catch {
    return NextResponse.json({ error: "Något gick fel" }, { status: 500 });
  }
}
