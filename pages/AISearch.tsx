import { useEffect, useState } from "react";
import { useSearchParams, Link, useNavigate } from "react-router-dom";
import { Layout } from "@/components/layout/Layout";
import { Button } from "@/components/ui/button";
import {
  Sparkles, CheckCircle2, ArrowRight,
  ChevronRight, Factory, Settings, Cog, Brain,
  TrendingUp, Search, AlertCircle,
} from "lucide-react";
import {
  equipmentListings,
  componentListings,
  type EquipmentListing,
  type ComponentListing,
} from "@/data/listings";
import { detectSourcingMode } from "@/data/search-knowledge";
import { cn } from "@/lib/utils";
import { runMatching, type MatchResult } from "@/lib/matching-engine";
import { SupplierMatchPanel } from "@/components/sourcing/SupplierMatchPanel";

// ── Analysis animation ──────────────────────────────────────────────────────

const ANALYSIS_STEPS = [
  { label: "Parsing industrial query", ms: 600 },
  { label: "Classifying product category", ms: 1200 },
  { label: "Searching knowledge graph", ms: 1800 },
  { label: "Matching suppliers & products", ms: 2400 },
  { label: "Generating AI recommendations", ms: 3000 },
];

function AnalysisLoader({ query, onComplete }: { query: string; onComplete: () => void }) {
  const [step, setStep] = useState<number>(0);
  const [done, setDone] = useState<number[]>([]);

  useEffect(() => {
    const timers: ReturnType<typeof setTimeout>[] = [];
    ANALYSIS_STEPS.forEach((s, i) => {
      timers.push(setTimeout(() => setStep(i), s.ms - 600));
      timers.push(setTimeout(() => setDone(prev => [...prev, i]), s.ms));
    });
    timers.push(setTimeout(onComplete, 3200));
    return () => timers.forEach(clearTimeout);
  }, [onComplete]);

  return (
    <div className="min-h-[60vh] flex items-center justify-center">
      <div className="max-w-md w-full">
        <div className="flex items-center gap-3 mb-8">
          <div className="h-10 w-10 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center">
            <Brain className="h-5 w-5 text-primary animate-pulse" />
          </div>
          <div>
            <p className="font-semibold text-graphite">AI Analysis in Progress</p>
            <p className="text-sm text-steel italic">"{query.length > 60 ? query.slice(0, 60) + '…' : query}"</p>
          </div>
        </div>
        <div className="space-y-3">
          {ANALYSIS_STEPS.map((s, i) => (
            <div key={i} className={cn("flex items-center gap-3 transition-opacity duration-300", i > step && !done.includes(i) ? "opacity-30" : "opacity-100")}>
              <div className="h-5 w-5 flex-shrink-0 flex items-center justify-center">
                {done.includes(i) ? (
                  <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                ) : i === step ? (
                  <span className="relative flex h-3 w-3">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-60" />
                    <span className="relative inline-flex rounded-full h-3 w-3 bg-primary" />
                  </span>
                ) : (
                  <span className="h-3 w-3 rounded-full border-2 border-border" />
                )}
              </div>
              <span className={cn("text-sm", done.includes(i) ? "text-steel" : i === step ? "text-graphite font-medium" : "text-steel/50")}>
                {s.label}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ── Result sections ─────────────────────────────────────────────────────────

function EquipmentResult({ item }: { item: EquipmentListing }) {
  return (
    <div className="bg-white border border-border rounded-xl p-5 hover:border-primary/30 hover:shadow-sm transition-all group">
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1">
          <h4 className="font-semibold text-graphite group-hover:text-primary transition-colors">{item.name}</h4>
          <p className="text-sm text-steel mb-2">{item.supplier} · {item.location}</p>
          <p className="text-sm text-steel/80 mb-3 leading-relaxed">{item.description}</p>
          <div className="flex flex-wrap gap-1.5">
            {item.specifications.slice(0, 3).map(s => (
              <span key={s.label} className="text-[11px] bg-secondary text-graphite px-2 py-1 rounded">
                {s.label}: {s.value}
              </span>
            ))}
          </div>
        </div>
        <div className="flex-shrink-0 text-right hidden sm:block">
          {item.priceRange && <p className="font-semibold text-graphite text-sm mb-2">{item.priceRange}</p>}
          <Button size="sm">Request Quote</Button>
        </div>
      </div>
    </div>
  );
}

function ComponentResult({ item }: { item: ComponentListing }) {
  return (
    <div className="bg-white border border-border rounded-xl p-4 hover:border-primary/30 hover:shadow-sm transition-all group">
      <h4 className="font-semibold text-graphite group-hover:text-primary transition-colors mb-0.5">{item.name}</h4>
      <p className="text-sm text-primary font-medium mb-2">{item.supplier}</p>
      <p className="text-sm text-steel/80 mb-3 leading-relaxed line-clamp-2">{item.description}</p>
      <div className="flex flex-wrap gap-1 mb-3">
        {item.capabilities.slice(0, 3).map(c => (
          <span key={c} className="text-[10px] bg-secondary text-graphite px-2 py-0.5 rounded">{c}</span>
        ))}
      </div>
      <div className="flex items-center justify-between">
        {item.priceRange ? <span className="text-xs font-semibold text-graphite">{item.priceRange}</span> : <span />}
        <Button size="sm" variant="outline" className="border-border text-xs h-7 px-3 ml-auto">Request Quote</Button>
      </div>
    </div>
  );
}

// ── Main Results Page ───────────────────────────────────────────────────────

export default function AISearch() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const query = searchParams.get("q") ?? "";
  const [analyzing, setAnalyzing] = useState<boolean>(true);
  const [searchInput, setSearchInput] = useState<string>(query);

  // Reset analysis state when query changes
  useEffect(() => {
    setAnalyzing(true);
    setSearchInput(query);
  }, [query]);

  const routing = detectSourcingMode(query);

  // Filter equipment listings relevant to the query
  const matchedEquipment = equipmentListings.filter(eq => {
    const q = query.toLowerCase();
    return routing.matchedNodes.some(n => eq.categoryId === n.id || (n.id === "cable-testing" && eq.categoryId === "electrical-power")) ||
      eq.name.toLowerCase().split(" ").some(w => q.includes(w) && w.length > 4) ||
      eq.category.toLowerCase().split(" ").some(w => q.includes(w) && w.length > 4) ||
      eq.application.toLowerCase().split(" ").some(w => q.includes(w) && w.length > 4);
  }).slice(0, 3);

  // Filter component listings
  const matchedComponents = componentListings.filter(comp => {
    const q = query.toLowerCase();
    return routing.matchedNodes.some(n => comp.categoryId === n.id) ||
      comp.name.toLowerCase().split(" ").some(w => q.includes(w) && w.length > 4) ||
      comp.description.toLowerCase().split(" ").some(w => q.includes(w) && w.length > 4);
  }).slice(0, 4);

  const topNode = routing.matchedNodes[0];
  const matchResult: MatchResult = runMatching({ query });

  const modeLabel = routing.mode === 'rfq'
    ? 'Custom Manufacturing RFQ'
    : routing.mode === 'equipment'
    ? 'Equipment Catalog'
    : 'Components Marketplace';

  const modeHref = routing.mode === 'rfq'
    ? '/rfq'
    : routing.mode === 'equipment'
    ? '/equipment'
    : '/components';

  const ModeIcon = routing.mode === 'rfq' ? Cog : routing.mode === 'equipment' ? Factory : Settings;

  const confidenceClass = routing.confidence === 'high'
    ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
    : routing.confidence === 'medium'
    ? 'bg-amber-50 text-amber-700 border-amber-200'
    : 'bg-slate-100 text-slate-600 border-slate-200';

  if (!query) {
    return (
      <Layout>
        <div className="container mx-auto px-8 py-20 text-center">
          <p className="text-steel">No search query provided.</p>
          <Button className="mt-4" onClick={() => navigate("/")}>Back to Home</Button>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      {/* Dark search header */}
      <div className="bg-graphite text-white border-b border-white/10">
        <div className="container mx-auto px-8 py-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="h-8 w-8 rounded-lg bg-primary/20 border border-primary/30 flex items-center justify-center flex-shrink-0">
              <Sparkles className="h-4 w-4 text-primary" />
            </div>
            <span className="text-xs font-bold text-primary uppercase tracking-widest">AI Industrial Search</span>
          </div>

          {/* Search bar */}
          <form
            onSubmit={e => {
              e.preventDefault();
              if (searchInput.trim()) navigate(`/search?q=${encodeURIComponent(searchInput.trim())}`);
            }}
            className="flex gap-2 max-w-2xl"
          >
            <div className="relative flex-1">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-white/40 pointer-events-none" />
              <input
                value={searchInput}
                onChange={e => setSearchInput(e.target.value)}
                className="w-full pl-11 pr-4 h-11 bg-white/10 border border-white/20 rounded-xl text-white placeholder:text-white/40 text-sm focus:outline-none focus:border-primary/60 focus:bg-white/15"
                placeholder="Describe what you need..."
              />
            </div>
            <Button type="submit" className="h-11 px-5">
              <Search className="h-4 w-4 mr-2" />
              Search
            </Button>
          </form>
        </div>
      </div>

      {analyzing ? (
        <div className="container mx-auto px-8">
          <AnalysisLoader query={query} onComplete={() => setAnalyzing(false)} />
        </div>
      ) : (
        <div className="container mx-auto px-8 py-8">
          <div className="flex gap-8">
            {/* Main results */}
            <div className="flex-1 min-w-0">
              {/* AI Analysis header */}
              <div className="bg-gradient-to-r from-blue-50 to-indigo-50/40 border border-blue-200/60 rounded-xl p-5 mb-6">
                <div className="flex items-start justify-between gap-4 flex-wrap">
                  <div>
                    <div className="flex items-center gap-2 mb-2">
                      <Brain className="h-4 w-4 text-primary" />
                      <span className="text-sm font-bold text-graphite">AI Analysis Complete</span>
                      <span className={cn("text-[10px] font-bold uppercase tracking-wide px-2 py-0.5 rounded-full border", confidenceClass)}>
                        {routing.confidence} confidence
                      </span>
                    </div>
                    <p className="text-sm text-steel mb-3 italic">"{query}"</p>
                    <div className="flex flex-wrap gap-4 text-sm text-steel">
                      <span>Detected category: <strong className="text-graphite">{topNode?.category ?? "General Industrial"}</strong></span>
                      <span>Sourcing mode: <strong className="text-graphite">{modeLabel}</strong></span>
                    </div>
                    {routing.detectedKeywords.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 mt-3">
                        <span className="text-[11px] text-steel">Keywords:</span>
                        {routing.detectedKeywords.slice(0, 6).map(kw => (
                          <span key={kw} className="text-[11px] bg-primary/8 text-primary border border-primary/20 px-2 py-0.5 rounded-full font-medium">{kw}</span>
                        ))}
                      </div>
                    )}
                  </div>
                  <div className="flex flex-wrap gap-2 text-sm text-steel shrink-0">
                    <div className="bg-white border border-border rounded-lg px-3 py-2 text-center">
                      <p className="font-bold text-graphite text-lg">{matchedEquipment.length + matchedComponents.length}</p>
                      <p className="text-[11px]">products</p>
                    </div>
                    <div className="bg-white border border-border rounded-lg px-3 py-2 text-center">
                      <p className="font-bold text-graphite text-lg">{matchResult.matches.length}</p>
                      <p className="text-[11px]">suppliers</p>
                    </div>
                  </div>
                </div>

                {/* Primary CTA */}
                <div className="mt-4 pt-4 border-t border-blue-200/40 flex flex-wrap gap-3">
                  <Button asChild>
                    <Link to={modeHref}>
                      <ModeIcon className="h-4 w-4 mr-2" />
                      Go to {modeLabel}
                      <ArrowRight className="h-4 w-4 ml-2" />
                    </Link>
                  </Button>
                  {routing.mode !== 'rfq' && (
                    <Button variant="outline" asChild className="border-border">
                      <Link to={`/rfq?raw=${encodeURIComponent(query)}`}>Create Custom RFQ</Link>
                    </Button>
                  )}
                </div>
              </div>

              {/* Equipment results */}
              {matchedEquipment.length > 0 && (
                <div className="mb-8">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <Factory className="h-4 w-4 text-orange-600" />
                      <h3 className="font-semibold text-graphite">Equipment</h3>
                      <span className="text-xs text-steel bg-secondary px-2 py-0.5 rounded-full">{matchedEquipment.length}</span>
                    </div>
                    <Link to="/equipment" className="text-xs text-primary hover:underline flex items-center gap-1">View all <ChevronRight className="h-3 w-3" /></Link>
                  </div>
                  <div className="space-y-3">
                    {matchedEquipment.map(eq => <EquipmentResult key={eq.id} item={eq} />)}
                  </div>
                </div>
              )}

              {/* Supplier results – AI Match Engine */}
              <div className="mb-8">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <TrendingUp className="h-4 w-4 text-primary" />
                    <h3 className="font-semibold text-graphite">AI-Matched Suppliers</h3>
                    <span className="text-xs text-steel bg-secondary px-2 py-0.5 rounded-full">{matchResult.matches.length}</span>
                  </div>
                  <Link to="/suppliers" className="text-xs text-primary hover:underline flex items-center gap-1">View all <ChevronRight className="h-3 w-3" /></Link>
                </div>
                <SupplierMatchPanel
                  result={matchResult}
                  showPriceEstimate={true}
                  onStartRFQ={() => navigate("/rfq")}
                />
              </div>

              {/* Component results */}
              {matchedComponents.length > 0 && (
                <div className="mb-8">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <Settings className="h-4 w-4 text-slate-600" />
                      <h3 className="font-semibold text-graphite">Components</h3>
                      <span className="text-xs text-steel bg-secondary px-2 py-0.5 rounded-full">{matchedComponents.length}</span>
                    </div>
                    <Link to="/components" className="text-xs text-primary hover:underline flex items-center gap-1">View all <ChevronRight className="h-3 w-3" /></Link>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {matchedComponents.map(c => <ComponentResult key={c.id} item={c} />)}
                  </div>
                </div>
              )}

              {/* If nothing matched well, show general alternatives */}
              {matchedEquipment.length === 0 && matchedComponents.length === 0 && (
                <div className="bg-secondary/50 rounded-xl p-6 mb-8 text-center">
                  <AlertCircle className="h-8 w-8 text-steel mx-auto mb-2" />
                  <p className="font-medium text-graphite mb-1">No exact product matches</p>
                  <p className="text-sm text-steel mb-4">We didn't find a direct product match, but our suppliers can fulfill this request via custom RFQ.</p>
                  <Button asChild>
                    <Link to={`/rfq?raw=${encodeURIComponent(query)}`}>
                      <Sparkles className="h-4 w-4 mr-2" />
                      Generate Custom RFQ
                    </Link>
                  </Button>
                </div>
              )}
            </div>

            {/* Sidebar */}
            <aside className="hidden lg:block w-64 flex-shrink-0 space-y-5">
              {/* Suggested categories */}
              {routing.suggestedCategories.length > 0 && (
                <div className="bg-white border border-border rounded-xl p-4">
                  <p className="text-[11px] font-bold text-steel uppercase tracking-widest mb-3">Related Categories</p>
                  <div className="space-y-1.5">
                    {routing.suggestedCategories.map((cat, i) => (
                      <Link
                        key={i}
                        to="/categories"
                        className="flex items-center justify-between px-3 py-2 rounded-lg hover:bg-secondary text-sm text-steel hover:text-graphite transition-colors group"
                      >
                        <span>{cat}</span>
                        <ChevronRight className="h-3.5 w-3.5 opacity-0 group-hover:opacity-100 transition-opacity" />
                      </Link>
                    ))}
                  </div>
                </div>
              )}

              {/* Related alternatives */}
              {topNode && (
                <div className="bg-white border border-border rounded-xl p-4">
                  <p className="text-[11px] font-bold text-steel uppercase tracking-widest mb-3">Related Products</p>
                  <div className="space-y-2">
                    {topNode.alternativeTerms.map((alt, i) => (
                      <Link
                        key={i}
                        to={`/search?q=${encodeURIComponent(alt)}`}
                        className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-secondary text-sm text-steel hover:text-primary transition-colors"
                      >
                        <Search className="h-3.5 w-3.5 flex-shrink-0" />
                        {alt}
                      </Link>
                    ))}
                    {topNode.relatedCategories.slice(0, 3).map((rel, i) => (
                      <Link
                        key={`rel-${i}`}
                        to={`/search?q=${encodeURIComponent(rel)}`}
                        className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-secondary text-sm text-steel hover:text-primary transition-colors"
                      >
                        <ArrowRight className="h-3.5 w-3.5 flex-shrink-0" />
                        {rel}
                      </Link>
                    ))}
                  </div>
                </div>
              )}

              {/* Copilot CTA */}
              <div className="bg-graphite text-white rounded-xl p-4">
                <div className="flex items-center gap-2 mb-2">
                  <Brain className="h-4 w-4 text-primary" />
                  <p className="font-bold text-white text-sm">Try AI Copilot</p>
                </div>
                <p className="text-xs text-white/50 mb-3 leading-relaxed">
                  Get a full procurement analysis — supplier comparison, price prediction, and recommendation.
                </p>
                <Button size="sm" className="w-full bg-white text-graphite hover:bg-white/90 font-semibold" asChild>
                  <Link to={`/copilot?q=${encodeURIComponent(query)}`}>
                    Run Procurement Copilot
                  </Link>
                </Button>
              </div>
            </aside>
          </div>
        </div>
      )}
    </Layout>
  );
}
