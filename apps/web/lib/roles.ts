export type UserRole = "FARMER" | "EXPERT" | "ADMIN";

export const ROLE_HOME: Record<UserRole, string> = {
  FARMER: "/dashboard",
  EXPERT: "/expert",
  ADMIN: "/admin",
};

export function isUserRole(value: unknown): value is UserRole {
  return value === "FARMER" || value === "EXPERT" || value === "ADMIN";
}

export function getHomeForRole(role: UserRole): string {
  return ROLE_HOME[role];
}
