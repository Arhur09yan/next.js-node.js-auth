import { cookies } from "next/headers";
import { SignJWT, jwtVerify } from "jose";
import { getUserById } from "./users";

const secretKey =
  process.env.SESSION_SECRET || "your-secret-key-change-this-in-production";
const encodedKey = new TextEncoder().encode(secretKey);

export async function createSession(userId: string) {
  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 days
  const session = await encrypt({ userId, expiresAt });

  const cookieStore = await cookies();
  cookieStore.set("session", session, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    expires: expiresAt,
    sameSite: "lax",
    path: "/",
  });
}

export async function deleteSession() {
  const cookieStore = await cookies();
  cookieStore.delete("session");
}

export async function getSession() {
  const cookieStore = await cookies();
  const cookie = cookieStore.get("session")?.value;
  console.log(cookieStore, "cookieStore");
  if (!cookie) return null;

  try {
    const session = await decrypt(cookie);
    console.log(session, "sesss");

    if (
      !session?.userId ||
      new Date(session.expiresAt as string) < new Date()
    ) {
      return null;
    }

    const user = await getUserById(session.userId as string);
    return user;
  } catch (error) {
    return null;
  }
}

async function encrypt(payload: any) {
  return new SignJWT(payload)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(encodedKey);
}

async function decrypt(session: string) {
  try {
    const { payload } = await jwtVerify(session, encodedKey, {
      algorithms: ["HS256"],
    });
    return payload;
  } catch (error) {
    return null;
  }
}
