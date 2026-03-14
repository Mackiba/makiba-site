import { useState, useEffect, useCallback, createContext, useContext, ReactNode, RefObject } from "react";

interface ScrollContextValue {
  isScrolledPast: boolean;
  searchBarRef: RefObject<HTMLDivElement> | null;
  setSearchBarRef: (ref: RefObject<HTMLDivElement>) => void;
}

const ScrollContext = createContext<ScrollContextValue | null>(null);

interface ScrollProviderProps {
  children: ReactNode;
}

/**
 * Provider that tracks scroll position to determine when to show compact header search.
 * Sets isScrolledPast to true when user scrolls past the main search bar.
 */
export function ScrollProvider({ children }: ScrollProviderProps) {
  const [isScrolledPast, setIsScrolledPast] = useState<boolean>(false);
  const [searchBarRef, setSearchBarRefState] = useState<RefObject<HTMLDivElement> | null>(null);

  const setSearchBarRef = useCallback((ref: RefObject<HTMLDivElement>) => {
    setSearchBarRefState(ref);
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      if (searchBarRef?.current) {
        const rect = searchBarRef.current.getBoundingClientRect();
        // The search bar has scrolled past when its bottom edge is above the viewport
        // Adding some buffer (e.g., 64px for header height) for smoother transition
        const isPast = rect.bottom < 64;
        setIsScrolledPast(isPast);
      } else {
        // Fallback: use a fixed scroll threshold if no ref is available
        setIsScrolledPast(window.scrollY > 200);
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll(); // Check initial state

    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, [searchBarRef]);

  return (
    <ScrollContext.Provider value={{ isScrolledPast, searchBarRef, setSearchBarRef }}>
      {children}
    </ScrollContext.Provider>
  );
}

export function useScrollState() {
  const context = useContext(ScrollContext);
  if (!context) {
    throw new Error("useScrollState must be used within a ScrollProvider");
  }
  return context;
}
