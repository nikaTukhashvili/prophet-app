import type { Session } from "next-auth";

export function requireAdmin(session: Session | null): session is Session & { user: { id: string; role: string } } {
  return !!session?.user?.id && (session.user as { role?: string }).role === "ADMIN";
}
