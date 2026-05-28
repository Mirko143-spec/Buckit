import { db } from "@/db";
import { users } from "@/db/schema";
import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { generateToken, generateTokenExpiry } from "@/lib/tokens";
import { sendEmail, resetPasswordEmail } from "@/lib/email";

export async function POST(request: Request) {
  try {
    const { email } = await request.json();

    if (!email) {
      return NextResponse.json({ error: "E-post krävs" }, { status: 400 });
    }

    const user = await db.query.users.findFirst({
      where: eq(users.email, email),
    });

    // Always return success to not reveal if email exists
    if (!user) {
      return NextResponse.json({ message: "Om kontot finns har ett återställningsmejl skickats" });
    }

    const token = generateToken();
    const expires = generateTokenExpiry(1); // 1 hour

    await db.update(users)
      .set({ resetPasswordToken: token, resetPasswordExpires: expires })
      .where(eq(users.id, user.id));

    const { subject, html } = resetPasswordEmail(token);
    await sendEmail({ to: email, subject, html });

    return NextResponse.json({ message: "Om kontot finns har ett återställningsmejl skickats" });
  } catch (error) {
    console.error("Forgot password error:", error);
    return NextResponse.json({ error: "Något gick fel" }, { status: 500 });
  }
}
