export interface FeedItem {
  id: string;
  userName: string;
  userId: string,
  avatarUrl?: string;
  title: string;
  icon: string;
  category: string;
  minPeople: number;
   maxPeople: number | null;
  minAge: number;
  maxAge: number | null;
  gender: "all" | "male" | "female" | "non-binary";
  location: string;
  when: Date;
  description: string | null;
  createdAt: Date;
  status: "active" | "matched" | "expired";
  participants?: {
    id: string;
    userId: string,
    name: string;
    avatarUrl?: string;
  }[];  
  isBookmarked?: boolean;
  isGuest: boolean;
}
