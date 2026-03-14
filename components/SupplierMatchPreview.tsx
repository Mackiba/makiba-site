import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { MapPin, Clock, ChevronRight, CheckCircle2, CalendarClock, Send, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

type CapacityStatus = "available" | "limited" | "booked";

interface SupplierCard {
  name: string;
  state: string;
  score: number;
  capabilities: string[];
  leadTime: string;
  capacity: CapacityStatus;
  nextSlot?: string;
}

interface SupplierMatchPreviewProps {
  rfqDraftPath: string;
  className?: string;
}

// ---------------------------------------------------------------------------
// Placeholder supplier data
// ---------------------------------------------------------------------------

const PLACEHOLDER_SUPPLIERS: SupplierCard[] = [
  {
    name: "Apex CNC Technologies",
    state: "Michigan",
    score: 94,
    capabilities: ["CNC Machining", "Aluminum", "Aerospace"],
    leadTime: "10–14 days",
    capacity: "available",
    nextSlot: "This week",
  },
  {
    name: "Northwest Precision Mfg.",
    state: "Washington",
    score: 89,
    capabilities: ["CNC Machining", "Stainless Steel", "Tight Tolerances"],
    leadTime: "14–21 days",
    capacity: "limited",
    nextSlot: "~2 weeks",
  },
  {
    name: "AeroStructures Precision",
    state: "California",
    score: 85,
    capabilities: ["CNC Machining", "Aluminum", "AS9100 Certified"],
    leadTime: "10–14 days",
    capacity: "available",
    nextSlot: "This week",
  },
  {
    name: "Midwest Metal Fabricators",
    state: "Ohio",
    score: 78,
    capabilities: ["Sheet Metal", "Welding", "Powder Coating"],
    leadTime: "7–10 days",
    capacity: "limited",
    nextSlot: "~1 week",
  },
  {
    name: "Great Lakes Steel Works",
    state: "Illinois",
    score: 71,
    capabilities: ["Welding", "Steel Fabrication", "Custom Parts"],
    leadTime: "14–18 days",
    capacity: "booked",
    nextSlot: "~5 weeks",
  },
];

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function scoreColor(score: number) {
  if (score >= 85) return "text-emerald-600 bg-emerald-50 border-emerald-200";
  if (score >= 75) return "text-blue-600 bg-blue-50 border-blue-200";
  return "text-amber-600 bg-amber-50 border-amber-200";
}

const CAPACITY_CONFIG: Record<
  CapacityStatus,
  { label: string; pillClass: string; dotClass: string; cardAccent: string }
> = {
  available: {
    label: "Available Now",
    pillClass: "text-emerald-700 bg-emerald-50 border-emerald-200",
    dotClass: "bg-emerald-500",
    cardAccent: "border-l-emerald-400",
  },
  limited: {
    label: "Limited Capacity",
    pillClass: "text-amber-700 bg-amber-50 border-amber-200",
    dotClass: "bg-amber-400",
    cardAccent: "border-l-amber-400",
  },
  booked: {
    label: "Fully Booked",
    pillClass: "text-rose-600 bg-rose-50 border-rose-200",
    dotClass: "bg-rose-500",
    cardAccent: "border-l-rose-400",
  },
};

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export function SupplierMatchPreview({
  rfqDraftPath,
  className,
}: SupplierMatchPreviewProps) {
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const t = setTimeout(() => setLoading(false), 1000);
    return () => clearTimeout(t);
  }, []);

  return (
    <div className={cn("mt-6", className)}>
      {loading ? (
        <div className="flex items-center justify-center gap-3 py-10 text-steel">
          <span className="relative flex h-3 w-3">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-60" />
            <span className="relative inline-flex rounded-full h-3 w-3 bg-primary" />
          </span>
          <span className="text-sm font-medium">Analyzing manufacturing request…</span>
        </div>
      ) : (
        <>
          {/* Header */}
          <div className="mb-5">
            <div className="flex items-start justify-between gap-4 mb-1">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0 mt-0.5" />
                <h3 className="text-base font-semibold text-graphite leading-snug">
                  Top matched suppliers for your request
                </h3>
              </div>
              <span className="shrink-0 text-[11px] font-medium text-emerald-600 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-full whitespace-nowrap">
                {PLACEHOLDER_SUPPLIERS.length} suppliers found
              </span>
            </div>
            <p className="text-xs text-steel/60 pl-6">
              Makiba identified manufacturers compatible with your requirements.
            </p>
          </div>

          {/* AI Price Estimate */}
          <div className="mb-5 bg-gradient-to-br from-blue-50 to-indigo-50/60 border border-blue-200/60 rounded-xl p-4">
            <div className="flex items-start justify-between gap-3 mb-2">
              <div className="flex items-center gap-2">
                <div className="h-7 w-7 rounded-lg bg-primary/10 border border-primary/20 flex items-center justify-center">
                  <Sparkles className="h-3.5 w-3.5 text-primary" />
                </div>
                <span className="text-sm font-semibold text-graphite">AI Price Estimate</span>
              </div>
              <span className="text-[11px] font-medium text-amber-700 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-full">
                Medium Confidence
              </span>
            </div>
            <div className="flex items-baseline gap-2 mb-1.5">
              <span className="font-display text-2xl font-bold text-graphite">$8.20 – $10.50</span>
              <span className="text-sm text-steel">per part</span>
            </div>
            <p className="text-[11px] text-steel/60 leading-relaxed">
              Prediction based on similar RFQs and supplier capabilities in your region.
            </p>
          </div>

          {/* Cards */}
          <div className="flex flex-col gap-2.5">
            {PLACEHOLDER_SUPPLIERS.map((s, i) => {
              const cap = CAPACITY_CONFIG[s.capacity];
              const isBooked = s.capacity === "booked";

              return (
                <div
                  key={s.name}
                  className={cn(
                    "bg-white rounded-xl border-l-4 border border-border px-4 py-4 flex gap-4 opacity-0 animate-fade-in transition-all duration-150",
                    cap.cardAccent,
                    isBooked
                      ? "opacity-60"
                      : "hover:shadow-sm hover:border-primary/20"
                  )}
                  style={{ animationDelay: `${i * 60}ms` }}
                >
                  {/* Score badge */}
                  <div
                    className={cn(
                      "shrink-0 flex flex-col items-center justify-center w-12 h-12 rounded-lg border font-display text-lg font-bold",
                      scoreColor(s.score)
                    )}
                  >
                    {s.score}
                    <span className="text-[10px] font-normal leading-none">%</span>
                  </div>

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    {/* Name + location */}
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 mb-2">
                      <span className="text-sm font-semibold text-graphite">
                        {s.name}
                      </span>
                      <span className="flex items-center gap-1 text-xs text-steel/60">
                        <MapPin className="h-3 w-3 shrink-0" />
                        {s.state}
                      </span>
                    </div>

                    {/* Capabilities */}
                    <div className="flex flex-wrap gap-1 mb-2.5">
                      {s.capabilities.map((cap) => (
                        <span
                          key={cap}
                          className="text-[10px] px-2 py-0.5 rounded-full bg-secondary border border-border text-steel/80"
                        >
                          {cap}
                        </span>
                      ))}
                    </div>

                    {/* Capacity block */}
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
                      {/* Status pill with dot */}
                      <span
                        className={cn(
                          "inline-flex items-center gap-1.5 text-[11px] font-semibold px-2.5 py-1 rounded-full border",
                          cap.pillClass
                        )}
                      >
                        <span className={cn("h-2 w-2 rounded-full shrink-0", cap.dotClass)} />
                        {cap.label}
                      </span>

                      {/* Lead time */}
                      <span className="flex items-center gap-1 text-[11px] text-steel/60">
                        <Clock className="h-3 w-3 shrink-0" />
                        Lead time: {s.leadTime}
                      </span>

                      {/* Next available slot */}
                      {s.nextSlot && (
                        <span className="inline-flex items-center gap-1 text-[11px] text-steel/50">
                          <CalendarClock className="h-3 w-3 shrink-0" />
                          Next available: {s.nextSlot}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* CTA */}
                  <div className="shrink-0 hidden sm:flex items-start pt-0.5">
                    <Button
                      asChild
                      size="sm"
                      variant={isBooked ? "outline" : "outline"}
                      disabled={isBooked}
                      className={cn(
                        "h-8 px-3 text-xs border-border",
                        !isBooked && "hover:border-primary hover:text-primary"
                      )}
                    >
                      <Link to={isBooked ? "#" : rfqDraftPath}>
                        Request Quote
                        <ChevronRight className="h-3 w-3 ml-1" />
                      </Link>
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Footer CTAs */}
          <div className="mt-5 flex flex-col sm:flex-row gap-2.5">
            <Button asChild size="sm" className="flex-1 h-9 text-xs gap-1.5 font-semibold">
              <Link to={rfqDraftPath}>
                <ChevronRight className="h-3.5 w-3.5" />
                Continue with RFQ Draft
              </Link>
            </Button>
            <Button
              asChild
              size="sm"
              variant="outline"
              className="flex-1 h-9 text-xs gap-1.5 border-border hover:border-primary hover:text-primary"
            >
              <Link to={rfqDraftPath}>
                <Send className="h-3.5 w-3.5" />
                Send RFQ to Top 3 Suppliers
              </Link>
            </Button>
          </div>
          <p className="mt-2.5 text-center text-[10px] text-steel/40">
            Scores based on capabilities, certifications &amp; lead time
          </p>
        </>
      )}
    </div>
  );
}
