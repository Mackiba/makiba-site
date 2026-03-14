import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  FileText,
  Plus,
  LogOut,
  User,
  Menu,
  X,
  Factory,
  ShoppingCart,
  Search,
  Zap,
} from "lucide-react";
import { useState } from "react";
import { useSession, signOut } from "@/lib/auth-client";
import { MakibaLogo } from "@/components/brand/MakibaLogo";
import { LargeSearchBar } from "@/components/layout/LargeSearchBar";
import { ScrollProvider, useScrollState } from "@/hooks/use-scroll-state";
import { useSearch } from "@/hooks/use-search";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

interface DashboardLayoutProps {
  children: React.ReactNode;
}

function DashboardHeader() {
  const location = useLocation();
  const navigate = useNavigate();
  const { data: session } = useSession();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { isScrolledPast } = useScrollState();
  const { query, setQuery, handleSubmit } = useSearch();

  const user = session?.user;
  const role = (user as { role?: string })?.role || "BUYER";
  const isBuyer = role === "BUYER";

  const handleSignOut = async () => {
    await signOut();
    navigate("/");
  };

  const buyerNavItems = [
    { href: "/dashboard/buyer", icon: LayoutDashboard, label: "Dashboard" },
    { href: "/dashboard/buyer/rfqs", icon: FileText, label: "My RFQs" },
    { href: "/dashboard/buyer/rfqs/new", icon: Plus, label: "New RFQ" },
  ];

  const supplierNavItems = [
    { href: "/dashboard/supplier", icon: LayoutDashboard, label: "Dashboard" },
    { href: "/dashboard/supplier/distributed-rfqs", icon: Zap, label: "Matched RFQs" },
    { href: "/dashboard/supplier/rfqs", icon: FileText, label: "RFQ Feed" },
    { href: "/dashboard/supplier/quotes", icon: FileText, label: "My Quotes" },
    { href: "/dashboard/supplier/profile", icon: User, label: "Profile" },
  ];

  const navItems = isBuyer ? buyerNavItems : supplierNavItems;

  return (
    <>
      {/* Header */}
      <header
        className={cn(
          "bg-white border-b border-border z-50 transition-all duration-200",
          isScrolledPast ? "sticky top-0 shadow-sm" : "relative"
        )}
      >
        <div className="flex items-center justify-between h-16 px-4 lg:px-8">
          <div className="flex items-center gap-4">
            <button
              className="lg:hidden p-2 hover:bg-secondary rounded-lg"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
            <Link to="/">
              <MakibaLogo theme="light" />
            </Link>
          </div>

          {/* Compact Search - Only when scrolled */}
          {isScrolledPast ? (
            <form onSubmit={handleSubmit} className="hidden md:block flex-1 max-w-md mx-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
                <Input
                  type="search"
                  placeholder="Search products, manufacturing services, or suppliers..."
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  className="pl-9 pr-4 h-9 text-sm bg-secondary/50 border-border hover:border-primary/50 focus-visible:border-primary focus-visible:ring-0 rounded-lg"
                />
              </div>
            </form>
          ) : null}

          <div className="flex items-center gap-4">
            <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full bg-accent text-sm">
              {isBuyer ? (
                <ShoppingCart className="h-4 w-4 text-primary" />
              ) : (
                <Factory className="h-4 w-4 text-primary" />
              )}
              <span className="font-medium text-primary">{isBuyer ? "Buyer" : "Supplier"}</span>
            </div>
            <div className="hidden sm:block text-sm text-muted-foreground">
              {user?.email}
            </div>
            <Button variant="ghost" size="sm" onClick={handleSignOut}>
              <LogOut className="h-4 w-4 mr-2" />
              Sign Out
            </Button>
          </div>
        </div>
      </header>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="fixed inset-0 bg-black/50" onClick={() => setMobileMenuOpen(false)} />
          <div className="fixed inset-y-0 left-0 w-64 bg-white shadow-xl">
            <div className="p-4 border-b border-border">
              <MakibaLogo theme="light" />
            </div>
            <nav className="p-4 space-y-1">
              {navItems.map((item) => (
                <Link
                  key={item.href}
                  to={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={cn(
                    "flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors",
                    location.pathname === item.href
                      ? "bg-primary text-white"
                      : "text-muted-foreground hover:bg-secondary hover:text-foreground"
                  )}
                >
                  <item.icon className="h-5 w-5" />
                  {item.label}
                </Link>
              ))}
            </nav>
          </div>
        </div>
      )}
    </>
  );
}

function DashboardSidebar() {
  const location = useLocation();
  const { data: session } = useSession();

  const user = session?.user;
  const role = (user as { role?: string })?.role || "BUYER";
  const isBuyer = role === "BUYER";

  const buyerNavItems = [
    { href: "/dashboard/buyer", icon: LayoutDashboard, label: "Dashboard" },
    { href: "/dashboard/buyer/rfqs", icon: FileText, label: "My RFQs" },
    { href: "/dashboard/buyer/rfqs/new", icon: Plus, label: "New RFQ" },
  ];

  const supplierNavItems = [
    { href: "/dashboard/supplier", icon: LayoutDashboard, label: "Dashboard" },
    { href: "/dashboard/supplier/distributed-rfqs", icon: Zap, label: "Matched RFQs" },
    { href: "/dashboard/supplier/rfqs", icon: FileText, label: "RFQ Feed" },
    { href: "/dashboard/supplier/quotes", icon: FileText, label: "My Quotes" },
    { href: "/dashboard/supplier/profile", icon: User, label: "Profile" },
  ];

  const navItems = isBuyer ? buyerNavItems : supplierNavItems;

  return (
    <aside className="hidden lg:block w-64 border-r border-border bg-white min-h-[calc(100vh-4rem)]">
      <nav className="p-4 space-y-1">
        {navItems.map((item) => (
          <Link
            key={item.href}
            to={item.href}
            className={cn(
              "flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors",
              location.pathname === item.href
                ? "bg-primary text-white"
                : "text-muted-foreground hover:bg-secondary hover:text-foreground"
            )}
          >
            <item.icon className="h-5 w-5" />
            {item.label}
          </Link>
        ))}
      </nav>
    </aside>
  );
}

export function DashboardLayout({ children }: DashboardLayoutProps) {
  return (
    <ScrollProvider>
      <div className="min-h-screen bg-secondary">
        <DashboardHeader />
        <LargeSearchBar />
        <div className="flex">
          <DashboardSidebar />
          <main className="flex-1 p-4 lg:p-8">{children}</main>
        </div>
      </div>
    </ScrollProvider>
  );
}
