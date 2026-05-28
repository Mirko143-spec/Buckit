import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/dist/server/request/cookies";

const secret = new TextEncoder().encode(
  process.env.JWT_SECRET ?? (() => { throw new Error("JWT_SECRET is not set"); })()
);

// Skapa en token som går ut om 24 timmar
export async function signJWT(payload: { userId: string; email: string }) {
  return await new SignJWT(payload)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("24h")
    .sign(secret);
}

// Verifiera en token (används i middleware/backend senare)
export async function verifyJWT(token: string) {
  try {
    const { payload } = await jwtVerify(token, secret);
    return payload as { userId: string; email: string };
  } catch {
    return null;
  }
}

// Hjälpfunktion för att hämta user från cookies
export async function getUserFromCookies() {
  const cookieStore = await cookies();
  const token = cookieStore.get("auth_token")?.value;

  if (!token) return null;

  const payload = await verifyJWT(token);
  return payload ?? null;
}