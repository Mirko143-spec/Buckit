import { NextResponse } from "next/server";
import { getAdminFromCookies } from "@/admin/auth";
import { getBucketItems } from "@/admin/services/bucket-items";

async function checkAdmin() {
  const admin = await getAdminFromCookies();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  return null;
}

export async function GET() {
  const unauthorized = await checkAdmin();
  if (unauthorized) return unauthorized;

  try {
    const items = await getBucketItems();
    return NextResponse.json({ items });
  } catch {
    return NextResponse.json({ error: "Kunde inte hämta bucket-objekt" }, { status: 500 });
  }
}
