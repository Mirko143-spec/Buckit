import { NextResponse } from "next/server";
import { getAdminFromCookies } from "@/admin/auth";
import { getBucketItemById, updateBucketItem, deleteBucketItem } from "@/admin/services/bucket-items";

async function checkAdmin() {
  const admin = await getAdminFromCookies();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  return null;
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const unauthorized = await checkAdmin();
  if (unauthorized) return unauthorized;

  try {
    const { id } = await params;
    const item = await getBucketItemById(id);
    if (!item) {
      return NextResponse.json({ error: "Bucket-objekt ej hittat" }, { status: 404 });
    }
    return NextResponse.json({ item });
  } catch {
    return NextResponse.json({ error: "Kunde inte hämta bucket-objekt" }, { status: 500 });
  }
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const unauthorized = await checkAdmin();
  if (unauthorized) return unauthorized;

  try {
    const { id } = await params;
    const data = await request.json();
    const item = await updateBucketItem(id, data);
    if (!item) {
      return NextResponse.json({ error: "Bucket-objekt ej hittat" }, { status: 404 });
    }
    return NextResponse.json({ item });
  } catch {
    return NextResponse.json({ error: "Kunde inte uppdatera bucket-objekt" }, { status: 500 });
  }
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const unauthorized = await checkAdmin();
  if (unauthorized) return unauthorized;

  try {
    const { id } = await params;
    await deleteBucketItem(id);
    return NextResponse.json({ message: "Bucket-objekt borttaget" });
  } catch {
    return NextResponse.json({ error: "Kunde inte ta bort bucket-objekt" }, { status: 500 });
  }
}
