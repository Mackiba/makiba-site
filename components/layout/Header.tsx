import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Menu, X, LogOut, LayoutDashboard, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { MakibaLogo } from "@/components/brand/MakibaLogo";
import { signOut } from "@/lib/auth-client";
import { useSearch } from "@/hooks/use-search";
import { useScrollState } from "@/hooks/use-scroll-state";
import { useRole, ROLE_NAV_LINKS } from "@/hooks/use-role";
import { cn } from "@/lib/utils";

export function Header() {
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);
  const { query, setQuery, handleSubmit } = useSearch();
  const { isScrolledPast } = useScrollState();
  const { role, isAdmin, user, isPending, defaultPath } = useRole();

  const dashboardPath = defaultPath;

  const handleSignOut = async () => {
    await signOut();
    navigate("/");
    setMobileMenuOpen(false);
  };

  const handleRequestQuote = () => {
    if (user) {
      if (role === "BUYER") {
        navigate("/dashboard/buyer/rfqs/new");
      } else {
        navigate("/dashboard/supplier/rfqs");
      }
    } else {
      navigate("/login");
    }
  };

  return (
    <header
      className={cn(
        "w-full bg-white/95 backdrop-blur-sm border-b border-border z-50 transition-all duration-200",
        isScrolledPast ? "sticky top-0 shadow-sm" : "relative"
      )}
    >
      {/* h-16 = 64px (8pt system) */}
      <div className="container mx-auto flex h-16 items-center justify-between px-8">
        {/* Logo - Left */}
        <Link to="/" className="flex items-center flex-shrink-0">
          <MakibaLogo theme="light" />
        </Link>

        {/* Desktop Navigation + Compact Search - Center */}
        <div className="hidden md:flex items-center justify-center flex-1 gap-8 px-8">
          {/* Compact Search - Only visible when scrolled past hero */}
          {isScrolledPast ? (
            <form onSubmit={handleSubmit} className="flex-1 max-w-md">
              <div className="relative">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-steel pointer-events-none" />
                <Input
                  type="search"
                  placeholder="Search products, manufacturing services, or suppliers..."
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  className="pl-10 pr-4 h-10 text-sm bg-secondary border-border hover:border-primary/50 focus-visible:border-primary focus-visible:ring-0 rounded-lg"
                />
              </div>
            </form>
          ) : null}

          {/* Nav Links - gap-8 = 32px */}
          <nav className="flex items-center gap-8">
            {ROLE_NAV_LINKS[role].map((link) => (
              <Link
                key={link.href + link.label}
                to={link.href}
                className={cn(
                  "text-sm font-medium transition-colors hover:text-primary whitespace-nowrap",
                  location.pathname === link.href
                    ? "text-primary"
                    : "text-steel"
                )}
              >
                {link.label}
              </Link>
            ))}
          </nav>
        </div>

        {/* Desktop CTA - Right - gap-4 = 16px */}
        <div className="hidden md:flex items-center gap-3 flex-shrink-0">
          {isPending ? (
            <div className="w-20 h-10 bg-secondary rounded animate-pulse" />
          ) : user ? (
            <>
              <Button variant="outline" size="sm" asChild className="border-border h-10 px-4">
                <Link to={dashboardPath}>
                  <LayoutDashboard className="h-4 w-4 mr-2" />
                  Dashboard
                </Link>
              </Button>
              <span className="text-[10px] font-bold text-steel/50 bg-secondary px-2 py-1 rounded border border-border/50 uppercase tracking-wider">
                {role}
              </span>
              <Button variant="ghost" size="sm" onClick={handleSignOut} className="text-steel hover:text-graphite h-10 px-4">
                <LogOut className="h-4 w-4 mr-2" />
                Sign Out
              </Button>
            </>
          ) : (
            <>
              <Button variant="ghost" size="sm" asChild className="text-steel hover:text-graphite h-10 px-4">
                <Link to="/login">Sign In</Link>
              </Button>
              <Button size="sm" onClick={handleRequestQuote} className="h-10 px-4">
                Request Quote
              </Button>
            </>
          )}
          {(isAdmin || role === "OPERATOR") ? (
            <Link
              to="/admin"
              className="text-[11px] font-semibold text-steel/40 hover:text-steel uppercase tracking-widest transition-colors px-1"
            >
              Admin
            </Link>
          ) : null}
        </div>

        {/* Mobile Menu */}
        <div className="md:hidden flex items-center gap-2">
          {/* Mobile Compact Search - Only when scrolled */}
          {isScrolledPast ? (
            <form onSubmit={handleSubmit} className="flex-1 max-w-[180px]">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-steel pointer-events-none" />
                <Input
                  type="search"
                  placeholder="Search..."
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  className="pl-9 pr-2 h-10 text-sm bg-secondary border-border rounded-lg"
                />
              </div>
            </form>
          ) : null}

          <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" aria-label="Toggle menu" className="text-steel h-10 w-10">
                {mobileMenuOpen ? (
                  <X className="h-5 w-5" />
                ) : (
                  <Menu className="h-5 w-5" />
                )}
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-[300px] sm:w-[350px] p-6">
              <div className="mt-2 mb-8">
                <MakibaLogo theme="light" />
              </div>
              <nav className="flex flex-col gap-6">
                {ROLE_NAV_LINKS[role].map((link) => (
                  <Link
                    key={link.href + link.label}
                    to={link.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className={cn(
                      "text-lg font-medium transition-colors hover:text-primary",
                      location.pathname === link.href
                        ? "text-primary"
                        : "text-steel"
                    )}
                  >
                    {link.label}
                  </Link>
                ))}

                <div className="border-t border-border pt-6 mt-2 space-y-4">
                  {user ? (
                    <>
                      <p className="text-sm text-steel">
                        Signed in as {user.email}
                      </p>
                      <Button asChild className="w-full h-12">
                        <Link to={dashboardPath} onClick={() => setMobileMenuOpen(false)}>
                          <LayoutDashboard className="h-4 w-4 mr-2" />
                          Dashboard
                        </Link>
                      </Button>
                      <Button variant="outline" className="w-full h-12 border-border" onClick={handleSignOut}>
                        <LogOut className="h-4 w-4 mr-2" />
                        Sign Out
                      </Button>
                    </>
                  ) : (
                    <>
                      <Button variant="outline" asChild className="w-full h-12 border-border">
                        <Link to="/login" onClick={() => setMobileMenuOpen(false)}>
                          Sign In
                        </Link>
                      </Button>
                      <Button
                        className="w-full h-12"
                        onClick={() => {
                          setMobileMenuOpen(false);
                          handleRequestQuote();
                        }}
                      >
                        Request Quote
                      </Button>
                    </>
                  )}
                </div>
              </nav>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
