import { create } from 'zustand';


interface User {
  id: string;
  name: string;
  email: string;
  nickname: string;
  avatarUrl: string | null;
}

interface AuthState {
  user: User | null;
  setUser: (user: User | null) => void;
  logout: () => Promise<void>; // Promise eftersom vi anropar API:et
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  setUser: (user) => set({ user }),
  
  
  logout: async () => {
    try {
      // Anropa backend för att ta bort auth_token (cookie)
      await fetch("/api/auth/logout", { method: "POST" });
    } catch (error) {
      console.error("Logout failed:", error);
    } finally {
      // Oavsett om API-anropet lyckas eller ej, logga ut lokalt
      set({ user: null });
      // Skicka användaren till login-sidan
      window.location.href = "/login";
    }
  },
}
));