import { NextResponse } from "next/server";
import { getAdminFromCookies } from "@/admin/auth";
import { getEmailSettings, updateEmailSettings } from "@/admin/config/email-settings";

export async function GET() {
  const admin = await getAdminFromCookies();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const settings = await getEmailSettings();
    return NextResponse.json(settings);
  } catch {
    return NextResponse.json({ error: "Kunde inte hämta inställningar" }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  const admin = await getAdminFromCookies();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    await updateEmailSettings(body);
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: "Kunde inte spara inställningar" }, { status: 500 });
  }
}
