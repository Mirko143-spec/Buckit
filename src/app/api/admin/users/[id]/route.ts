import { NextResponse } from "next/server";
import { getAdminFromCookies } from "@/admin/auth";
import { getUserById, updateUser, deleteUser } from "@/admin/services/users";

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
    const user = await getUserById(id);
    if (!user) {
      return NextResponse.json({ error: "Användare ej hittad" }, { status: 404 });
    }
    return NextResponse.json({ user });
  } catch {
    return NextResponse.json({ error: "Kunde inte hämta användare" }, { status: 500 });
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
    const user = await updateUser(id, data);
    if (!user) {
      return NextResponse.json({ error: "Användare ej hittad" }, { status: 404 });
    }
    return NextResponse.json({ user });
  } catch {
    return NextResponse.json({ error: "Kunde inte uppdatera användare" }, { status: 500 });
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
    await deleteUser(id);
    return NextResponse.json({ message: "Användare borttagen" });
  } catch {
    return NextResponse.json({ error: "Kunde inte ta bort användare" }, { status: 500 });
  }
}
