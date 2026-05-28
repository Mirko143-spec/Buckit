"use client";

import { useEffect } from "react";
import { useAuthStore } from "@/store/useAuthStore";

interface User {
  id: string;
  name: string;
  email: string;
  nickname: string;
  avatarUrl: string | null;
}

export default function AuthProvider({ children }: { children: React.ReactNode }) {
  const setUser = useAuthStore((state) => state.setUser);

  useEffect(() => {
    // Kolla om man är inloggad när sidan laddas
    const checkAuth = async () => {
      try {
        const userRes = await fetch("/api/auth/me");
        const userData = await userRes.json();

        if (!userData?.user) {
          setUser(null);
          return;
        }

        const profileRes = await fetch("/api/userprofiles/me");
        const profileData = profileRes.ok ? await profileRes.json() : null;
        
        const user: User = {
          id: userData.user.id,
          name: userData.user.name,
          email: userData.user.email,
          nickname: profileData?.nickname ?? "",
          avatarUrl: profileData?.avatarUrl ?? null
        };

        setUser(user);
      } catch (error) {
        console.error("Kunde inte verifiera session", error);
      }
    };
    checkAuth();
  }, [setUser]);

  return <>{children}</>;
}