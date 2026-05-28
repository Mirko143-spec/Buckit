
import { db } from "@/db";
import { userProfiles } from "@/db/schema";
import { eq } from "drizzle-orm";
import { getUserFromCookies } from "@/lib/auth";   

//hjälpfunktion för att hämta inloggad användares data 
export async function getUserProfile() {
    const user = await getUserFromCookies();

  let userProfile = undefined; 

  if (user) {
    userProfile = await db.query.userProfiles.findFirst({
      where: eq(userProfiles.userId, user.userId),
    });
  } 
  return userProfile;
}