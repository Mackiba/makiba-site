import { Navigate } from "react-router-dom";
import { useRole, ROLE_DEFAULT_PATH } from "@/hooks/use-role";
import { Loader2 } from "lucide-react";

export function GuestRoute({ children }: { children: React.ReactNode }) {
  const { user, isPending, role } = useRole();

  if (isPending) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (user) {
    return <Navigate to={ROLE_DEFAULT_PATH[role] || "/"} replace />;
  }

  return <>{children}</>;
}
