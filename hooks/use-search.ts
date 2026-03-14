import { useState, useCallback, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";

/**
 * Shared search state hook for syncing search between multiple search inputs.
 * Used for Alibaba-style search UX where large and compact search inputs share state.
 */
export function useSearch() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [query, setQuery] = useState<string>("");

  // Sync query from URL on mount and when URL changes
  useEffect(() => {
    const urlQuery = searchParams.get("query") || "";
    setQuery(urlQuery);
  }, [searchParams]);

  const handleSearch = useCallback((searchQuery: string) => {
    const trimmed = searchQuery.trim();
    if (trimmed) {
      navigate(`/search?q=${encodeURIComponent(trimmed)}`);
    } else {
      navigate("/search?q=");
    }
  }, [navigate]);

  const handleSubmit = useCallback((e: React.FormEvent) => {
    e.preventDefault();
    handleSearch(query);
  }, [query, handleSearch]);

  return {
    query,
    setQuery,
    handleSearch,
    handleSubmit,
  };
}
