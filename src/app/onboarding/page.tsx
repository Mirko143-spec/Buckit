import { getUserFromCookies } from "@/lib/auth";
import { redirect } from "next/navigation";
import OnboardingClient from "./OnboardingClient";

export default async function OnboardingPage() {
  const currentUser = await getUserFromCookies();

  if (!currentUser) {
    redirect("/auth/login");
  }

  return <OnboardingClient userId={currentUser.userId} />;
}