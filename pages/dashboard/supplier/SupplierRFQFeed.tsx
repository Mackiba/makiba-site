import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { FileText, Building, Loader2, ChevronRight } from "lucide-react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Card, CardContent } from "@/components/ui/card";
import { api } from "@/lib/api";

interface RFQ {
  id: string;
  title: string;
  category: string;
  quantity: string;
  material: string;
  leadTime: string;
  status: string;
  createdAt: string;
  _count: { quotes: number };
  buyer: {
    id: string;
    name: string;
    buyerProfile?: {
      company: string;
      industry?: string;
    };
  };
}

export default function SupplierRFQFeed() {
  const [rfqs, setRfqs] = useState<RFQ[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchRFQs = async () => {
      try {
        const data = await api.get<RFQ[]>("/api/supplier/rfqs");
        setRfqs(data || []);
      } catch (err) {
        console.error("Failed to fetch RFQs:", err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchRFQs();
  }, []);

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  if (isLoading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-64">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="font-display text-2xl text-graphite">RFQ Feed</h1>
          <p className="text-muted-foreground">Browse open RFQs and submit your quotes</p>
        </div>

        {/* RFQ List */}
        {rfqs.length === 0 ? (
          <Card>
            <CardContent className="p-12 text-center">
              <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="font-semibold text-lg mb-2">No open RFQs</h3>
              <p className="text-muted-foreground">
                Check back later for new RFQ opportunities
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-3">
            {rfqs.map((rfq) => (
              <Link key={rfq.id} to={`/dashboard/supplier/rfqs/${rfq.id}`}>
                <Card className="hover:border-primary/50 transition-colors cursor-pointer">
                  <CardContent className="p-4 sm:p-6">
                    <div className="flex items-center justify-between gap-4">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-3 mb-2">
                          <h3 className="font-semibold truncate">{rfq.title}</h3>
                          <span
                            className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                              rfq.status === "SUBMITTED"
                                ? "bg-green-100 text-green-700"
                                : "bg-blue-100 text-blue-700"
                            }`}
                          >
                            {rfq.status === "SUBMITTED" ? "NEW" : rfq.status}
                          </span>
                        </div>

                        <div className="flex items-center gap-2 mb-2">
                          <Building className="h-4 w-4 text-muted-foreground" />
                          <span className="text-sm text-muted-foreground">
                            {rfq.buyer.buyerProfile?.company || "Buyer"}
                            {rfq.buyer.buyerProfile?.industry &&
                              ` • ${rfq.buyer.buyerProfile.industry}`}
                          </span>
                        </div>

                        <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground">
                          <span>{rfq.category}</span>
                          <span>Qty: {rfq.quantity}</span>
                          <span>{rfq.material}</span>
                          <span>Lead: {rfq.leadTime}</span>
                        </div>

                        <div className="flex items-center gap-4 mt-2 text-sm">
                          <span className="text-muted-foreground">
                            Posted {formatDate(rfq.createdAt)}
                          </span>
                          <span className="text-muted-foreground">
                            {rfq._count.quotes} quotes
                          </span>
                        </div>
                      </div>
                      <ChevronRight className="h-5 w-5 text-muted-foreground flex-shrink-0" />
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
