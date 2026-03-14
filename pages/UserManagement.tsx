import { useState } from "react";
import { Layout } from "@/components/layout/Layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import {
  Users,
  UserCheck,
  UserX,
  Edit3,
  Shield,
  ShieldCheck,
  MoreHorizontal,
  Plus,
  Search,
  CheckCircle2,
  AlertCircle,
  X,
  Mail,
  Calendar,
  Building2,
  ShoppingCart,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

type UserRole = "BUYER" | "SUPPLIER" | "OPERATOR" | "ADMIN";
type UserStatus = "active" | "inactive" | "suspended";

interface PlatformUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  status: UserStatus;
  company?: string;
  createdAt: string;
  lastActivity: string;
}

const USERS: PlatformUser[] = [
  { id: "u1", name: "Marcus Chen", email: "marcus@meridianindustrial.com", role: "BUYER", status: "active", company: "Meridian Industrial Corp.", createdAt: "Jan 15, 2026", lastActivity: "2 hours ago" },
  { id: "u2", name: "Rachel Torres", email: "rachel@atlasdefense.com", role: "BUYER", status: "active", company: "Atlas Defense Systems", createdAt: "Feb 2, 2026", lastActivity: "1 day ago" },
  { id: "u3", name: "Kevin Park", email: "kevin@northtech.io", role: "BUYER", status: "active", company: "NorthTech Electronics", createdAt: "Feb 10, 2026", lastActivity: "3 days ago" },
  { id: "u4", name: "Tyler Brooks", email: "tyler@gulfchem.com", role: "BUYER", status: "suspended", company: "Gulf Chemical Corp.", createdAt: "Mar 5, 2026", lastActivity: "4 hours ago" },
  { id: "u5", name: "James Mitchell", email: "james@apexcnc.com", role: "SUPPLIER", status: "active", company: "Apex CNC Technologies", createdAt: "Jan 20, 2026", lastActivity: "2 hours ago" },
  { id: "u6", name: "Diana Reyes", email: "diana@midwestmetal.com", role: "SUPPLIER", status: "active", company: "Midwest Metal Fabricators", createdAt: "Jan 28, 2026", lastActivity: "1 day ago" },
  { id: "u7", name: "Greg Hoffman", email: "greg@gulflpkg.com", role: "SUPPLIER", status: "inactive", company: "Gulf Coast Packaging", createdAt: "Mar 1, 2026", lastActivity: "5 days ago" },
  { id: "u8", name: "Sarah Kim", email: "sarah@makiba.com", role: "OPERATOR", status: "active", company: "Makiba", createdAt: "Jan 1, 2026", lastActivity: "1 hour ago" },
  { id: "u9", name: "James Rodriguez", email: "james@makiba.com", role: "OPERATOR", status: "active", company: "Makiba", createdAt: "Jan 1, 2026", lastActivity: "3 hours ago" },
  { id: "u10", name: "Alex Turner", email: "alex@makiba.com", role: "ADMIN", status: "active", company: "Makiba", createdAt: "Jan 1, 2026", lastActivity: "30 min ago" },
];

type PermissionValue = "yes" | "no" | "readonly";

interface PermissionRow {
  feature: string;
  BUYER: PermissionValue;
  SUPPLIER: PermissionValue;
  OPERATOR: PermissionValue;
  ADMIN: PermissionValue;
}

const PERMISSIONS: PermissionRow[] = [
  { feature: "AI Search & Browse", BUYER: "yes", SUPPLIER: "no", OPERATOR: "no", ADMIN: "yes" },
  { feature: "Buyer Workspace", BUYER: "yes", SUPPLIER: "no", OPERATOR: "no", ADMIN: "yes" },
  { feature: "Procurement Pipeline", BUYER: "yes", SUPPLIER: "no", OPERATOR: "no", ADMIN: "yes" },
  { feature: "Create / Send RFQs", BUYER: "yes", SUPPLIER: "no", OPERATOR: "readonly", ADMIN: "yes" },
  { feature: "Supplier Portal", BUYER: "no", SUPPLIER: "yes", OPERATOR: "no", ADMIN: "yes" },
  { feature: "Submit Quotes", BUYER: "no", SUPPLIER: "yes", OPERATOR: "no", ADMIN: "yes" },
  { feature: "Update Availability", BUYER: "no", SUPPLIER: "yes", OPERATOR: "no", ADMIN: "yes" },
  { feature: "Admin Console", BUYER: "no", SUPPLIER: "no", OPERATOR: "yes", ADMIN: "yes" },
  { feature: "Manage Verifications", BUYER: "no", SUPPLIER: "no", OPERATOR: "yes", ADMIN: "yes" },
  { feature: "AI Matching Control", BUYER: "no", SUPPLIER: "no", OPERATOR: "yes", ADMIN: "yes" },
  { feature: "User Management", BUYER: "no", SUPPLIER: "no", OPERATOR: "no", ADMIN: "yes" },
  { feature: "Platform Settings", BUYER: "no", SUPPLIER: "no", OPERATOR: "no", ADMIN: "yes" },
];

