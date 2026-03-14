import { Link } from "react-router-dom";
import { ShieldX, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Layout } from "@/components/layout/Layout";
import { useRole } from "@/hooks/use-role";

export default function AccessDenied() {
  const { role, defaultPath } = useRole();

  const roleLabel: Record<string, string> = {
    BUYER: "Buyer",
    SUPPLIER: "Supplier",
    OPERATOR: "Operator",
    ADMIN: "Admin",
  };

  return (
    <Layout hideSearch>
      <div className="min-h-[70vh] flex items-center justify-center px-8">
        <div className="max-w-md w-full text-center">
          <div className="inline-flex items-center justify-center h-20 w-20 rounded-2xl bg-red-50 border border-red-200 mb-6 mx-auto">
            <ShieldX className="h-10 w-10 text-red-500" />
          </div>
          <h1 className="font-display text-2xl font-bold text-graphite mb-3">
            Access Restricted
          </h1>
          <p className="text-steel leading-relaxed mb-2">
            You don't have permission to view this page.
          </p>
          <p className="text-sm text-steel/60 mb-8">
            You're signed in as a{" "}
            <span className="font-semibold text-steel">
              {roleLabel[role] || role}
            </span>
            . This page is only available to users with a different role.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Button asChild>
              <Link to={defaultPath}>
                Go to My Dashboard
              </Link>
            </Button>
            <Button variant="outline" asChild className="border-border">
              <Link to="/">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to Home
              </Link>
            </Button>
          </div>
          <p className="text-xs text-steel/40 mt-6">
            If you believe this is an error, contact your platform administrator.
          </p>
        </div>
      </div>
    </Layout>
  );
}
