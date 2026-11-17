import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { prisma } from "./prisma";
import { SESSION_COOKIE, SESSION_MAX_AGE, signSession, verifySession, type SessionPayload } from "./session";

export async function createSession(user: { id: string; name: string; email: string; role: SessionPayload["role"] }) {
  const token = await signSession({ sub: user.id, name: user.name, email: user.email, role: user.role });
  const jar = await cookies();
  jar.set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_MAX_AGE,
  });
}

export async function destroySession() {
  const jar = await cookies();
  jar.delete(SESSION_COOKIE);
}

export async function getSession() {
  const jar = await cookies();
  return verifySession(jar.get(SESSION_COOKIE)?.value);
}

/** Use in admin pages and server actions. Re-checks the user still exists and is active. */
export async function requireUser(roles?: SessionPayload["role"][]) {
  const session = await getSession();
  if (!session) redirect("/admin/login");
  const user = await prisma.user.findUnique({ where: { id: session.sub } });
  if (!user || !user.active) redirect("/admin/login");
  if (roles && !roles.includes(user.role)) redirect("/admin?denied=1");
  return user;
}

export async function audit(userId: string, action: string, entity: string, entityId?: string) {
  await prisma.auditLog.create({ data: { userId, action, entity, entityId } }).catch(() => {});
}
