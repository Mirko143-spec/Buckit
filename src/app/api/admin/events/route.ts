import { NextResponse } from "next/server";
import { getAdminFromCookies } from "@/admin/auth";
import { getEvents, createEvent } from "@/admin/services/events";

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
    const events = await getEvents();
    return NextResponse.json({ events });
  } catch {
    return NextResponse.json({ error: "Kunde inte hämta events" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const unauthorized = await checkAdmin();
  if (unauthorized) return unauthorized;

  try {
    const { title, slug, category, subcategory, icon, level, parentId } =
      await request.json();

    if (!title || !slug) {
      return NextResponse.json({ error: "Titel och slug krävs" }, { status: 400 });
    }

    const event = await createEvent({
      title,
      slug,
      category: category ?? null,
      subcategory: subcategory ?? null,
      icon: icon ?? null,
      level: level ?? 0,
      parentId: parentId ?? null,
    });
    return NextResponse.json({ event }, { status: 201 });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Något gick fel";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
