import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { getAdminFromCookies } from "@/admin/auth";
import { createActivityLog } from "@/admin/services/activity-logs";

export async function POST() {
  const admin = await getAdminFromCookies();
  const cookieStore = await cookies();
  
  cookieStore.delete("admin_token");
  cookieStore.set("admin_token", "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 0,
    path: "/",
  });

  await createActivityLog({
    action: "ADMIN_LOGOUT",
    details: admin ? { email: admin.email } : {},
  });

  return NextResponse.json({ message: "Admin utloggad" });
}
