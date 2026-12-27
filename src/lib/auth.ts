import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";

export const SESSION_COOKIE_NAME = "vg_session";

function getJwtSecret(): Uint8Array {
  const secret = process.env.JWT_SECRET;
  if (secret && secret.trim().length >= 16) {
    return new TextEncoder().encode(secret.trim());
  }
  if (process.env.NODE_ENV === "production") {
    throw new Error(
      "JWT_SECRET environment variable must be set (min 16 characters) in production."
    );
  }
  return new TextEncoder().encode(
    "vg_dev_super_secret_key_change_in_production_9f8a7b6c5d4e3f2a1b0c"
  );
}

export interface ImpersonatorInfo {
  userId: string;
  email: string;
  name: string;
}

export interface SessionPayload {
  userId: string;
  email: string;
  name: string;
  organization?: string;
  impersonatedBy?: ImpersonatorInfo | null;
}

export async function signSessionToken(payload: SessionPayload): Promise<string> {
  return new SignJWT({
    email: payload.email,
    name: payload.name,
    organization: payload.organization || "",
    impersonatedBy: payload.impersonatedBy || null,
  })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(payload.userId)
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(getJwtSecret());
}

export async function verifySessionToken(
  token: string
): Promise<SessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, getJwtSecret());
    if (!payload.sub || typeof payload.email !== "string" || typeof payload.name !== "string") {
      return null;
    }
    const rawImp = payload.impersonatedBy as Record<string, unknown> | null | undefined;
    const impersonatedBy: ImpersonatorInfo | null =
      rawImp &&
      typeof rawImp.userId === "string" &&
      typeof rawImp.email === "string" &&
      typeof rawImp.name === "string"
        ? {
            userId: rawImp.userId,
            email: rawImp.email,
            name: rawImp.name,
          }
        : null;

    return {
      userId: payload.sub,
      email: payload.email,
      name: payload.name,
      organization:
        typeof payload.organization === "string" ? payload.organization : "",
      impersonatedBy,
    };
  } catch {
    return null;
  }
}

export async function getSession(): Promise<SessionPayload | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!token) return null;
  return verifySessionToken(token);
}

export function attachSessionCookie(response: NextResponse, token: string): void {
  response.cookies.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7, // 7 days
  });
}

export function clearSessionCookie(response: NextResponse): void {
  response.cookies.set(SESSION_COOKIE_NAME, "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
}
