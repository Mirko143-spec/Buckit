import ProfileSetup from "@/components/features/ProfileSetup";
import {getUserFromCookies} from "@/lib/auth";
import { redirect } from "next/navigation";

export default async function UserProfilePage() {

  // Hämtar userId från cookies
  const currentUser = await getUserFromCookies();

  if (!currentUser) {
    redirect("/login");
  }

  //Rendera UserProfile komponenten
  return <ProfileSetup />;
}