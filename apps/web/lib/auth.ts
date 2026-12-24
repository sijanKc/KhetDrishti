import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getHomeForRole, type UserRole } from "@/lib/roles";
import { getSession } from "@/lib/session";

export interface AuthenticatedUser {
  id: string;
  name: string;
  role: UserRole;
  mustChangePassword: boolean;
}

// Re-checks both the signed session cookie and database user before granting access.
export async function requireRoleUser(
  requiredRole: UserRole,
  loginPath = "/login",
  options: { allowMustChangePassword?: boolean } = {}
): Promise<AuthenticatedUser> {
  const session = await getSession();
  if (!session) {
    redirect(loginPath);
  }

  const user = await prisma.user.findUnique({
    where: { id: session.userId },
    select: {
      id: true,
      name: true,
      role: true,
      isActive: true,
      mustChangePassword: true,
    },
  });

  if (!user || !user.isActive) {
    redirect(loginPath);
  }

  if (user.mustChangePassword && !options.allowMustChangePassword) {
    redirect("/change-password");
  }

  if (user.role !== requiredRole) {
    redirect(getHomeForRole(user.role));
  }

  return {
    id: user.id,
    name: user.name,
    role: user.role,
    mustChangePassword: user.mustChangePassword,
  };
}

export async function requireAdminUser(): Promise<AuthenticatedUser> {
  return requireRoleUser("ADMIN", "/admin/login");
}

// Re-checks session and database user for API Route Handlers without redirecting.
export async function getActiveSessionUser(options: {
  allowMustChangePassword?: boolean;
} = {}): Promise<AuthenticatedUser | null> {
  const session = await getSession();
  if (!session) {
    return null;
  }

  const user = await prisma.user.findUnique({
    where: { id: session.userId },
    select: {
      id: true,
      name: true,
      role: true,
      isActive: true,
      mustChangePassword: true,
    },
  });

  if (
    !user ||
    !user.isActive ||
    (user.mustChangePassword && !options.allowMustChangePassword)
  ) {
    return null;
  }

  return {
    id: user.id,
    name: user.name,
    role: user.role,
    mustChangePassword: user.mustChangePassword,
  };
}
