import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

const mockPush = vi.fn();
vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: mockPush, refresh: vi.fn() }),
}));

vi.mock("next/link", () => ({
  default: ({ children, href }: { children: React.ReactNode; href: string }) =>
    <a href={href}>{children}</a>,
}));

describe("UserForm", () => {
  beforeEach(() => { vi.clearAllMocks(); });

  it("should render create form", async () => {
    const UserForm = (await import("@/admin/components/UserForm")).default;
    render(<UserForm />);
    expect(screen.getByText("Skapa ny användare")).toBeInTheDocument();
    expect(screen.getByPlaceholderText("Användarens namn")).toBeInTheDocument();
    expect(screen.getByPlaceholderText("anvandare@exempel.se")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /skapa användare/i })).toBeInTheDocument();
  });

  it("should render edit form with user data", async () => {
    const UserForm = (await import("@/admin/components/UserForm")).default;
    const user = {
      id: "abc-123",
      name: "Anna",
      email: "anna@test.se",
      createdAt: new Date(),
      profile: { age: 25, gender: "Female", location: "Stockholm" },
    };
    render(<UserForm user={user as never} />);
    expect(screen.getByText("Redigera användare")).toBeInTheDocument();
    expect((screen.getByPlaceholderText("Användarens namn") as HTMLInputElement).value).toBe("Anna");
    expect((screen.getByPlaceholderText("anvandare@exempel.se") as HTMLInputElement).value).toBe("anna@test.se");
  });

  it("should show error on submit with empty fields", async () => {
    const UserForm = (await import("@/admin/components/UserForm")).default;
    render(<UserForm />);

    await userEvent.click(screen.getByRole("button", { name: /skapa användare/i }));

    expect(screen.getByText(/Namn, e-post och lösenord krävs/i)).toBeInTheDocument();
  });
});