const ROLE_BADGE_STYLES: Record<UserRole, string> = {
  BUYER: "bg-blue-50 text-blue-700 border-blue-200",
  SUPPLIER: "bg-emerald-50 text-emerald-700 border-emerald-200",
  OPERATOR: "bg-amber-50 text-amber-700 border-amber-200",
  ADMIN: "bg-violet-50 text-violet-700 border-violet-200",
};

const STATUS_BADGE_STYLES: Record<UserStatus, string> = {
  active: "bg-emerald-50 text-emerald-700 border-emerald-200",
  inactive: "bg-gray-50 text-gray-600 border-gray-200",
  suspended: "bg-red-50 text-red-700 border-red-200",
};

function PermissionCell({ value }: { value: PermissionValue }) {
  if (value === "yes") {
    return <CheckCircle2 className="h-5 w-5 text-emerald-500 mx-auto" />;
  }
  if (value === "no") {
    return <X className="h-5 w-5 text-red-400 mx-auto" />;
  }
  return <span className="text-xs text-gray-400 font-medium">Read Only</span>;
}

export default function UserManagement() {
  const [roleFilter, setRoleFilter] = useState<UserRole | "ALL">("ALL");
  const [statusFilter, setStatusFilter] = useState<UserStatus | "ALL">("ALL");
  const [searchQuery, setSearchQuery] = useState<string>("");

  const filteredUsers = USERS.filter((u) => {
    const matchesRole = roleFilter === "ALL" || u.role === roleFilter;
    const matchesStatus = statusFilter === "ALL" || u.status === statusFilter;
    const q = searchQuery.toLowerCase();
    const matchesSearch =
      q === "" ||
      u.name.toLowerCase().includes(q) ||
      u.email.toLowerCase().includes(q) ||
      (u.company ?? "").toLowerCase().includes(q);
    return matchesRole && matchesStatus && matchesSearch;
  });

  const roleCounts: Record<UserRole, number> = {
    BUYER: USERS.filter((u) => u.role === "BUYER").length,
    SUPPLIER: USERS.filter((u) => u.role === "SUPPLIER").length,
    OPERATOR: USERS.filter((u) => u.role === "OPERATOR").length,
    ADMIN: USERS.filter((u) => u.role === "ADMIN").length,
  };

  return (
    <Layout hideSearch>
      <div className="container mx-auto px-6 py-10 max-w-7xl">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 mb-8">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <h1 className="text-2xl font-bold text-graphite">User Management</h1>
              <span className="text-[11px] font-bold bg-amber-50 text-amber-700 border border-amber-200 px-2 py-1 rounded uppercase tracking-wider">
                Admin Only
              </span>
            </div>
            <p className="text-sm text-steel">
              Manage platform users, roles, and access permissions.
            </p>
          </div>
          <Button className="flex items-center gap-2 shrink-0">
            <Plus className="h-4 w-4" />
            Invite User
          </Button>
        </div>

        {/* Stats Row */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <div className="bg-white border border-border rounded-xl p-5">
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm text-steel font-medium">Total Users</span>
              <div className="h-8 w-8 rounded-lg bg-blue-50 flex items-center justify-center">
                <Users className="h-4 w-4 text-blue-600" />
              </div>
            </div>
            <p className="text-2xl font-bold text-graphite">{USERS.length}</p>
          </div>
          <div className="bg-white border border-border rounded-xl p-5">
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm text-steel font-medium">Buyers</span>
              <div className="h-8 w-8 rounded-lg bg-blue-50 flex items-center justify-center">
                <ShoppingCart className="h-4 w-4 text-blue-600" />
              </div>
            </div>
            <p className="text-2xl font-bold text-graphite">{roleCounts.BUYER}</p>
          </div>
          <div className="bg-white border border-border rounded-xl p-5">
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm text-steel font-medium">Suppliers</span>
              <div className="h-8 w-8 rounded-lg bg-emerald-50 flex items-center justify-center">
                <Building2 className="h-4 w-4 text-emerald-600" />
              </div>
            </div>
            <p className="text-2xl font-bold text-graphite">{roleCounts.SUPPLIER}</p>
          </div>
          <div className="bg-white border border-border rounded-xl p-5">
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm text-steel font-medium">Operators / Admins</span>
              <div className="h-8 w-8 rounded-lg bg-violet-50 flex items-center justify-center">
                <Shield className="h-4 w-4 text-violet-600" />
              </div>
            </div>
            <p className="text-2xl font-bold text-graphite">{roleCounts.OPERATOR + roleCounts.ADMIN}</p>
          </div>
        </div>

        {/* Filter Bar */}
        <div className="flex flex-col md:flex-row gap-3 mb-6">
          <div className="flex items-center gap-2 flex-wrap">
            {/* Role filters */}
            {(["ALL", "BUYER", "SUPPLIER", "OPERATOR", "ADMIN"] as const).map((r) => {
              const label =
                r === "ALL"
                  ? `All ${USERS.length}`
                  : r === "BUYER"
                  ? `Buyers ${roleCounts.BUYER}`
                  : r === "SUPPLIER"
                  ? `Suppliers ${roleCounts.SUPPLIER}`
                  : r === "OPERATOR"
                  ? `Operators ${roleCounts.OPERATOR}`
                  : `Admins ${roleCounts.ADMIN}`;
              return (
                <button
                  key={r}
                  onClick={() => setRoleFilter(r)}
                  className={cn(
                    "text-sm px-3 py-1.5 rounded-lg border font-medium transition-colors",
                    roleFilter === r
                      ? "bg-graphite text-white border-graphite"
                      : "bg-white text-steel border-border hover:border-graphite/40"
                  )}
                >
                  {label}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2 flex-wrap md:ml-4">
            {/* Status filters */}
            {(["ALL", "active", "inactive", "suspended"] as const).map((s) => {
              const label = s === "ALL" ? "All Status" : s.charAt(0).toUpperCase() + s.slice(1);
              return (
                <button
                  key={s}
                  onClick={() => setStatusFilter(s)}
                  className={cn(
                    "text-sm px-3 py-1.5 rounded-lg border font-medium transition-colors",
                    statusFilter === s
                      ? "bg-graphite text-white border-graphite"
                      : "bg-white text-steel border-border hover:border-graphite/40"
                  )}
                >
                  {label}
                </button>
              );
            })}
          </div>

          <div className="relative md:ml-auto md:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-steel pointer-events-none" />
            <Input
              placeholder="Search users..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9 h-9 text-sm"
            />
          </div>
        </div>

        {/* Users Table */}
        <div className="bg-white border border-border rounded-xl overflow-hidden mb-12">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border bg-secondary/40">
                  <th className="text-left px-5 py-3 font-semibold text-steel text-xs uppercase tracking-wider">
                    User
                  </th>
                  <th className="text-left px-5 py-3 font-semibold text-steel text-xs uppercase tracking-wider">
                    Role
                  </th>
                  <th className="text-left px-5 py-3 font-semibold text-steel text-xs uppercase tracking-wider hidden md:table-cell">
                    Company
                  </th>
                  <th className="text-left px-5 py-3 font-semibold text-steel text-xs uppercase tracking-wider">
                    Status
                  </th>
                  <th className="text-left px-5 py-3 font-semibold text-steel text-xs uppercase tracking-wider hidden lg:table-cell">
                    <div className="flex items-center gap-1">
                      <Calendar className="h-3 w-3" />
                      Created
                    </div>
                  </th>
                  <th className="text-left px-5 py-3 font-semibold text-steel text-xs uppercase tracking-wider hidden lg:table-cell">
                    Last Activity
                  </th>
                  <th className="text-right px-5 py-3 font-semibold text-steel text-xs uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filteredUsers.map((u) => (
                  <tr key={u.id} className="hover:bg-secondary/20 transition-colors">
                    <td className="px-5 py-4">
                      <div>
                        <p className="font-semibold text-graphite">{u.name}</p>
                        <p className="text-xs text-steel flex items-center gap-1 mt-0.5">
                          <Mail className="h-3 w-3" />
                          {u.email}
                        </p>
                      </div>
                    </td>
                    <td className="px-5 py-4">
                      <span
                        className={cn(
                          "text-xs font-bold px-2.5 py-1 rounded border uppercase tracking-wider",
                          ROLE_BADGE_STYLES[u.role]
                        )}
                      >
                        {u.role}
                      </span>
                    </td>
                    <td className="px-5 py-4 hidden md:table-cell">
                      <span className="text-steel text-sm">{u.company ?? "—"}</span>
                    </td>
                    <td className="px-5 py-4">
                      <span
                        className={cn(
                          "text-xs font-medium px-2.5 py-1 rounded border flex items-center gap-1.5 w-fit",
                          STATUS_BADGE_STYLES[u.status]
                        )}
                      >
                        {u.status === "suspended" ? (
                          <AlertCircle className="h-3 w-3" />
                        ) : u.status === "active" ? (
                          <UserCheck className="h-3 w-3" />
                        ) : (
                          <UserX className="h-3 w-3" />
                        )}
                        {u.status.charAt(0).toUpperCase() + u.status.slice(1)}
                      </span>
                    </td>
                    <td className="px-5 py-4 hidden lg:table-cell">
                      <span className="text-steel text-sm">{u.createdAt}</span>
                    </td>
                    <td className="px-5 py-4 hidden lg:table-cell">
                      <span className="text-steel text-sm">{u.lastActivity}</span>
                    </td>
                    <td className="px-5 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <Button variant="outline" size="sm" className="h-8 px-3 text-xs border-border">
                          <Edit3 className="h-3 w-3 mr-1.5" />
                          Edit
                        </Button>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" className="h-8 w-8 text-steel">
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end" className="w-44">
                            <DropdownMenuItem className="text-sm cursor-pointer">
                              <ShieldCheck className="h-4 w-4 mr-2 text-steel" />
                              Change Role
                            </DropdownMenuItem>
                            <DropdownMenuItem className="text-sm cursor-pointer">
                              <UserX className="h-4 w-4 mr-2 text-steel" />
                              Deactivate
                            </DropdownMenuItem>
                            <DropdownMenuItem className="text-sm cursor-pointer">
                              <UserCheck className="h-4 w-4 mr-2 text-steel" />
                              Reactivate
                            </DropdownMenuItem>
                            <DropdownMenuItem className="text-sm cursor-pointer">
                              <Search className="h-4 w-4 mr-2 text-steel" />
                              View Activity
                            </DropdownMenuItem>
                            <DropdownMenuItem className="text-sm cursor-pointer">
                              <Mail className="h-4 w-4 mr-2 text-steel" />
                              Send Email
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {filteredUsers.length === 0 ? (
              <div className="py-12 text-center text-steel">
                <Users className="h-8 w-8 mx-auto mb-3 text-steel/40" />
                <p className="text-sm font-medium">No users match your filters.</p>
              </div>
            ) : null}
          </div>
        </div>

        {/* Permissions Matrix */}
        <div className="bg-white border border-border rounded-xl overflow-hidden">
          <div className="px-6 py-5 border-b border-border">
            <h2 className="text-lg font-bold text-graphite">Roles & Permissions Matrix</h2>
            <p className="text-sm text-steel mt-1">
              Overview of feature access across all platform roles.
            </p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border bg-secondary/40">
                  <th className="text-left px-6 py-3 font-semibold text-steel text-xs uppercase tracking-wider">
                    Feature
                  </th>
                  {(["BUYER", "SUPPLIER", "OPERATOR", "ADMIN"] as UserRole[]).map((r) => (
                    <th
                      key={r}
                      className="text-center px-5 py-3 font-semibold text-xs uppercase tracking-wider"
                    >
                      <span
                        className={cn(
                          "px-2.5 py-1 rounded border",
                          ROLE_BADGE_STYLES[r]
                        )}
                      >
                        {r}
                      </span>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {PERMISSIONS.map((row) => (
                  <tr key={row.feature} className="hover:bg-secondary/10 transition-colors">
                    <td className="px-6 py-3.5 font-medium text-graphite">{row.feature}</td>
                    {(["BUYER", "SUPPLIER", "OPERATOR", "ADMIN"] as UserRole[]).map((r) => (
                      <td key={r} className="px-5 py-3.5 text-center">
                        <PermissionCell value={row[r]} />
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </Layout>
  );
}
