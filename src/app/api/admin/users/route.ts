import { NextResponse } from "next/server";
import { getAdminFromCookies } from "@/admin/auth";
import { getUsers, createUser } from "@/admin/services/users";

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
    const users = await getUsers();
    return NextResponse.json({ users });
  } catch {
    return NextResponse.json({ error: "Kunde inte hämta användare" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const unauthorized = await checkAdmin();
  if (unauthorized) return unauthorized;

  try {
    const { name, email, password, age, gender, location } = await request.json();

    if (!name || !email || !password) {
      return NextResponse.json({ error: "Namn, e-post och lösenord krävs" }, { status: 400 });
    }

    const user = await createUser({ name, email, password, age, gender, location });
    return NextResponse.json({ user }, { status: 201 });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Något gick fel";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
