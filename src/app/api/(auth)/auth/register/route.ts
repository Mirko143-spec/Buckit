import { db } from "@/db"; 
import { userProfiles, users } from "@/db/schema";
import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { generateToken } from "@/lib/tokens";
import { sendEmail, confirmEmailEmail } from "@/lib/email";
import { getEmailSettings } from "@/admin/config/email-settings";

export async function POST(request: Request) {
  try {
    const { name, email, password, age, gender, location, emailConsent } = await request.json();

    if (!name || !email || !password || !age || !gender || !location) {
      return NextResponse.json({ error: "Alla fält måste fyllas i" }, { status: 400 });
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

    if (typeof email !== "string" || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json({ error: "Ogiltig e-postadress" }, { status: 400 });
    }

    if (age < 18) {
      return NextResponse.json({ error: "Du måste vara minst 18 år" }, { status: 400 });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const { requireEmailConfirmation } = await getEmailSettings();
    const confirmToken = generateToken();

    const newUser = await db.insert(users).values({
      name,
      email,
      password: hashedPassword,
      emailConsent: emailConsent ?? false,
      emailConfirmToken: requireEmailConfirmation ? confirmToken : null,
      emailConfirmed: !requireEmailConfirmation,
    }).returning({
      id: users.id,
      name: users.name,
      email: users.email
    });

    // Userprofile
    const  newUserProfile = await db.insert(userProfiles).values({
      userId: newUser[0].id,
      nickname: name,
      age,
      gender,
      location
    }).returning({
      id: userProfiles.userId,
      nickname: userProfiles.nickname,
      age: userProfiles.age,
      gender: userProfiles.gender,
      location: userProfiles.location
    });

    // Send confirmation email if email confirmation is required
    if (requireEmailConfirmation) {
      try {
        const { subject, html } = confirmEmailEmail(confirmToken);
        await sendEmail({ to: email, subject, html });
      } catch (emailError) {
        console.error("Failed to send confirmation email:", emailError);
      }
    }

    return NextResponse.json({
      message: "User created",
      user: newUser[0],
      profile: newUserProfile[0],
      requiresEmailConfirmation: requireEmailConfirmation,
    }, { status: 201 });

    } catch (error: unknown) {
        if (
          typeof error === "object" &&
          error !== null &&
          "code" in error &&
          (error as { code?: string }).code === "23505"
        ) {
          return NextResponse.json(
            { error: "E-postadressen finns redan" },
            { status: 400 }
          );
        }

        console.error("Register Error:", error);

        return NextResponse.json(
          { error: "Något gick fel, försök igen" },
          { status: 500 }
        );
    }
}