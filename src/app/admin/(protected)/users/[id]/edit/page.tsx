import { getUserById } from "@/admin/services/users";
import { notFound } from "next/navigation";
import UserForm from "@/admin/components/UserForm";

export default async function AdminEditUserPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const user = await getUserById(id);

  if (!user) {
    notFound();
  }

  return <UserForm user={user} />;
}
