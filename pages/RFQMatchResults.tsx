import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import {
  CheckCircle2,
  Shield,
  MapPin,
  Clock,
  Package,
  Layers,
  Award,
  ChevronRight,
} from "lucide-react";
import { Layout } from "@/components/layout/Layout";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/api";
import { cn } from "@/lib/utils";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

interface MatchResultsResponse {
  rfq: {
    id: string;
    title: string;
    category: string;
    material: string;
    quantity: string;
    leadTime: string;
    matchingStatus: string;
    status: string;
    createdAt: string;
  };
  matchingStatus: string;
  matches: Array<{
    id: string;
    score: number;
    scoreCategory: string;
    matchReasons: string[];
    categoryScore: number;
    capabilityScore: number;
    materialScore: number;
    certificationScore: number;
    leadTimeScore: number;
    regionScore: number;
    moqScore: number;
    supplier: {
      company: string;
      region: string;
      verificationStatus: string;
      capabilities: string;
      certifications: string;
      typicalLeadTime: string | null;
      minimumOrderQty: string | null;
      manufacturingRegion: string | null;
    };
  }>;
  distributionCount: number;
}

// ---------------------------------------------------------------------------
// Analysis steps config
// ---------------------------------------------------------------------------

const ANALYSIS_STEPS = [
  { label: "Parsing RFQ requirements", delay: 0 },
  { label: "Comparing supplier capabilities", delay: 1500 },
  { label: "Calculating compatibility scores", delay: 3000 },
  { label: "Routing to best-fit manufacturers", delay: 4500 },
];

// ---------------------------------------------------------------------------
// Score helpers
// ---------------------------------------------------------------------------

function getScoreConfig(score: number) {
  if (score >= 85)
    return {
      label: "Priority",
      textColor: "text-emerald-700",
      bgColor: "bg-emerald-50 border-emerald-200",
      ringColor: "text-emerald-500",
      badgeColor: "bg-emerald-100 text-emerald-700 border-emerald-200",
    };
  if (score >= 75)
    return {
      label: "Strong",
      textColor: "text-blue-700",
      bgColor: "bg-blue-50 border-blue-200",
      ringColor: "text-blue-500",
      badgeColor: "bg-blue-100 text-blue-700 border-blue-200",
    };
  if (score >= 55)
    return {
      label: "Good",
      textColor: "text-amber-700",
      bgColor: "bg-amber-50 border-amber-200",
      ringColor: "text-amber-500",
      badgeColor: "bg-amber-100 text-amber-700 border-amber-200",
    };
  return {
    label: "Closest",
    textColor: "text-gray-600",
    bgColor: "bg-gray-50 border-gray-200",
    ringColor: "text-gray-400",
    badgeColor: "bg-gray-100 text-gray-600 border-gray-200",
  };
}

const SUPPLIER_LABELS = ["Manufacturer A", "Manufacturer B", "Manufacturer C"];

// ---------------------------------------------------------------------------
// FadeIn utility
// ---------------------------------------------------------------------------

function FadeIn({
  children,
  className,
  delay = 0,
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
}) {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setVisible(true), delay);
    return () => clearTimeout(t);
  }, [delay]);
  return (
    <div
      className={cn(
        "transition-all duration-500",
        visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4",
        className
      )}
    >
      {children}
    </div>
  );
}

// ---------------------------------------------------------------------------
// ScoreRing — SVG circle ring
// ---------------------------------------------------------------------------

function ScoreRing({ score }: { score: number }) {
  const config = getScoreConfig(score);
  const r = 20;
  const circumference = 2 * Math.PI * r;
  const offset = circumference - (score / 100) * circumference;

  return (
    <div className="relative flex items-center justify-center h-14 w-14 shrink-0">
      <svg
        className="absolute inset-0 -rotate-90"
        width="56"
        height="56"
        viewBox="0 0 56 56"
      >
        <circle
          cx="28"
          cy="28"
          r={r}
          fill="none"
          stroke="currentColor"
          strokeWidth="3"
          className="text-gray-100"
        />
        <circle
          cx="28"
          cy="28"
          r={r}
          fill="none"
          stroke="currentColor"
          strokeWidth="3"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          className={cn("transition-all duration-700", config.ringColor)}
        />
      </svg>
      <span
        className={cn("text-sm font-bold tabular-nums z-10", config.textColor)}
      >
        {Math.round(score)}
      </span>
    </div>
  );
}

// ---------------------------------------------------------------------------
// ScoreBar
// ---------------------------------------------------------------------------

