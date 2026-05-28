import { db } from "@/db";
import { users } from "@/db/schema";
import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";

export async function POST(request: Request) {
  try {
    const { token, password } = await request.json();

    if (!token || !password) {
      return NextResponse.json({ error: "Token och lösenord krävs" }, { status: 400 });
    }

    if (password.length < 8) {
      return NextResponse.json({ error: "Lösenordet måste vara minst 8 tecken" }, { status: 400 });
    }
    if (!/[A-Z]/.test(password)) {
      return NextResponse.json({ error: "Lösenordet måste innehålla minst en stor bokstav" }, { status: 400 });
    }
    if (!/[a-z]/.test(password)) {
      return NextResponse.json({ error: "Lösenordet måste innehålla minst en liten bokstav" }, { status: 400 });
    }
    if (!/\d/.test(password)) {
      return NextResponse.json({ error: "Lösenordet måste innehålla minst en siffra" }, { status: 400 });
    }

    const user = await db.query.users.findFirst({
      where: eq(users.resetPasswordToken, token),
    });

    if (!user) {
      return NextResponse.json({ error: "Ogiltig eller utgången länk" }, { status: 400 });
    }

    if (!user.resetPasswordExpires || new Date() > user.resetPasswordExpires) {
      return NextResponse.json({ error: "Länken har utgått, begär en ny" }, { status: 400 });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    await db.update(users)
      .set({
        password: hashedPassword,
        resetPasswordToken: null,
        resetPasswordExpires: null,
      })
      .where(eq(users.id, user.id));

    return NextResponse.json({ message: "Lösenordet har återställts!" });
  } catch {
    return NextResponse.json({ error: "Något gick fel" }, { status: 500 });
  }
}
