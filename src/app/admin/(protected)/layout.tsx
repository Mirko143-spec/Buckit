import { redirect } from "next/navigation";
import { getAdminFromCookies } from "@/admin/auth";
import AdminLayout from "@/admin/components/AdminLayout";

export default async function ProtectedAdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const admin = await getAdminFromCookies();

  if (!admin) {
    redirect("/admin/login");
  }

  return <AdminLayout>{children}</AdminLayout>;
}
