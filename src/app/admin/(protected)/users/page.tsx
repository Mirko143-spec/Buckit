import Link from "next/link";
import { Plus } from "lucide-react";
import { getUsers } from "@/admin/services/users";
import UsersTableClient from "./UsersTableClient";
import EmailSettingsToggle from "./EmailSettingsToggle";

export default async function AdminUsersPage() {
  const users = await getUsers();

  return (
    <div>
      <EmailSettingsToggle />

      <div className="flex items-center justify-between mb-6">
        <p className="text-sm" style={{ color: "var(--muted)" }}>
          Totalt {users.length} användare
        </p>
        <Link
          href="/admin/users/create"
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-semibold text-white transition-opacity hover:opacity-90"
          style={{ backgroundColor: "var(--blue)" }}
        >
          <Plus size={16} />
          Ny användare
        </Link>
      </div>

      <UsersTableClient users={users} />
    </div>
  );
}
