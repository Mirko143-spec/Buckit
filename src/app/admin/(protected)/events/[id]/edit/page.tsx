import { getEventById } from "@/admin/services/events";
import { notFound } from "next/navigation";
import EventForm from "@/admin/components/EventForm";

export default async function AdminEditEventPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const event = await getEventById(id);

  if (!event) {
    notFound();
  }

  return <EventForm event={event} />;
}
