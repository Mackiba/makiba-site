import { useSession } from "@/lib/auth-client";

export type UserRole = "BUYER" | "SUPPLIER" | "OPERATOR" | "ADMIN";

// Pages each role can access (used for nav + route guards)
export const ROLE_ALLOWED_PATHS: Record<UserRole, string[]> = {
  BUYER: [
    "/", "/search", "/categories", "/equipment", "/components",
    "/copilot", "/buyer-workspace", "/procurement-pipeline", "/projects",
    "/rfq", "/rfq/draft", "/rfq/results", "/rfq-dashboard",
    "/marketplace", "/suppliers", "/about", "/contact", "/privacy", "/terms",
  ],
  SUPPLIER: [
    "/", "/supplier-portal", "/about", "/contact", "/privacy", "/terms",
    "/dashboard/supplier",
  ],
  OPERATOR: [
    "/", "/admin", "/about", "/contact", "/privacy", "/terms",
  ],
  ADMIN: ["*"], // all paths
};

// Nav links per role
export const ROLE_NAV_LINKS: Record<UserRole, { href: string; label: string }[]> = {
  BUYER: [
    { href: "/search", label: "AI Search" },
    { href: "/categories", label: "Browse" },
    { href: "/equipment", label: "Equipment" },
    { href: "/copilot", label: "AI Copilot" },
    { href: "/procurement-pipeline", label: "Pipeline" },
    { href: "/buyer-workspace", label: "Workspace" },
  ],
  SUPPLIER: [
    { href: "/supplier-portal", label: "Supplier Portal" },
    { href: "/dashboard/supplier/rfqs", label: "RFQs" },
    { href: "/dashboard/supplier/quotes", label: "Quotes" },
    { href: "/dashboard/supplier/profile", label: "Profile" },
  ],
  OPERATOR: [
    { href: "/admin", label: "Console" },
    { href: "/admin", label: "Projects" },
    { href: "/admin", label: "Suppliers" },
    { href: "/admin", label: "Verification" },
    { href: "/admin", label: "AI Matching" },
  ],
  ADMIN: [
    { href: "/admin", label: "Admin Console" },
    { href: "/user-management", label: "Users" },
    { href: "/admin", label: "Settings" },
  ],
};

// Default landing path per role after login
export const ROLE_DEFAULT_PATH: Record<UserRole, string> = {
  BUYER: "/buyer-workspace",
  SUPPLIER: "/supplier-portal",
  OPERATOR: "/admin",
  ADMIN: "/admin",
};

export function useRole() {
  const { data: session, isPending } = useSession();
  const user = session?.user;
  const role = ((user as { role?: string })?.role?.toUpperCase() as UserRole) || "BUYER";

  function canAccess(path: string): boolean {
    if (!user) return false;
    const allowed = ROLE_ALLOWED_PATHS[role];
    if (allowed.includes("*")) return true;
    // Check if path starts with any allowed prefix
    return allowed.some(p => path === p || path.startsWith(p + "/"));
  }

  return {
    role,
    user,
    isPending,
    canAccess,
    isAdmin: role === "ADMIN",
    isOperator: role === "OPERATOR" || role === "ADMIN",
    isBuyer: role === "BUYER",
    isSupplier: role === "SUPPLIER",
    defaultPath: ROLE_DEFAULT_PATH[role] || "/",
  };
}
