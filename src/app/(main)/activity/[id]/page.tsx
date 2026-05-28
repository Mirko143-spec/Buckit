import { notFound } from "next/navigation";
import { db } from "@/db";
import { userBucketItems } from "@/db/schema";
import { eq, and } from "drizzle-orm";
import { getCategoryColors } from "@/lib/category-colors";
import { getUserProfile } from "@/lib/user";
import { User, Calendar, MapPin } from "lucide-react";
import NotificationBell from "@/components/features/notifications/NotificationBell";
import { mapToFeedItem } from "@/lib/mappers";
import Link from "next/link";
import BackButton from "@/components/features/BackButton";
import { chatrooms, chatroomMembers } from "@/db/schema";
import { MessageCircle } from "lucide-react";
import BookmarkButton from "@/components/features/BookmarkButton";
import AnslutButton from "@/components/features/AnslutButton";

export const dynamic = "force-dynamic";

interface Props {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ from?: string; tab?: string }>;
}

const genderLabel: Record<string, string> = {
  all: "Alla kön",
  male: "Man",
  female: "Kvinna",
  "non-binary": "Icke-binär",
};

export default async function ActivityDetailPage({ params, searchParams }: Props) {
  const { id } = await params;
  const { from, tab } = await searchParams;
  const backHref = from === "bucket"
    ? `/bucket${tab ? `?tab=${tab}` : ""}`
    : "/";
  const backLabel = from === "bucket" ? "Bucket" : "Väggen";
  const user = await getUserProfile();

  // Chattrum
  // Sök chatrum genom att hitta aktivitetens parent eller sig själv
  const activity = await db.query.userBucketItems.findFirst({
    where: eq(userBucketItems.id, id),
  });
  // Om aktiviteten har en parent, använd parent's ID, annars eget ID
  const searchId = activity?.parentItemId || id;
  const chatroom = await db.query.chatrooms.findFirst({
    where: eq(chatrooms.bucketId, searchId),
  });

  // Kolla om användaren är med i aktiviteten (via parentItemId) eller chatrummet
  let isMember = false;
  let isJoinedActivity = false;
  if (user?.userId) {
    const joinedRow = await db.query.userBucketItems.findFirst({
      where: and(
        eq(userBucketItems.parentItemId, id),
        eq(userBucketItems.userId, user.userId),
      ),
    });
    isJoinedActivity = !!joinedRow;

    if (chatroom && chatroom.isActive) {
      const member = await db.query.chatroomMembers.findFirst({
        where: and(
          eq(chatroomMembers.roomId, chatroom.id),
          eq(chatroomMembers.userId, user.userId),
        ),
      });
      isMember = !!member;
    }
  }

  const hasChat = chatroom && chatroom.isActive === true && isMember;

  const row = await db.query.userBucketItems.findFirst({
    where: eq(userBucketItems.id, id),
    with: {
      user: { with: { profile: true } },
      itemId: true,
      children: {
        with: {
          user: { with: { profile: true } },
        },
      },
      parent: {
        with: {
          user: { with: { profile: true } },
          children: {
            with: {
              user: { with: { profile: true } },
            },
          },
        },
      },
    },
  });

  if (!row) notFound();

  const item = mapToFeedItem(row);
  const colors = getCategoryColors(item.category);
  const isOwner = user?.userId === item.userId;

  const ageLabel = item.maxAge
    ? `${item.minAge}–${item.maxAge} år`
    : `${item.minAge}+ år`;

  const minPeopleLabel = `Min ${item.minPeople} pers`;
  const maxPeopleLabel = item.maxPeople ? `Max ${item.maxPeople} pers` : null;

  const host = {
    name: item.userName,
    avatarUrl: item.avatarUrl,
    userId: item.userId,
  };
  const joiners = item.participants ?? [];
  const totalJoined = joiners.length + 1;
  const totalSpots = item.maxPeople ?? (
    <span className="relative -top-px">∞</span>
  );
  return (
    <main className="min-h-screen bg-cream pb-40 md:pb-8 md:py-8">
      <div className="max-w-6xl mx-auto md:px-4">
        <header className="hidden md:flex items-center justify-between pb-4 relative">
          <BackButton label={backLabel} href={backHref} className="md:-ml-4" />
          <NotificationBell />
        </header>
        <div className="md:hidden flex items-center justify-between px-4 pt-5 pb-3">
          <BackButton href={backHref} />
          <BookmarkButton itemId={item.id} showBackground isOwner={isOwner} />
        </div>
        <div className="md:bg-white md:rounded-2xl md:shadow-sm overflow-hidden">
          <div
            className="h-48 flex items-center justify-center"
            style={{ backgroundColor: "var(--blue-pale)" }}
          >
            <span className="text-7xl">{item.icon}</span>
          </div>

          <div className="px-5 md:px-8 pt-5 md:pt-6">
            <div className="flex items-start justify-between gap-3 mb-4">
              <h1 className="text-2xl font-bold text-navy leading-tight">
                {item.title}
              </h1>
              <div className="hidden md:block" />
              <span
                className="text-sm font-semibold px-3 py-1 rounded-full flex-shrink-0 mt-0.5"
                style={{
                  backgroundColor: "var(--blue-pale)",
                  color: "var(--navy)",
                }}
              >
                {totalJoined}/{totalSpots}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-4 mb-5">
              <div className="flex items-center gap-1.5">
                <User size={14} className="text-muted" strokeWidth={1.5} />
                <span className="text-sm text-muted">{item.userName}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Calendar size={14} className="text-muted" strokeWidth={1.5} />
                <span className="text-sm text-muted">
                  {item.when.toLocaleDateString("sv-SE")}
                </span>
              </div>
              <div className="flex items-center gap-1.5">
                <MapPin size={14} className="text-muted" strokeWidth={1.5} />
                <span className="text-sm text-muted">{item.location}</span>
              </div>
            </div>

            <div className="border-t border-gray-200 mb-5" />

            {item.description && (
              <div className="mb-5">
                <p className="text-sm font-bold text-navy mb-2">Beskrivning</p>
                <p className="text-sm text-navy leading-relaxed">
                  &ldquo;{item.description}&rdquo;
                </p>
              </div>
            )}

            <div className="flex flex-wrap gap-2 mb-6">
              <span className="text-xs text-navy bg-gray-100 rounded-full px-3 py-1.5 font-medium">
                {ageLabel}
              </span>
              <span className="text-xs text-navy bg-gray-100 rounded-full px-3 py-1.5 font-medium">
                {genderLabel[item.gender] ?? item.gender}
              </span>
              <span className="text-xs text-navy bg-gray-100 rounded-full px-3 py-1.5 font-medium">
                {minPeopleLabel}
              </span>
              {maxPeopleLabel && (
                <span className="text-xs text-navy bg-gray-100 rounded-full px-3 py-1.5 font-medium">
                  {maxPeopleLabel}
                </span>
              )}
            </div>

            <div className="mb-6">
              <p className="text-sm font-bold text-navy mb-4">Deltagare</p>
              <div className="flex gap-5">
                <Link href={`/profile/${host.userId}`}>
                  <div className="flex flex-col items-center gap-1.5">
                    {host.avatarUrl ? (
                      <img
                        src={host.avatarUrl}
                        alt={host.name}
                        className="w-12 h-12 rounded-full object-cover"
                      />
                    ) : (
                      <div
                        className="w-12 h-12 rounded-full flex items-center justify-center text-white text-sm font-bold"
                        style={{ backgroundColor: colors.accent }}
                      >
                        {host.name.slice(0, 2).toUpperCase()}
                      </div>
                    )}
                    <span className="text-xs font-semibold text-navy">
                      {host.name}
                    </span>
                    <span className="text-xs text-muted">Host</span>
                  </div>
                </Link>

                {joiners.map((p) => (
                  <Link key={p.id} href={`/profile/${p.userId}`}>
                    <div
                      key={p.id}
                      className="flex flex-col items-center gap-1.5"
                    >
                      {p.avatarUrl ? (
                        <img
                          src={p.avatarUrl}
                          alt={p.name}
                          className="w-12 h-12 rounded-full object-cover"
                        />
                      ) : (
                        <div
                          className="w-12 h-12 rounded-full flex items-center justify-center text-white text-sm font-bold"
                          style={{ backgroundColor: "var(--sage)" }}
                        >
                          {p.name.slice(0, 2).toUpperCase()}
                        </div>
                      )}
                      <span className="text-xs font-semibold text-navy">
                        {p.name}
                      </span>
                      <span className="text-xs text-muted">Joinar</span>
                    </div>
                  </Link>
                ))}
              </div>
            </div>

            {hasChat && chatroom && (
              <Link
                href={`/chat/${chatroom.id}`}
                className="flex items-center justify-center gap-2 w-full py-4 mb-3 rounded-2xl text-white text-base font-semibold cursor-pointer bg-blue"
              >
                <MessageCircle size={20} />
                Gå till chattrum
              </Link>
            )}

            <div className="hidden md:block pb-8">
              {isOwner ? (
                <span className="w-full block text-center py-4 rounded-2xl text-base font-medium bg-blue-pale text-navy">
                  Din aktivitet
                </span>
              ) : (
                <AnslutButton
                  activityId={item.id}
                  accentColor={colors.accent}
                  userAge={user?.age ? Number(user.age) : null}
                  isJoined={isJoinedActivity}
                />
              )}
            </div>
          </div>

          <div className="md:hidden">
            {isOwner ? (
              <div className="fixed bottom-16 left-0 right-0 p-4 bg-cream">
                <span className="w-full block text-center py-4 rounded-2xl text-base font-medium bg-blue-pale text-navy">
                  Din aktivitet
                </span>
              </div>
            ) : (
              <AnslutButton
                activityId={item.id}
                accentColor={colors.accent}
                userAge={user?.age ? Number(user.age) : null}
                isJoined={isMember}
              />
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
