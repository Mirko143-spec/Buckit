"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Popover } from "radix-ui";
import { BellIcon, XIcon, ChevronDownIcon, ChevronRightIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { getRenderer } from "./registry";
import { NOTIFICATIONS_REFRESH_EVENT } from "@/lib/notifications/refresh";
import { io } from "socket.io-client";
import { getSocketClientUrl } from "@/lib/socket-client-url";

interface NotificationItem {
  id: string;
  type: string;
  title: string;
  message: string;
  href: string | null;
  isRead: boolean;
  createdAt: string;
}

interface NotificationBellProps {
  className?: string;
}

//notifikationer med grouplabel stackas ifall användaren lägger till ett eller fler bokmärken inom två minuter
const GROUP_WINDOW_MS = 2 * 60 * 1000; // 2 minutes

type DisplayRow =
  | { kind: "single"; item: NotificationItem }
  | { kind: "group"; key: string; type: string; label: string; items: NotificationItem[] };


function buildRows(items: NotificationItem[]): DisplayRow[] {
  const rows: DisplayRow[] = [];
  let i = 0;

  while (i < items.length) {
    const item = items[i];
    const label = getRenderer(item.type).groupLabel;

    if (!label) {
      rows.push({ kind: "single", item });
      i++;
      continue;
    }

    const run = [item];
    let j = i + 1;
    while (j < items.length && items[j].type === item.type) {
      const prevTime = new Date(run[run.length - 1].createdAt).getTime();
      const nextTime = new Date(items[j].createdAt).getTime();
      if (prevTime - nextTime > GROUP_WINDOW_MS) break;
      run.push(items[j]);
      j++;
    }

    if (run.length > 1) {
      rows.push({ kind: "group", key: `${item.type}:${item.id}`, type: item.type, label, items: run });
    } else {
      rows.push({ kind: "single", item });
    }
    i = j;
  }

  return rows;
}


function stripGroupLabel(title: string, label: string): string {
  if (!title.toLowerCase().startsWith(label.toLowerCase())) return title;
  return title.slice(label.length).trim() || title;
}

export default function NotificationBell({ className }: NotificationBellProps) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState<NotificationItem[]>([]);
  const [collapsed, setCollapsed] = useState<Set<string>>(new Set());

  // Hämtar notiser vid mount och lyssnar på manuella refresh-events
  useEffect(() => {
    const fetchNotifications = async () => {
      const response = await fetch("/api/notifications");
      if (!response.ok) return;
      const data: NotificationItem[] = await response.json();
      setItems(data);
    };
    fetchNotifications();
    window.addEventListener(NOTIFICATIONS_REFRESH_EVENT, fetchNotifications);
    return () => {
      window.removeEventListener(NOTIFICATIONS_REFRESH_EVENT, fetchNotifications);
    };
  }, []);

  // Realtidsuppdatering — ansluter till socket och lyssnar på nya notiser
  useEffect(() => {
    let mounted = true;
    let socketCleanup: (() => void) | undefined;

    fetch("/api/auth/me")
      .then((res) => res.json())
      .then((data) => {
        if (!mounted) return;

        const userId = data.user?.id;
        if (!userId) return;

        const socket = io(getSocketClientUrl(), { transports: ["websocket"] });

        socket.on("connect", () => {
          socket.emit("join_notifications", { userId });
        });

        // Triggar refresh-eventet som effekten ovan lyssnar på
        socket.on("notification:new", () => {
          window.dispatchEvent(new Event(NOTIFICATIONS_REFRESH_EVENT));
        });

        socketCleanup = () => socket.disconnect();
      });

    return () => {
      mounted = false;
      socketCleanup?.();
    };
  }, []);

  const unread = items.reduce((acc, n) => (n.isRead ? acc : acc + 1), 0);
  const rows = useMemo(() => buildRows(items), [items]);

  function toggleGroup(key: string) {
    setCollapsed((current) => {
      const next = new Set(current);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  }

  async function handleDelete(id: string) {
    const previous = items;
    setItems((current) => current.filter((n) => n.id !== id));

    const response = await fetch(`/api/notifications/${id}`, { method: "DELETE" });
    if (!response.ok) {
      setItems(previous);
    }
  }

  async function handleClick(item: NotificationItem) {
    setOpen(false);

    if (item.href) {
      router.push(item.href);
    }

    if (item.isRead) return;

    setItems((current) =>
      current.map((n) => (n.id === item.id ? { ...n, isRead: true } : n)),
    );

    const response = await fetch(`/api/notifications/${item.id}`, { method: "PATCH" });
    if (!response.ok) {
      setItems((current) =>
        current.map((n) => (n.id === item.id ? { ...n, isRead: false } : n)),
      );
    }
  }

  function renderItem(n: NotificationItem, nested = false) {
    const renderer = getRenderer(n.type);
    return (
      <li
        key={n.id}
        onClick={() => handleClick(n)}
        className={cn(
          "flex items-start gap-2 px-3 hover:bg-gray-50 cursor-pointer",
          nested ? "py-1.5" : "py-2",
          !n.isRead && "bg-blue-50/50",
        )}
      >
        {!nested && (
          <span className="mt-0.5 text-gray-600 shrink-0">{renderer.icon}</span>
        )}
        <div className="flex-1 min-w-0">
          <div className={cn("text-sm truncate", !nested && "font-medium")}>
            {n.title}
          </div>
          {!nested && n.message && (
            <div className="text-xs text-gray-600 line-clamp-2">{n.message}</div>
          )}
          <div className="text-[10px] text-gray-400 mt-0.5">
            {new Date(n.createdAt).toLocaleString()}
          </div>
        </div>
        <button
          type="button"
          aria-label="Delete notification"
          onClick={(e) => {
            e.stopPropagation();
            handleDelete(n.id);
          }}
          className="p-1 text-gray-400 hover:text-red-600 cursor-pointer"
        >
          <XIcon className="size-3" />
        </button>
      </li>
    );
  }

  return (
    <Popover.Root open={open} onOpenChange={setOpen}>
      <Popover.Trigger asChild>
        <button
          type="button"
          aria-label="Notifications"
          className={cn(
            "relative p-2 rounded hover:bg-gray-100 cursor-pointer",
            className,
          )}
        >
          <BellIcon className="size-5" />
          {unread > 0 && (
            <span className="absolute top-1 right-1 min-w-4 h-4 px-1 rounded-full bg-red-500 text-white text-[10px] leading-4 text-center">
              {unread > 99 ? "99+" : unread}
            </span>
          )}
        </button>
      </Popover.Trigger>

      <Popover.Portal>
        <Popover.Content
          align="end"
          sideOffset={6}
          className="w-80 max-h-96 overflow-auto bg-white border rounded shadow-lg z-20"
        >
          <div className="flex items-center justify-between px-3 py-2 border-b">
            <span className="text-sm font-medium">Notifications</span>
          </div>

          {items.length === 0 ? (
            <div className="px-3 py-6 text-sm text-gray-500 text-center">
              No notifications
            </div>
          ) : (
            <ul className="divide-y">
              {rows.map((row) => {
                if (row.kind === "single") {
                  return renderItem(row.item);
                }

                const isCollapsed = collapsed.has(row.key);
                const renderer = getRenderer(row.type);
                const unreadInGroup = row.items.reduce(
                  (acc, n) => (n.isRead ? acc : acc + 1),
                  0,
                );

                return (
                  <li key={row.key}>
                    <button
                      type="button"
                      onClick={() => toggleGroup(row.key)}
                      className="w-full flex items-center gap-2 px-3 py-2 text-left hover:bg-gray-50 cursor-pointer"
                    >
                      <span className="text-gray-600 shrink-0">{renderer.icon}</span>
                      <span className="flex-1 text-sm font-medium">
                        {row.label}
                        <span className="font-normal text-gray-400">
                          {" "}· {row.items.length}
                        </span>
                      </span>
                      {unreadInGroup > 0 && (
                        <span className="size-2 rounded-full bg-blue-500 shrink-0" />
                      )}
                      {isCollapsed ? (
                        <ChevronRightIcon className="size-4 text-gray-400 shrink-0" />
                      ) : (
                        <ChevronDownIcon className="size-4 text-gray-400 shrink-0" />
                      )}
                    </button>

                    {!isCollapsed && (
                      <ul className="ml-5 border-l-2 border-gray-100">
                        {row.items.map((n) =>
                          renderItem(
                            { ...n, title: stripGroupLabel(n.title, row.label) },
                            true,
                          ),
                        )}
                      </ul>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}