// Max values per dimension (weights): category=25, capability=20, material=15, cert=15, leadtime=10, region=10, moq=5
const SCORE_MAX: Record<string, number> = {
  Category: 25,
  Capability: 20,
  Material: 15,
  Certs: 15,
  "Lead Time": 10,
  Region: 10,
  MOQ: 5,
};

function ScoreBar({ label, value }: { label: string; value: number }) {
  const max = SCORE_MAX[label] ?? 25;
  const pct = Math.min(100, Math.round((value / max) * 100));
  const color =
    pct >= 90
      ? "bg-emerald-500"
      : pct >= 65
      ? "bg-blue-500"
      : pct >= 40
      ? "bg-amber-500"
      : "bg-gray-300";

  return (
    <div className="flex items-center gap-2">
      <span className="text-xs text-muted-foreground w-16 shrink-0 truncate">
        {label}
      </span>
      <div className="flex-1 h-1.5 bg-secondary rounded-full overflow-hidden">
        <div
          className={cn("h-full rounded-full transition-all duration-700", color)}
          style={{ width: `${pct}%` }}
        />
      </div>
      <span className="text-xs font-medium w-7 text-right tabular-nums">
        {Math.round(value)}/{max}
      </span>
    </div>
  );
}

// ---------------------------------------------------------------------------
// AnalyzingScreen — shown while matchingStatus === "PENDING"
// ---------------------------------------------------------------------------

