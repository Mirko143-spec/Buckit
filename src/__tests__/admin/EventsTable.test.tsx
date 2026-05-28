import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn(), refresh: vi.fn() }),
}));

describe("EventsTable", () => {
  beforeEach(() => { vi.clearAllMocks(); });

  it("should render empty state", async () => {
    const EventsTable = (await import("@/admin/components/EventsTable")).default;
    render(<EventsTable events={[]} onDelete={vi.fn()} />);
    expect(screen.getAllByText(/inga/i).length).toBeGreaterThan(0);
  });

  it("should render events", async () => {
    const EventsTable = (await import("@/admin/components/EventsTable")).default;
    const events = [
      { id: "1", title: "Padel", slug: "padel", category: "Sport", icon: "🎾", createdAt: new Date() },
    ];
    render(<EventsTable events={events as never} onDelete={vi.fn()} />);
    expect(screen.getAllByText("Padel").length).toBeGreaterThan(0);
  });
});
