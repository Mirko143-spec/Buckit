import { NextResponse } from "next/server";
import { getAdminFromCookies } from "@/admin/auth";
import { getEventById, updateEvent, deleteEvent } from "@/admin/services/events";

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
    const event = await getEventById(id);
    if (!event) {
      return NextResponse.json({ error: "Event ej hittat" }, { status: 404 });
    }
    return NextResponse.json({ event });
  } catch {
    return NextResponse.json({ error: "Kunde inte hämta event" }, { status: 500 });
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
    const event = await updateEvent(id, data);
    if (!event) {
      return NextResponse.json({ error: "Event ej hittat" }, { status: 404 });
    }
    return NextResponse.json({ event });
  } catch {
    return NextResponse.json({ error: "Kunde inte uppdatera event" }, { status: 500 });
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
    await deleteEvent(id);
    return NextResponse.json({ message: "Event borttaget" });
  } catch {
    return NextResponse.json({ error: "Kunde inte ta bort event" }, { status: 500 });
  }
}
