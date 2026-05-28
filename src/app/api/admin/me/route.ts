import { NextResponse } from "next/server";
import { getAdminFromCookies } from "@/admin/auth";

export async function GET() {
  const admin = await getAdminFromCookies();
  if (!admin) {
    return NextResponse.json({ admin: null }, { status: 200 });
  }
  return NextResponse.json({ admin: { email: admin.email } });
}
