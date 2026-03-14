import { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { Search, FileText, Building2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useSearch } from "@/hooks/use-search";
import { useScrollState } from "@/hooks/use-scroll-state";

const categories = [
  { id: "cnc-machining", label: "CNC Machining" },
  { id: "sheet-metal", label: "Sheet Metal" },
  { id: "electronics-assembly", label: "Electronics Assembly" },
  { id: "industrial-enclosures", label: "Industrial Enclosures" },
  { id: "fasteners", label: "Fasteners" },
  { id: "testing-inspection", label: "Testing & Inspection" },
];

interface LargeSearchBarProps {
  onCategoryClick?: (categoryId: string) => void;
}

/**
 * Large search bar displayed below the header in the hero section.
 * This search bar scrolls with the page content (NOT fixed/sticky).
 * When scrolled past, the compact search appears in the header.
 */
export function LargeSearchBar({ onCategoryClick }: LargeSearchBarProps) {
  const { query, setQuery, handleSubmit, handleSearch } = useSearch();
  const { setSearchBarRef } = useScrollState();
  const searchBarRef = useRef<HTMLDivElement>(null);

  // Register this search bar with the scroll context
  useEffect(() => {
    if (searchBarRef.current) {
      setSearchBarRef(searchBarRef);
    }
  }, [setSearchBarRef]);

  const handleCategoryClick = (categoryId: string) => {
    if (onCategoryClick) {
      onCategoryClick(categoryId);
    } else {
      handleSearch(`category:${categoryId}`);
    }
  };

  return (
    <div ref={searchBarRef} className="w-full bg-surface-hero border-b border-border">
      {/* py-6 = 24px (8pt system) */}
      <div className="container mx-auto px-8 py-6">
        {/* Main Search */}
        <form onSubmit={handleSubmit} className="max-w-4xl mx-auto">
          {/* gap-4 = 16px */}
          <div className="relative flex items-center gap-4">
            <div className="relative flex-1 search-prominent rounded-lg">
              {/* left-4 = 16px */}
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-steel pointer-events-none" />
              {/* h-12 = 48px (8pt system for inputs) */}
              <Input
                type="search"
                placeholder="Search products, manufacturing services, or suppliers..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="pl-12 pr-4 h-12 text-base bg-transparent border-0 focus-visible:ring-0 focus-visible:ring-offset-0 placeholder:text-iron"
              />
            </div>
            {/* h-12 = 48px, px-8 = 32px */}
            <Button type="submit" size="lg" className="h-12 px-8 text-base font-medium rounded-lg shadow-md">
              Search
            </Button>
          </div>
        </form>

        {/* Quick Actions - mt-4 = 16px */}
        <div className="max-w-4xl mx-auto mt-4 flex flex-wrap items-center justify-center gap-4">
          <Link
            to="/rfq"
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-primary hover:text-primary/80 hover:bg-white rounded-lg transition-colors"
          >
            <FileText className="h-4 w-4" />
            Request a Quote
          </Link>
          <span className="text-slate">|</span>
          <Link
            to="/suppliers"
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-primary hover:text-primary/80 hover:bg-white rounded-lg transition-colors"
          >
            <Building2 className="h-4 w-4" />
            Browse Suppliers
          </Link>
        </div>

        {/* Category Chips - mt-4 = 16px, gap-2 = 8px */}
        <div className="max-w-4xl mx-auto mt-4 flex flex-wrap items-center justify-center gap-2">
          {categories.map((category) => (
            <Link
              key={category.id}
              to={`/marketplace?category=${category.id}`}
              className="px-4 py-2 text-sm font-medium text-steel bg-white border border-border hover:bg-primary hover:text-white hover:border-primary rounded-full transition-colors"
            >
              {category.label}
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
