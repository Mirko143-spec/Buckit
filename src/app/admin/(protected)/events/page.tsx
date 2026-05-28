import Link from "next/link";
import { Plus } from "lucide-react";
import { getEvents } from "@/admin/services/events";
import EventsTableClient from "./EventsTableClient";

export default async function AdminEventsPage() {
  const events = await getEvents();

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <p className="text-sm" style={{ color: "var(--muted)" }}>
          Totalt {events.length} events
        </p>
        <Link
          href="/admin/events/create"
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-semibold text-white transition-opacity hover:opacity-90"
          style={{ backgroundColor: "var(--blue)" }}
        >
          <Plus size={16} />
          Nytt event
        </Link>
      </div>

      <EventsTableClient events={events} />
    </div>
  );
}
