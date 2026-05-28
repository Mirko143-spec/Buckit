import { db } from "@/db";
import { users, globalBucketItems, userBucketItems } from "@/db/schema";
import { count, eq, desc } from "drizzle-orm";
import { Users, Calendar, Activity, TrendingUp, User as UserIcon, Package } from "lucide-react";
import Link from "next/link";

export default async function AdminDashboardPage() {
  const [userCount] = await db.select({ value: count() }).from(users);
  const [eventCount] = await db.select({ value: count() }).from(globalBucketItems);
  const [activeCount] = await db
    .select({ value: count() })
    .from(userBucketItems)
    .where(eq(userBucketItems.status, "active"));

  const recentUsers = await db
    .select({ id: users.id, name: users.name, email: users.email, createdAt: users.createdAt })
    .from(users)
    .orderBy(desc(users.createdAt))
    .limit(5);

  const recentItems = await db
    .select({
      id: userBucketItems.id,
      userName: users.name,
      itemTitle: globalBucketItems.title,
      status: userBucketItems.status,
      createdAt: userBucketItems.createdAt,
    })
    .from(userBucketItems)
    .leftJoin(users, eq(userBucketItems.userId, users.id))
    .leftJoin(globalBucketItems, eq(userBucketItems.itemId, globalBucketItems.id))
    .orderBy(desc(userBucketItems.createdAt))
    .limit(5);

  const stats = [
    {
      label: "Användare",
      value: userCount.value,
      icon: Users,
      color: "var(--blue)",
      bgColor: "var(--blue-pale)",
      href: "/admin/users",
    },
    {
      label: "Events",
      value: eventCount.value,
      icon: Calendar,
      color: "#8B6BA8",
      bgColor: "#F3EEF9",
      href: "/admin/events",
    },
    {
      label: "Aktiva bucket-items",
      value: activeCount.value,
      icon: Activity,
      color: "var(--sage)",
      bgColor: "var(--sage-light)",
      href: "/admin/bucket-items",
    },
    {
      label: "Admin-session",
      value: "Aktiv",
      icon: TrendingUp,
      color: "var(--navy)",
      bgColor: "var(--sand-light)",
      href: "#",
    },
  ];

  return (
    <div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <Link
              key={stat.label}
              href={stat.href}
              className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 transition-shadow hover:shadow-md"
            >
              <div
                className="w-10 h-10 rounded-xl flex items-center justify-center mb-3"
                style={{ backgroundColor: stat.bgColor }}
              >
                <Icon size={20} style={{ color: stat.color }} />
              </div>
              <p className="text-2xl font-bold" style={{ color: "var(--navy)" }}>
                {stat.value}
              </p>
              <p className="text-sm mt-0.5" style={{ color: "var(--muted)" }}>
                {stat.label}
              </p>
            </Link>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Senaste användare */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
          <h2
            className="text-lg font-bold mb-4"
            style={{
              color: "var(--navy)",
              fontFamily: "var(--font-playfair)",
            }}
          >
            Senaste användare
          </h2>
          {recentUsers.length === 0 ? (
            <p className="text-sm" style={{ color: "var(--muted)" }}>
              Inga användare ännu.
            </p>
          ) : (
            <div className="space-y-3">
              {recentUsers.map((user) => (
                <div key={user.id} className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg flex items-center justify-center text-white text-xs font-bold shrink-0"
                    style={{ backgroundColor: "var(--blue)" }}
                  >
                    <UserIcon size={14} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate" style={{ color: "var(--navy)" }}>
                      {user.name}
                    </p>
                    <p className="text-xs truncate" style={{ color: "var(--muted)" }}>
                      {user.email}
                    </p>
                  </div>
                  <span className="text-xs shrink-0" style={{ color: "var(--muted)" }}>
                    {user.createdAt
                      ? new Date(user.createdAt).toLocaleDateString("sv-SE")
                      : "—"}
                  </span>
                </div>
              ))}
            </div>
          )}
          <Link
            href="/admin/users"
            className="inline-block mt-4 text-sm font-medium transition-colors hover:opacity-70"
            style={{ color: "var(--blue)" }}
          >
            Visa alla användare →
          </Link>
        </div>

        {/* Senaste bucket-objekt */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
          <h2
            className="text-lg font-bold mb-4"
            style={{
              color: "var(--navy)",
              fontFamily: "var(--font-playfair)",
            }}
          >
            Senaste bucket-objekt
          </h2>
          {recentItems.length === 0 ? (
            <p className="text-sm" style={{ color: "var(--muted)" }}>
              Inga bucket-objekt ännu.
            </p>
          ) : (
            <div className="space-y-3">
              {recentItems.map((item) => (
                <div key={item.id} className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg flex items-center justify-center text-white text-xs font-bold shrink-0"
                    style={{ backgroundColor: "var(--sage)" }}
                  >
                    <Package size={14} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate" style={{ color: "var(--navy)" }}>
                      {item.itemTitle ?? "—"}
                    </p>
                    <p className="text-xs truncate" style={{ color: "var(--muted)" }}>
                      {item.userName ?? "okänd"}
                    </p>
                  </div>
                  <span
                    className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium shrink-0"
                    style={{
                      backgroundColor:
                        item.status === "active" ? "var(--sage-light)" :
                        item.status === "matched" ? "#FFF3E0" :
                        "#F0F0F0",
                      color:
                        item.status === "active" ? "var(--sage)" :
                        item.status === "matched" ? "#F69E33" :
                        "var(--muted)",
                    }}
                  >
                    {item.status === "active" ? "Aktiv" :
                     item.status === "matched" ? "Matchad" :
                     item.status ?? "—"}
                  </span>
                </div>
              ))}
            </div>
          )}
          <Link
            href="/admin/bucket-items"
            className="inline-block mt-4 text-sm font-medium transition-colors hover:opacity-70"
            style={{ color: "var(--blue)" }}
          >
            Visa alla bucket-objekt →
          </Link>
        </div>
      </div>
    </div>
  );
}
