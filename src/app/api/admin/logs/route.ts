import { NextResponse } from "next/server";
import { getAdminFromCookies } from "@/admin/auth";
import { getActivityLogs } from "@/admin/services/activity-logs";

function parseDateUTC(str: string): Date {
  const [y, m, d] = str.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d));
}

export async function GET(request: Request) {
  const admin = await getAdminFromCookies();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const limit = parseInt(searchParams.get("limit") || "50");
  const offset = parseInt(searchParams.get("offset") || "0");
  const action = searchParams.get("action") || undefined;
  const userId = searchParams.get("userId") || undefined;
  const startDate = searchParams.get("startDate") ? parseDateUTC(searchParams.get("startDate")!) : undefined;
  const endDateRaw = searchParams.get("endDate");
  const endDate = endDateRaw
    ? (() => {
        const [y, m, d] = endDateRaw.split("-").map(Number);
        return new Date(Date.UTC(y, m - 1, d, 23, 59, 59, 999));
      })()
    : undefined;
  const search = searchParams.get("search") || undefined;

  try {
    const result = await getActivityLogs({ limit, offset, action, userId, startDate, endDate, search });
    return NextResponse.json(result);
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}