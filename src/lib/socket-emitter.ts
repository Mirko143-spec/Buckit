function socketEmitUrl(): string {
  const base = process.env.SOCKET_EMIT_URL || "http://localhost:3001/emit";
  return base.endsWith("/emit") ? base : `${base.replace(/\/$/, "")}/emit`;
}

export function emitToRoom(roomId: string, event: string, data: unknown) {
  fetch(socketEmitUrl(), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ roomId, event, data }),
  }).catch(console.error);
}