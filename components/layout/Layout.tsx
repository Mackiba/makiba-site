import { ReactNode } from "react";
import { Header } from "./Header";
import { Footer } from "./Footer";
import { LargeSearchBar } from "./LargeSearchBar";
import { ScrollProvider } from "@/hooks/use-scroll-state";

interface LayoutProps {
  children: ReactNode;
  /** Hide the large search bar (e.g., on pages where search is not needed) */
  hideSearch?: boolean;
}

export function Layout({ children, hideSearch = false }: LayoutProps) {
  return (
    <ScrollProvider>
      <div className="flex min-h-screen flex-col">
        <Header />
        {!hideSearch ? <LargeSearchBar /> : null}
        <main className="flex-1">{children}</main>
        <Footer />
      </div>
    </ScrollProvider>
  );
}
