"use client";

import { useEffect, useState, useRef } from "react";
import { io, Socket } from "socket.io-client";
import { Send, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { getSocketClientUrl } from "@/lib/socket-client-url";

interface ChatMessage {
  id: string;
  roomId: string;
  senderId: string;
  message: string;
  createdAt: string;
  nickname?: string | null;
  avatarUrl?: string | null;
  messageType?: string;
}

interface ChatRoomProps {
  roomId: string;
  className?: string;
}

export default function ChatRoom({ roomId, className }: ChatRoomProps) {
  const [socket, setSocket] = useState<Socket | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [newMessage, setNewMessage] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isSending, setIsSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [userId, setUserId] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Hämta userId först
    fetch("/api/auth/me")
      .then((res) => res.json())
      .then((data) => {
        const userId = data.user?.id;
        const userName = data.user?.name || "Användare";
        setUserId(userId);
        const newSocket = io(getSocketClientUrl(), {
          transports: ["websocket"],
        });

        newSocket.on("connect", () => {
          newSocket.emit("join_room", {
            roomId,
            userId: userId,
            userName,
          });
        });

        newSocket.on("receive_message", (msg: ChatMessage) => {
          setMessages((prev) => {
            // Kontrollera om meddelandet redan finns (undvik dubblett)
            const exists = prev.some((m) => m.id === msg.id);
            if (exists) return prev;
            return [msg, ...prev];
          });
        });

        newSocket.on("error", (err: { message: string }) => {
          setError(err.message);
        });

        setSocket(newSocket);

        return () => {
          newSocket.disconnect();
        };
      });
  }, [roomId]);

  useEffect(() => {
    async function fetchMessages() {
      try {
        setIsLoading(true);
        const res = await fetch(`/api/chatrooms/${roomId}/messages`, {
          credentials: "same-origin",
        });
        if (!res.ok) throw new Error("Kunde inte ladda meddelanden");
        const data = await res.json();
        setMessages(data);
      } catch {
        setError("Kunde inte ladda meddelanden");
      } finally {
        setIsLoading(false);
      }
    }

    fetchMessages();
  }, [roomId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSendMessage = async () => {
    if (!newMessage.trim() || !socket || isSending) return;

    setIsSending(true);
    try {
      socket.emit("send_message", {
        roomId,
        senderId: userId,
        message: newMessage.trim(),
      });
      setNewMessage("");
    } catch {
      setError("Kunde inte skicka meddelande");
    } finally {
      setIsSending(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  return (
    <div
      className={cn(
        "flex flex-col bg-white md:rounded-2xl md:shadow-sm overflow-hidden",
        className,
      )}
    >
      <div className="flex-1 overflow-y-auto px-5 py-4 space-y-3 bg-cream">
        {isLoading ? (
          <div className="flex items-center justify-center h-full">
            <Loader2 className="size-6 animate-spin text-muted" />
          </div>
        ) : error ? (
          <div className="flex items-center justify-center h-full text-sm text-red-500">
            {error}
          </div>
        ) : messages.length === 0 ? (
          <div className="flex items-center justify-center h-full text-sm text-muted">
            Inga meddelanden ännu
          </div>
        ) : (
          [...messages].reverse().map((msg) => (
            <div key={msg.id}>
              {msg.messageType === "system" ? (
                <div className="flex justify-center my-2">
                  <span className="text-xs text-muted italic bg-white px-3 py-1 rounded-full border border-gray-100">
                    {msg.message}
                  </span>
                </div>
              ) : (
                <div
                  className={cn(
                    "flex flex-col max-w-xs",
                    msg.senderId === userId
                      ? "ml-auto items-end"
                      : "mr-auto items-start",
                  )}
                >
                  {msg.nickname && msg.senderId !== userId && (
                    <span className="text-xs text-muted mb-1 px-1">
                      {msg.nickname}
                    </span>
                  )}
                  <div
                    className={cn(
                      "px-4 py-2.5 rounded-2xl text-sm break-words",
                      msg.senderId === userId
                        ? "bg-blue text-white rounded-br-md"
                        : "bg-white text-navy border border-gray-100 rounded-bl-md",
                    )}
                  >
                    {msg.message}
                  </div>
                </div>
              )}
            </div>
          ))
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="flex items-center gap-2 p-3 border-t border-gray-100 bg-white">
        <input
          type="text"
          value={newMessage}
          onChange={(e) => setNewMessage(e.target.value)}
          onKeyDown={handleKeyPress}
          placeholder="Skriv ett meddelande..."
          className="flex-1 px-4 py-3 text-base bg-cream rounded-xl border border-gray-200 outline-none text-navy placeholder:text-muted"
          disabled={isSending}
        />
        <Button
          onClick={handleSendMessage}
          disabled={!newMessage.trim() || isSending}
          size="icon"
          className="w-12 h-12 rounded-xl bg-blue text-white flex-shrink-0"
        >
          {isSending ? (
            <Loader2 className="size-4 animate-spin" />
          ) : (
            <Send className="size-4" />
          )}
        </Button>
      </div>
    </div>
  );
}
