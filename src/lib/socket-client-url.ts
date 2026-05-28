/** Socket.IO URL for the browser. Prod uses same origin (ingress → socket service). */
export function getSocketClientUrl(): string {
  if (process.env.NEXT_PUBLIC_SOCKET_URL) {
    return process.env.NEXT_PUBLIC_SOCKET_URL;
  }
  if (typeof window !== "undefined") {
    const { hostname, port } = window.location;
    if (
      (hostname === "localhost" || hostname === "127.0.0.1") &&
      (port === "3000" || port === "")
    ) {
      return "http://localhost:3001";
    }
    return window.location.origin;
  }
  return "http://localhost:3001";
}
