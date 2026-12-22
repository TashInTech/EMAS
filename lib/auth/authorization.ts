import "server-only";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth/auth";
import { safeRedirectPath } from "@/lib/auth/safe-redirect";

export async function getCurrentSession() {
  return auth.api.getSession({ headers: await headers() });
}

export async function requireUser(returnTo = "/") {
  const session = await getCurrentSession();
  if (!session) {
    const destination = encodeURIComponent(safeRedirectPath(returnTo));
    redirect(`/login?next=${destination}`);
  }
  return session;
}

export async function requireAdmin(returnTo = "/admin") {
  const session = await requireUser(returnTo);
  const role = (session.user as typeof session.user & { role?: string }).role;
  if (role !== "admin") redirect("/forbidden");
  return session;
}