function AnalyzingScreen({
  rfq,
}: {
  rfq: MatchResultsResponse["rfq"] | undefined;
}) {
  const [completedSteps, setCompletedSteps] = useState<number[]>([]);
  const [activeStep, setActiveStep] = useState(0);

  useEffect(() => {
    const timers: ReturnType<typeof setTimeout>[] = [];

    ANALYSIS_STEPS.forEach((step, i) => {
      // Activate step at its delay
      const activateTimer = setTimeout(() => {
        setActiveStep(i);
      }, step.delay);
      timers.push(activateTimer);

      // Mark complete just before next step (or 6s for last)
      const nextDelay =
        i < ANALYSIS_STEPS.length - 1
          ? ANALYSIS_STEPS[i + 1].delay - 200
          : 6000;
      const completeTimer = setTimeout(() => {
        setCompletedSteps((prev) => [...prev, i]);
      }, nextDelay);
      timers.push(completeTimer);
    });

    return () => timers.forEach(clearTimeout);
  }, []);

  return (
    <div className="min-h-screen bg-background">
      {/* Dark hero section */}
      <div className="bg-graphite text-white py-16 px-4">
        <div className="max-w-3xl mx-auto text-center">
          <FadeIn delay={0}>
            <div className="inline-flex items-center gap-2 text-xs font-medium tracking-widest uppercase text-white/50 mb-6">
              <span className="h-px w-6 bg-white/30" />
              AI Matching Engine
              <span className="h-px w-6 bg-white/30" />
            </div>
            <h1 className="font-display text-3xl md:text-4xl text-white mb-3">
              Analyzing your RFQ
            </h1>
            <p className="text-white/60 text-base max-w-md mx-auto">
              Reviewing your requirements against verified U.S. manufacturers.
            </p>
          </FadeIn>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-3xl mx-auto px-4 py-12">
        <div className="grid md:grid-cols-2 gap-8 items-start">
          {/* Steps */}
          <FadeIn delay={200}>
            <div className="bg-white rounded-2xl border border-border shadow-sm p-6 space-y-1">
              <p className="text-xs font-semibold tracking-wider uppercase text-muted-foreground mb-5">
                Analysis in progress
              </p>
              {ANALYSIS_STEPS.map((step, i) => {
                const isDone = completedSteps.includes(i);
                const isActive = activeStep === i && !isDone;
                const isPending = i > activeStep;
                return (
                  <div
                    key={i}
                    className={cn(
                      "flex items-center gap-3 py-2.5 px-3 rounded-lg transition-all duration-400",
                      isActive && "bg-primary/5",
                      isDone && "opacity-70"
                    )}
                  >
                    {/* Icon */}
                    <div className="h-5 w-5 shrink-0 flex items-center justify-center">
                      {isDone ? (
                        <CheckCircle2 className="h-4.5 w-4.5 text-emerald-500" />
                      ) : isActive ? (
                        <span className="relative flex h-3 w-3">
                          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-60" />
                          <span className="relative inline-flex rounded-full h-3 w-3 bg-primary" />
                        </span>
                      ) : (
                        <span
                          className={cn(
                            "h-3 w-3 rounded-full border-2",
                            isPending ? "border-border" : "border-primary"
                          )}
                        />
                      )}
                    </div>
                    <span
                      className={cn(
                        "text-sm transition-colors duration-300",
                        isDone && "text-muted-foreground",
                        isActive && "text-foreground font-medium",
                        isPending && "text-muted-foreground/60"
                      )}
                    >
                      {step.label}
                    </span>
                  </div>
                );
              })}
            </div>
          </FadeIn>

          {/* RFQ Summary */}
          {rfq && (
            <FadeIn delay={400}>
              <div className="bg-white rounded-2xl border border-border shadow-sm p-6">
                <p className="text-xs font-semibold tracking-wider uppercase text-muted-foreground mb-5">
                  Your RFQ summary
                </p>
                <div className="space-y-4">
                  <div className="flex items-start gap-3">
                    <div className="h-8 w-8 rounded-lg bg-secondary flex items-center justify-center shrink-0">
                      <Layers className="h-4 w-4 text-muted-foreground" />
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Category</p>
                      <p className="text-sm font-medium">{rfq.category}</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <div className="h-8 w-8 rounded-lg bg-secondary flex items-center justify-center shrink-0">
                      <Package className="h-4 w-4 text-muted-foreground" />
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Material</p>
                      <p className="text-sm font-medium">{rfq.material}</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <div className="h-8 w-8 rounded-lg bg-secondary flex items-center justify-center shrink-0">
                      <Package className="h-4 w-4 text-muted-foreground" />
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Quantity</p>
                      <p className="text-sm font-medium">{rfq.quantity}</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <div className="h-8 w-8 rounded-lg bg-secondary flex items-center justify-center shrink-0">
                      <Clock className="h-4 w-4 text-muted-foreground" />
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Lead Time</p>
                      <p className="text-sm font-medium">{rfq.leadTime}</p>
                    </div>
                  </div>
                </div>
              </div>
            </FadeIn>
          )}
        </div>

        {/* Footer note */}
        <FadeIn delay={600}>
          <p className="text-center text-sm text-muted-foreground mt-8">
            This usually takes 10–30 seconds. This page will update automatically.
          </p>
        </FadeIn>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// MatchCard
// ---------------------------------------------------------------------------

function MatchCard({
  match,
  index,
}: {
  match: MatchResultsResponse["matches"][number];
  index: number;
}) {
  const config = getScoreConfig(match.score);
  const isVerified = match.supplier.verificationStatus === "verified";
  const supplierLabel = SUPPLIER_LABELS[index] ?? `Manufacturer ${index + 1}`;
  const rankLabels = ["#1", "#2", "#3"];
  const rank = rankLabels[index] ?? `#${index + 1}`;

  const scoreBreakdown = [
    { label: "Category", value: match.categoryScore },
    { label: "Capability", value: match.capabilityScore },
    { label: "Material", value: match.materialScore },
    { label: "Certs", value: match.certificationScore },
    { label: "Lead Time", value: match.leadTimeScore },
    { label: "Region", value: match.regionScore },
    { label: "MOQ", value: match.moqScore },
  ];

  return (
    <FadeIn delay={index * 120}>
      <div
        className={cn(
          "bg-white rounded-2xl border transition-all duration-300 hover:shadow-md overflow-hidden",
          index === 0 ? "border-emerald-200" : "border-border hover:border-primary/30"
        )}
      >
        {/* Top bar */}
        <div
          className={cn(
            "flex items-center justify-between px-5 py-3 border-b",
            config.bgColor
          )}
        >
          <div className="flex items-center gap-2">
            <span className="text-sm font-bold text-foreground/60">{rank}</span>
            <span
              className={cn(
                "inline-flex items-center gap-1 text-xs px-2.5 py-0.5 rounded-full font-semibold border",
                config.badgeColor
              )}
            >
              {config.label}
            </span>
          </div>
          {isVerified && (
            <span className="inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200 font-medium">
              <Shield className="h-3 w-3" />
              Verified
            </span>
          )}
        </div>

        {/* Body */}
        <div className="px-5 py-4">
          <div className="flex items-start gap-4 mb-4">
            <ScoreRing score={match.score} />
            <div className="flex-1 min-w-0">
              <h3 className="font-semibold text-foreground leading-snug">
                {supplierLabel}
              </h3>
              <div className="flex items-center gap-1.5 text-sm text-muted-foreground mt-0.5">
                <MapPin className="h-3.5 w-3.5 shrink-0" />
                <span>{match.supplier.region || "United States"}</span>
              </div>
              {match.supplier.capabilities && (
                <p className="text-xs text-muted-foreground mt-1.5 line-clamp-2">
                  {match.supplier.capabilities.slice(0, 80)}
                  {match.supplier.capabilities.length > 80 ? "..." : ""}
                </p>
              )}
            </div>
          </div>

          {/* Supplier details row */}
          <div className="flex flex-wrap gap-x-4 gap-y-1.5 mb-4 text-xs text-muted-foreground">
            {match.supplier.typicalLeadTime && (
              <div className="flex items-center gap-1">
                <Clock className="h-3 w-3 shrink-0" />
                <span>{match.supplier.typicalLeadTime}</span>
              </div>
            )}
            {match.supplier.minimumOrderQty && (
              <div className="flex items-center gap-1">
                <Package className="h-3 w-3 shrink-0" />
                <span>MOQ: {match.supplier.minimumOrderQty}</span>
              </div>
            )}
            {match.supplier.manufacturingRegion && (
              <div className="flex items-center gap-1">
                <MapPin className="h-3 w-3 shrink-0" />
                <span>{match.supplier.manufacturingRegion}</span>
              </div>
            )}
          </div>

          {/* Match reasons */}
          {match.matchReasons.length > 0 && (
            <div className="mb-4">
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">
                Why it matched
              </p>
              <div className="flex flex-wrap gap-1.5">
                {match.matchReasons.map((reason, i) => (
                  <span
                    key={i}
                    className="inline-flex items-center gap-1 text-xs bg-primary/5 text-primary border border-primary/15 px-2 py-0.5 rounded-full"
                  >
                    <CheckCircle2 className="h-3 w-3 shrink-0" />
                    {reason}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Score breakdown */}
          <div className="bg-secondary/40 rounded-xl p-3 space-y-1.5">
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">
              Score breakdown
            </p>
            {scoreBreakdown.map((s) => (
              <ScoreBar key={s.label} label={s.label} value={s.value} />
            ))}
          </div>
        </div>
      </div>
    </FadeIn>
  );
}

// ---------------------------------------------------------------------------
// NoMatchState
// ---------------------------------------------------------------------------

function NoMatchState() {
  return (
    <div className="min-h-screen bg-background">
      <div className="bg-graphite text-white py-16 px-4">
        <div className="max-w-3xl mx-auto text-center">
          <FadeIn delay={0}>
            <div className="h-16 w-16 rounded-full bg-white/10 flex items-center justify-center mx-auto mb-6">
              <Award className="h-8 w-8 text-white/60" />
            </div>
            <h1 className="font-display text-3xl md:text-4xl text-white mb-3">
              No Suppliers Matched Yet
            </h1>
            <p className="text-white/60 text-base max-w-md mx-auto">
              Our network is growing. Submit your details and we'll notify you
              when matching suppliers join.
            </p>
          </FadeIn>
        </div>
      </div>
      <div className="max-w-3xl mx-auto px-4 py-12 text-center">
        <FadeIn delay={200}>
          <Button asChild variant="outline" size="lg" className="h-12 px-8">
            <Link to="/rfq">Submit a New RFQ</Link>
          </Button>
        </FadeIn>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// ResultsState
// ---------------------------------------------------------------------------

function ResultsState({ data }: { data: MatchResultsResponse }) {
  const { rfq, matches, distributionCount } = data;
  const topMatches = matches.slice(0, 3);
  const isFallback = topMatches.length > 0 && topMatches[0].score < 75;

  return (
    <div className="min-h-screen bg-background">
      {/* Dark hero */}
      <div className="bg-graphite text-white py-14 px-4">
        <div className="max-w-3xl mx-auto">
          <FadeIn delay={0}>
            <div className="inline-flex items-center gap-2 text-xs font-medium tracking-widest uppercase text-white/50 mb-5">
              <span className="h-px w-6 bg-white/30" />
              Match Results
              <span className="h-px w-6 bg-white/30" />
            </div>
            <h1 className="font-display text-3xl md:text-4xl text-white mb-2">
              {isFallback ? "Closest Matches in Our Network" : "Top Supplier Matches Found"}
            </h1>
            <p className="text-white/60 text-base max-w-xl mb-6">
              {isFallback
                ? "These suppliers are the closest fit to your requirements in our current network."
                : "Matched based on capability, material compatibility, and lead time fit."}
            </p>

            {/* RFQ pills */}
            <div className="flex flex-wrap gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs bg-white/10 text-white/80 px-3 py-1 rounded-full border border-white/15">
                <Layers className="h-3 w-3" />
                {rfq.category}
              </span>
              <span className="inline-flex items-center gap-1.5 text-xs bg-white/10 text-white/80 px-3 py-1 rounded-full border border-white/15">
                <Package className="h-3 w-3" />
                {rfq.material}
              </span>
              <span className="inline-flex items-center gap-1.5 text-xs bg-white/10 text-white/80 px-3 py-1 rounded-full border border-white/15">
                <Package className="h-3 w-3" />
                {rfq.quantity}
              </span>
              <span className="inline-flex items-center gap-1.5 text-xs bg-white/10 text-white/80 px-3 py-1 rounded-full border border-white/15">
                <Clock className="h-3 w-3" />
                {rfq.leadTime}
              </span>
            </div>
          </FadeIn>
        </div>
      </div>

      <div className="max-w-3xl mx-auto px-4 py-10 space-y-6">
        {/* Distribution badge */}
        {distributionCount > 0 && (
          <FadeIn delay={100}>
            <div className="flex items-center gap-2 p-3 rounded-xl bg-emerald-50 border border-emerald-200">
              <Shield className="h-4 w-4 text-emerald-600 shrink-0" />
              <p className="text-sm text-emerald-700 font-medium">
                RFQ distributed to {distributionCount} verified supplier
                {distributionCount !== 1 ? "s" : ""}
              </p>
            </div>
          </FadeIn>
        )}

        {/* Match cards */}
        <div className="space-y-4">
          {topMatches.map((match, i) => (
            <MatchCard key={match.id} match={match} index={i} />
          ))}
        </div>

        {/* CTA section */}
        <FadeIn delay={topMatches.length * 120 + 200}>
          <div className="bg-white rounded-2xl border border-border p-6 md:p-8 text-center">
            <div className="h-12 w-12 rounded-xl bg-primary/10 flex items-center justify-center mx-auto mb-4">
              <Shield className="h-6 w-6 text-primary" />
            </div>
            <h2 className="font-display text-xl text-foreground mb-2">
              Ready to contact these suppliers?
            </h2>
            <p className="text-muted-foreground text-sm mb-6 max-w-sm mx-auto">
              Create a free account to contact these suppliers and receive
              competitive quotes directly.
            </p>
            <Button asChild size="lg" className="h-12 px-8 w-full sm:w-auto">
              <Link to="/login">
                Sign Up to Contact Suppliers
                <ChevronRight className="h-4 w-4 ml-1" />
              </Link>
            </Button>
            <p className="text-xs text-muted-foreground mt-4">
              Already have an account?{" "}
              <Link
                to="/login"
                className="text-primary underline hover:no-underline"
              >
                Sign in
              </Link>
            </p>
          </div>
        </FadeIn>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Main page
// ---------------------------------------------------------------------------

export default function RFQMatchResults() {
  const { rfqId } = useParams<{ rfqId: string }>();

  const { data, isLoading, isError } = useQuery({
    queryKey: ["rfq-match-results", rfqId],
    queryFn: () => api.get<MatchResultsResponse>(`/api/rfq/${rfqId}/matches`),
    refetchInterval: (query) => {
      const status = query.state.data?.matchingStatus;
      return status === "PENDING" ? 3000 : false;
    },
    enabled: Boolean(rfqId),
  });

  const matchingStatus = data?.matchingStatus;

  if (isLoading || !data) {
    return (
      <Layout hideSearch>
        <AnalyzingScreen rfq={undefined} />
      </Layout>
    );
  }

  if (isError) {
    return (
      <Layout hideSearch>
        <div className="min-h-screen flex items-center justify-center bg-background">
          <div className="text-center max-w-sm px-4">
            <h2 className="font-display text-xl text-foreground mb-2">
              Unable to load results
            </h2>
            <p className="text-muted-foreground text-sm mb-6">
              Something went wrong while loading your match results. Please try
              again.
            </p>
            <Button asChild variant="outline">
              <Link to="/rfq">Back to RFQ Form</Link>
            </Button>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout hideSearch>
      {matchingStatus === "PENDING" ? (
        <AnalyzingScreen rfq={data.rfq} />
      ) : matchingStatus === "NO_MATCH" ? (
        <NoMatchState />
      ) : (
        <ResultsState data={data} />
      )}
    </Layout>
  );
}
