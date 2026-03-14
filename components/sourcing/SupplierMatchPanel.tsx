import { MatchResult, SupplierMatch, MatchTier } from "@/lib/matching-engine";
import { Sparkles, Shield, ShieldCheck, Clock, MapPin, TrendingUp, AlertCircle, Check, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Link } from "react-router-dom";

interface SupplierMatchPanelProps {
  result: MatchResult;
  compact?: boolean;           // compact mode for sidebars
  showPriceEstimate?: boolean;
  onStartRFQ?: (supplierIds: string[]) => void;
  className?: string;
}

// Tier badge
const TIER_CONFIG: Record<MatchTier, { label: string; bg: string; text: string; border: string }> = {
  top:      { label: "Top Match",    bg: "bg-emerald-50", text: "text-emerald-700", border: "border-emerald-200" },
  strong:   { label: "Strong Match", bg: "bg-blue-50",    text: "text-blue-700",    border: "border-blue-200" },
  possible: { label: "Match",        bg: "bg-amber-50",   text: "text-amber-700",   border: "border-amber-200" },
};

function ScoreBar({ score, tier }: { score: number; tier: MatchTier }) {
  const color = tier === "top" ? "bg-emerald-500" : tier === "strong" ? "bg-blue-500" : "bg-amber-500";
  return (
    <div className="flex items-center gap-2">
      <div className="flex-1 h-1.5 bg-secondary rounded-full overflow-hidden">
        <div className={cn("h-full rounded-full transition-all duration-500", color)} style={{ width: `${score}%` }} />
      </div>
      <span className={cn("text-xs font-bold w-8 text-right",
        tier === "top" ? "text-emerald-600" : tier === "strong" ? "text-blue-600" : "text-amber-600"
      )}>{score}%</span>
    </div>
  );
}

function VerificationBadge({ status }: { status: string }) {
  if (status === "preferred") return (
    <span className="inline-flex items-center gap-1 text-[10px] font-bold bg-violet-50 text-violet-700 border border-violet-200 px-1.5 py-0.5 rounded-full">
      <Star className="h-2.5 w-2.5" /> Preferred
    </span>
  );
  if (status === "verified") return (
    <span className="inline-flex items-center gap-1 text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 px-1.5 py-0.5 rounded-full">
      <ShieldCheck className="h-2.5 w-2.5" /> Verified
    </span>
  );
  return null;
}

function SupplierCard({ match, compact }: { match: SupplierMatch; compact: boolean }) {
  const tier = TIER_CONFIG[match.tier];
  return (
    <div className={cn(
      "bg-white border rounded-xl transition-all hover:shadow-sm",
      match.tier === "top" ? "border-emerald-200 ring-1 ring-emerald-100" : "border-border"
    )}>
      <div className={cn("px-4 pt-3", compact ? "pb-2" : "pb-3")}>
        {/* Header row */}
        <div className="flex items-start justify-between gap-2 mb-2">
          <div className="flex-1 min-w-0">
            <div className="flex flex-wrap items-center gap-1.5 mb-0.5">
              <span className={cn("text-[10px] font-bold px-2 py-0.5 rounded-full border", tier.bg, tier.text, tier.border)}>
                {tier.label}
              </span>
              <VerificationBadge status={match.supplier.verificationStatus} />
            </div>
            <p className="font-semibold text-graphite text-sm leading-tight">{match.supplier.name}</p>
            <p className="text-xs text-steel flex items-center gap-1 mt-0.5">
              <MapPin className="h-3 w-3 flex-shrink-0" />
              {match.supplier.location}
            </p>
          </div>
          {/* Score circle */}
          <div className={cn(
            "flex-shrink-0 h-11 w-11 rounded-full flex items-center justify-center border-2",
            match.tier === "top" ? "border-emerald-400 bg-emerald-50" :
            match.tier === "strong" ? "border-blue-400 bg-blue-50" : "border-amber-400 bg-amber-50"
          )}>
            <span className={cn("text-sm font-bold",
              match.tier === "top" ? "text-emerald-700" : match.tier === "strong" ? "text-blue-700" : "text-amber-700"
            )}>{match.score}</span>
          </div>
        </div>

        {/* Score bar */}
        <ScoreBar score={match.score} tier={match.tier} />

        {/* Meta row */}
        {!compact && (
          <div className="flex items-center gap-3 mt-2 text-xs text-steel">
            <span className="flex items-center gap-1">
              <Clock className="h-3 w-3" />
              {match.estimatedLeadTime}
            </span>
            <span className="flex items-center gap-1">
              <Shield className="h-3 w-3" />
              {match.supplier.certifications.slice(0, 2).join(", ")}
            </span>
          </div>
        )}
      </div>

      {/* Match reasons */}
      {!compact && match.matchReasons.length > 0 && (
        <div className="px-4 py-2 border-t border-border/50 bg-secondary/30">
          {match.matchReasons.slice(0, 3).map(r => (
            <div key={r} className="flex items-center gap-1.5 text-[11px] text-steel mb-0.5 last:mb-0">
              <Check className="h-3 w-3 text-emerald-500 flex-shrink-0" />
              {r}
            </div>
          ))}
          {match.warnings.map(w => (
            <div key={w} className="flex items-center gap-1.5 text-[11px] text-amber-600 mt-0.5">
              <AlertCircle className="h-3 w-3 flex-shrink-0" />
              {w}
            </div>
          ))}
        </div>
      )}

      {/* Actions */}
      {!compact && (
        <div className="px-4 py-2 flex items-center gap-2 border-t border-border/50">
          <Button size="sm" className="h-7 text-xs px-3">Send RFQ</Button>
          <Button size="sm" variant="outline" className="h-7 text-xs px-3 border-border">View Profile</Button>
          <Button size="sm" variant="ghost" className="h-7 text-xs px-3 text-steel ml-auto">Save</Button>
        </div>
      )}
    </div>
  );
}

