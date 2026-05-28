import { cookies } from "next/headers";
import { verifyJWT } from "@/lib/auth";
import { redirect } from "next/navigation";
import ChatRoom from "@/components/features/ChatRoom";
import BackButton from "@/components/features/BackButton";

export default async function ChatPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const cookieStore = await cookies();
  const token = cookieStore.get("auth_token")?.value;

  if (!token) {
    redirect("/login");
  }

  const payload = await verifyJWT(token);
  if (!payload) {
    redirect("/login");
  }

  const { id } = await params;

  return (
    <main className="flex flex-col h-screen bg-cream">
      <header className="flex items-center justify-between px-4 py-3 bg-white border-b border-gray-100 relative">
        <BackButton />
        <h2 className="absolute left-1/2 -translate-x-1/2 text-base font-bold text-navy">
          Chattrum
        </h2>
        <div className="w-10" />
      </header>

      <ChatRoom roomId={id} className="flex-1" />
    </main>
  );
}
