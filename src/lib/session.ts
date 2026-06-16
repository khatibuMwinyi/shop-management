import { SignJWT, jwtVerify } from "jose";

export type SessionPayload = {
  sub: string; // user id
  name: string;
  role: "owner" | "shopkeeper";
};

const secret = new TextEncoder().encode(
  process.env.AUTH_SECRET ?? "insecure-dev-secret"
);
const ALG = "HS256";
export const SESSION_COOKIE = "retailos_session";

export async function signSession(payload: SessionPayload): Promise<string> {
  return new SignJWT({ ...payload })
    .setProtectedHeader({ alg: ALG })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(secret);
}

export async function verifySession(
  token: string | undefined
): Promise<SessionPayload | null> {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secret, { algorithms: [ALG] });
    return {
      sub: String(payload.sub),
      name: String(payload.name),
      role: payload.role as SessionPayload["role"],
    };
  } catch {
    return null;
  }
}