export function SupplierMatchPanel({ result, compact = false, showPriceEstimate = true, onStartRFQ, className }: SupplierMatchPanelProps) {
  const topMatch = result.matches[0];

  return (
    <div className={cn("flex flex-col gap-4", className)}>
      {/* AI Summary header */}
      <div className="bg-primary/5 border border-primary/15 rounded-xl p-4">
        <div className="flex items-start gap-2 mb-2">
          <div className="h-6 w-6 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0 mt-0.5">
            <Sparkles className="h-3.5 w-3.5 text-primary" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <p className="text-xs font-bold text-primary uppercase tracking-widest">AI Match Summary</p>
              <span className={cn(
                "text-[10px] font-bold px-2 py-0.5 rounded-full",
                result.confidence === "high" ? "bg-emerald-100 text-emerald-700" :
                result.confidence === "medium" ? "bg-amber-100 text-amber-700" :
                "bg-red-100 text-red-700"
              )}>
                {result.confidence.charAt(0).toUpperCase() + result.confidence.slice(1)} Confidence
              </span>
            </div>
            <p className="text-sm text-graphite leading-relaxed">{result.aiSummary}</p>
          </div>
        </div>

        {showPriceEstimate && (
          <div className="grid grid-cols-2 gap-3 mt-3 pt-3 border-t border-primary/10">
            <div>
              <p className="text-[10px] font-semibold text-steel/60 uppercase tracking-wider">Est. Price</p>
              <p className="text-sm font-bold text-graphite">{result.estimatedPriceRange}</p>
            </div>
            <div>
              <p className="text-[10px] font-semibold text-steel/60 uppercase tracking-wider">Est. Lead Time</p>
              <p className="text-sm font-bold text-graphite">{result.estimatedLeadTime}</p>
            </div>
          </div>
        )}
      </div>

      {/* Detected info */}
      {!compact && result.detectedKeywords.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          <span className="text-[10px] text-steel/50 font-semibold uppercase tracking-wider self-center">Detected:</span>
          {result.detectedKeywords.slice(0, 5).map(kw => (
            <span key={kw} className="text-[10px] bg-secondary border border-border px-2 py-0.5 rounded-full text-steel font-medium">{kw}</span>
          ))}
        </div>
      )}

      {/* Supplier cards */}
      {result.matches.length > 0 ? (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold text-steel uppercase tracking-wider">
              {result.matches.length} Supplier{result.matches.length > 1 ? "s" : ""} Matched
            </p>
            {result.matches.length > 3 && !compact && (
              <button className="text-xs text-primary font-medium hover:underline">Show all</button>
            )}
          </div>
          {(compact ? result.matches.slice(0, 3) : result.matches).map(match => (
            <SupplierCard key={match.supplier.id} match={match} compact={compact} />
          ))}
        </div>
      ) : (
        <div className="text-center py-6 bg-secondary/50 rounded-xl border border-border">
          <AlertCircle className="h-6 w-6 text-amber-400 mx-auto mb-2" />
          <p className="text-sm font-medium text-graphite mb-1">No high-confidence matches</p>
          <p className="text-xs text-steel">Try adding more detail or contact the Makiba team.</p>
        </div>
      )}

      {/* Suggested action */}
      {!compact && result.matches.length > 0 && (
        <div className="bg-graphite text-white rounded-xl p-4">
          <div className="flex items-center gap-2 mb-2">
            <TrendingUp className="h-4 w-4 text-primary" />
            <p className="text-xs font-bold uppercase tracking-wider text-primary">Suggested Action</p>
          </div>
          <p className="text-sm text-white/80 mb-3">{result.suggestedAction}</p>
          <Button
            onClick={onStartRFQ ? () => onStartRFQ(result.matches.slice(0, 3).map(m => m.supplier.id)) : undefined}
            className="w-full h-9 text-sm"
            asChild={!onStartRFQ}
          >
            {onStartRFQ ? (
              <span>Send RFQ to Top {Math.min(result.matches.length, 3)} Suppliers</span>
            ) : (
              <Link to="/rfq">Create RFQ</Link>
            )}
          </Button>
        </div>
      )}
    </div>
  );
}
