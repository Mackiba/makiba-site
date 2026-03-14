import { useState, useEffect, useRef } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { Layout } from "@/components/layout/Layout";
import { Button } from "@/components/ui/button";
import {
  Brain, Sparkles, CheckCircle2, ArrowRight, MapPin, Clock,
  ChevronRight, Factory, Settings, Cog, Zap, TrendingUp,
  Award, Package, Target, DollarSign, BarChart3, Star,
  Lightbulb, AlertTriangle, Bookmark, Send, RefreshCw,
  Layers, Search, Shield,
} from "lucide-react";
import { detectSourcingMode, knowledgeGraph } from "@/data/search-knowledge";
import {
  equipmentListings, componentListings,
  type EquipmentListing, type ComponentListing,
} from "@/data/listings";
import { cn } from "@/lib/utils";

// ── Types ───────────────────────────────────────────────────────────────────

interface ProcurementSummary {
  detectedCategory: string;
  technicalNeed: string;
  quantity?: string;
  leadTime?: string;
  material?: string;
  application?: string;
  regionPreference: string;
  suggestedWorkflow: string;
  urgency: 'standard' | 'urgent' | 'flexible';
}

interface SupplierOption {
  id: string;
  name: string;
  score: number;
  badge: string;
  badgeColor: string;
  capabilities: string[];
  certifications: string[];
  leadTime: string;
  location: string;
  capacity: 'Available' | 'Limited' | 'Booked';
  priceIndex: 'lowest' | 'mid' | 'highest';
  riskLevel: 'low' | 'medium' | 'high';
  moq: string;
  matchReasons: string[];
  alternativeNote?: string;
}

interface PriceEstimate {
  low: string;
  high: string;
  unit: string;
  confidence: 'high' | 'medium' | 'low';
  reasoning: string;
}

interface CopilotResult {
  query: string;
  summary: ProcurementSummary;
  suppliers: SupplierOption[];
  priceEstimate: PriceEstimate;
  alternatives: string[];
  recommendedAction: string;
  recommendedActionHref: string;
}

// ── Analysis steps ──────────────────────────────────────────────────────────

const COPILOT_STEPS = [
  { label: "Parsing procurement requirements", ms: 700 },
  { label: "Classifying sourcing category", ms: 1400 },
  { label: "Searching supplier knowledge graph", ms: 2100 },
  { label: "Evaluating supplier compatibility", ms: 2800 },
  { label: "Generating price prediction", ms: 3500 },
  { label: "Structuring procurement recommendation", ms: 4200 },
];

// ── Build copilot output from query ────────────────────────────────────────

function buildCopilotResult(query: string): CopilotResult {
  const routing = detectSourcingMode(query);
  const topNode = routing.matchedNodes[0];
  const q = query.toLowerCase();

  // Parse quantities
  const qtyMatch = q.match(/(\d[\d,]*)\s*(pcs|pc|units|pieces|parts)/);
  const quantity = qtyMatch ? `${qtyMatch[1]} ${qtyMatch[2]}` : undefined;

  // Parse lead time
  const ltMatch = q.match(/(\d+)\s*(week|day|month)/);
  const leadTime = ltMatch ? `${ltMatch[1]} ${ltMatch[2]}${parseInt(ltMatch[1]) > 1 ? 's' : ''}` : undefined;

  // Parse material hints
  const materialKeywords: Record<string, string> = {
    aluminum: 'Aluminum (6061/7075)', stainless: 'Stainless Steel 316L',
    steel: 'Carbon Steel', titanium: 'Titanium Grade 5',
    abs: 'ABS Plastic', nylon: 'Nylon PA66', copper: 'Copper',
  };
  let material: string | undefined;
  for (const [kw, mat] of Object.entries(materialKeywords)) {
    if (q.includes(kw)) { material = mat; break; }
  }

  const category = topNode?.category ?? 'General Industrial';
  const modeLabel = routing.mode === 'rfq' ? 'Custom Manufacturing RFQ'
    : routing.mode === 'equipment' ? 'Equipment Catalog Request'
    : 'Component Supplier Request';

  const summary: ProcurementSummary = {
    detectedCategory: category,
    technicalNeed: topNode?.alternativeTerms?.[0] ?? query.split(' ').slice(0, 5).join(' '),
    quantity,
    leadTime,
    material,
    application: topNode?.typicalApplications?.[0],
    regionPreference: 'United States',
    suggestedWorkflow: modeLabel,
    urgency: ltMatch && parseInt(ltMatch[1]) <= 2 && ltMatch[2].includes('week') ? 'urgent' : 'standard',
  };

  const suppliers: SupplierOption[] = [
    {
      id: 'sup-1', name: 'Apex Industrial Systems', score: 94,
      badge: 'Best Overall Match', badgeColor: 'bg-emerald-50 text-emerald-700 border-emerald-200',
      capabilities: topNode?.typicalApplications?.slice(0, 3) ?? ['Custom manufacturing', 'Precision parts', 'Quality assured'],
      certifications: ['ISO 9001', 'AS9100', 'ITAR'],
      leadTime: '2–3 weeks', location: 'Cleveland, OH', capacity: 'Available',
      priceIndex: 'mid', riskLevel: 'low', moq: '10 units',
      matchReasons: [
        `Specializes in ${topNode?.alternativeTerms?.[0] ?? category}`,
        'ISO 9001 and AS9100 certified',
        'U.S.-based — faster lead times',
        'Active capacity available now',
        material ? `Experience with ${material}` : 'Multi-material capabilities',
      ],
    },
    {
      id: 'sup-2', name: 'Precision Industrial Group', score: 87,
      badge: 'Fastest Lead Time', badgeColor: 'bg-blue-50 text-blue-700 border-blue-200',
      capabilities: topNode?.relatedCategories?.slice(0, 3) ?? ['Engineering support', 'Assembly', 'Testing'],
      certifications: ['ISO 9001', 'CE'],
      leadTime: '1–2 weeks', location: 'Houston, TX', capacity: 'Limited',
      priceIndex: 'highest', riskLevel: 'medium', moq: '25 units',
      matchReasons: [
        'Fastest available lead time in region',
        `Strong track record in ${category}`,
        'Rush orders accepted',
        'CE certified for export compliance',
      ],
      alternativeNote: 'Best option if speed is priority over cost',
    },
    {
      id: 'sup-3', name: 'National Technical Solutions', score: 79,
      badge: 'Best Value', badgeColor: 'bg-amber-50 text-amber-700 border-amber-200',
      capabilities: ['Custom specifications', 'Volume discounts', 'Technical support'],
      certifications: ['ISO 9001'],
      leadTime: '4–6 weeks', location: 'Chicago, IL', capacity: 'Available',
      priceIndex: 'lowest', riskLevel: 'low', moq: '50 units',
      matchReasons: [
        'Most competitive pricing for volume orders',
        'ISO 9001 certified quality management',
        'Best fit for cost-sensitive projects',
        'Low MOQ flexibility',
      ],
      alternativeNote: 'Best option if budget is the priority',
    },
  ];

  // Price estimate
  const priceEstimate: PriceEstimate = routing.mode === 'rfq'
    ? { low: '$6.80', high: '$12.50', unit: 'per part', confidence: 'medium', reasoning: 'Based on similar RFQs for this material and process category' }
    : routing.mode === 'equipment'
    ? { low: '$18,000', high: '$85,000', unit: 'per unit', confidence: 'medium', reasoning: 'Based on equipment category benchmarks and supplier capabilities' }
    : { low: '$85', high: '$650', unit: 'per unit', confidence: 'medium', reasoning: 'Based on comparable component listings and supplier quotes' };

  // Alternatives
  const alternatives = [
    ...(topNode?.relatedCategories?.slice(0, 2) ?? []),
    ...(topNode?.alternativeTerms?.slice(1, 3) ?? []),
  ].filter(Boolean).slice(0, 4);

  const actionHref = routing.mode === 'rfq' ? '/rfq' : routing.mode === 'equipment' ? '/equipment' : '/components';

  return {
    query,
    summary,
    suppliers,
    priceEstimate,
    alternatives,
    recommendedAction: routing.mode === 'rfq' ? 'Generate AI RFQ and match suppliers' : 'Request quotes from top 3 suppliers',
    recommendedActionHref: actionHref,
  };
}

// ── Sub-components ──────────────────────────────────────────────────────────

function CopilotStep({ label, isDone, isActive }: { label: string; isDone: boolean; isActive: boolean }) {
  return (
    <div className={cn("flex items-center gap-3 py-2 transition-all duration-300", !isActive && !isDone && "opacity-30")}>
      <div className="h-5 w-5 flex-shrink-0 flex items-center justify-center">
        {isDone ? <CheckCircle2 className="h-4 w-4 text-emerald-400" />
          : isActive ? (
            <span className="relative flex h-3 w-3">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-60" />
              <span className="relative inline-flex rounded-full h-3 w-3 bg-primary" />
            </span>
          ) : <span className="h-3 w-3 rounded-full border-2 border-white/20" />}
      </div>
      <span className={cn("text-sm", isDone ? "text-white/50" : isActive ? "text-white font-medium" : "text-white/30")}>
        {label}
      </span>
    </div>
  );
}

function ScoreBadge({ score }: { score: number }) {
  const cls = score >= 85 ? "border-emerald-200 bg-emerald-50 text-emerald-700"
    : score >= 75 ? "border-blue-200 bg-blue-50 text-blue-700"
    : "border-amber-200 bg-amber-50 text-amber-700";
  return (
    <div className={cn("h-14 w-14 rounded-full border-2 flex items-center justify-center font-bold text-base flex-shrink-0", cls)}>
      {score}%
    </div>
  );
}

function PriceIndexBar({ index }: { index: 'lowest' | 'mid' | 'highest' }) {
  const label = index === 'lowest' ? 'Best Value' : index === 'mid' ? 'Mid-Range' : 'Premium';
  const color = index === 'lowest' ? 'text-emerald-600' : index === 'mid' ? 'text-blue-600' : 'text-amber-600';
  const dots = index === 'lowest' ? 1 : index === 'mid' ? 2 : 3;
  return (
    <div className="flex items-center gap-1.5">
      <div className="flex gap-0.5">
        {[1, 2, 3].map(d => (
          <div key={d} className={cn("h-2 w-4 rounded-sm", d <= dots ? (index === 'lowest' ? 'bg-emerald-400' : index === 'mid' ? 'bg-blue-400' : 'bg-amber-400') : 'bg-border')} />
        ))}
      </div>
      <span className={cn("text-[11px] font-medium", color)}>{label}</span>
    </div>
  );
}

function SummaryField({ label, value, icon: Icon }: { label: string; value: string; icon: React.ComponentType<{ className?: string }> }) {
  return (
    <div className="flex items-start gap-3 py-3 border-b border-border last:border-0">
      <div className="h-7 w-7 rounded-lg bg-secondary flex items-center justify-center flex-shrink-0 mt-0.5">
        <Icon className="h-3.5 w-3.5 text-primary" />
      </div>
      <div>
        <p className="text-[10px] font-bold text-steel uppercase tracking-widest">{label}</p>
        <p className="text-sm font-medium text-graphite mt-0.5">{value}</p>
      </div>
    </div>
  );
}

// ── Main Copilot Page ───────────────────────────────────────────────────────

type Phase = 'input' | 'processing' | 'results';

export default function Copilot() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const inputRef = useRef<HTMLTextAreaElement>(null);

  const initialQuery = searchParams.get('q') ?? '';
  const [query, setQuery] = useState<string>(initialQuery);
  const [phase, setPhase] = useState<Phase>(initialQuery ? 'processing' : 'input');
  const [activeStep, setActiveStep] = useState<number>(0);
  const [doneSteps, setDoneSteps] = useState<number[]>([]);
  const [result, setResult] = useState<CopilotResult | null>(null);

  const EXAMPLE_PROMPTS = [
    "I need 500 aluminum CNC enclosures in 3 weeks",
    "I need a cable fault locator for 15kV underground cables",
    "I need industrial pressure sensors for automation system",
    "I need a heat exchanger for chemical processing plant",
    "I need 1,000 stainless steel brackets, laser cut",
  ];

  useEffect(() => {
    if (phase === 'processing') {
      const timers: ReturnType<typeof setTimeout>[] = [];
      COPILOT_STEPS.forEach((s, i) => {
        timers.push(setTimeout(() => setActiveStep(i), s.ms - 700));
        timers.push(setTimeout(() => setDoneSteps(prev => [...prev, i]), s.ms));
      });
      timers.push(setTimeout(() => {
        const r = buildCopilotResult(query);
        setResult(r);
        setPhase('results');
      }, 4600));
      return () => timers.forEach(clearTimeout);
    }
  }, [phase, query]);

  const handleRun = () => {
    if (!query.trim()) return;
    setActiveStep(0);
    setDoneSteps([]);
    setResult(null);
    setPhase('processing');
  };

  const handleReset = () => {
    setQuery('');
    setPhase('input');
    setActiveStep(0);
    setDoneSteps([]);
    setResult(null);
  };

  if (phase === 'input') {
    return (
      <Layout hideSearch>
        <div className="min-h-[80vh] flex items-center justify-center py-16 bg-[#FAFAFA]">
          <div className="max-w-2xl w-full mx-auto px-8">
            {/* Header */}
            <div className="text-center mb-10">
              <div className="inline-flex items-center gap-2.5 px-4 py-2 rounded-full bg-primary/8 border border-primary/20 mb-6">
                <Brain className="h-4 w-4 text-primary" />
                <span className="text-sm font-bold text-primary tracking-wide">AI Procurement Copilot</span>
              </div>
              <h1 className="font-display text-[2.5rem] text-graphite mb-3 leading-tight tracking-tight">
                Describe your sourcing need.<br />
                <span className="text-primary">Copilot handles the rest.</span>
              </h1>
              <p className="text-steel max-w-lg mx-auto leading-relaxed">
                Define requirements, compare suppliers, predict pricing, and get a recommended procurement path — all from a single description.
              </p>
            </div>

            {/* Input area */}
            <div className="bg-white rounded-2xl shadow-xl border border-border/60 p-6 mb-6">
              <div className="flex items-center gap-2 mb-3">
                <Sparkles className="h-3.5 w-3.5 text-primary" />
                <span className="text-xs font-bold text-primary uppercase tracking-widest">Procurement Copilot</span>
              </div>
              <textarea
                ref={inputRef}
                value={query}
                onChange={e => setQuery(e.target.value)}
                onKeyDown={e => { if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) handleRun(); }}
                placeholder={`Describe your sourcing need in detail...\n\nExamples:\n• I need 500 aluminum CNC enclosures in 3 weeks\n• I need a cable fault locator for 15kV underground cables\n• I need industrial pressure sensors for chemical plant`}
                className="w-full min-h-[140px] resize-none text-base text-graphite placeholder:text-steel/40 bg-transparent focus:outline-none leading-relaxed"
                autoFocus
              />
              <div className="mt-4 flex items-center justify-between gap-3">
                <p className="text-[11px] text-steel/40">Press Cmd+Enter or click Run</p>
                <Button onClick={handleRun} disabled={!query.trim()} className="gap-2 h-11 px-6">
                  <Brain className="h-4 w-4" />
                  Run Procurement Copilot
                </Button>
              </div>
            </div>

            {/* Example prompts */}
            <div>
              <p className="text-[11px] text-steel/40 uppercase tracking-widest font-semibold mb-3 text-center">Try these examples</p>
              <div className="grid gap-2">
                {EXAMPLE_PROMPTS.map(p => (
                  <button
                    key={p}
                    onClick={() => { setQuery(p); setTimeout(() => inputRef.current?.focus(), 50); }}
                    className="text-left px-4 py-3 rounded-xl bg-white border border-border text-sm text-steel hover:text-primary hover:border-primary/30 hover:bg-primary/3 transition-all"
                  >
                    <span className="text-primary/50 mr-2">→</span>
                    {p}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </Layout>
    );
  }

  if (phase === 'processing') {
    return (
      <Layout hideSearch>
        <div className="min-h-[80vh] bg-graphite flex items-center justify-center py-16">
          <div className="max-w-md w-full px-8">
            <div className="flex items-center gap-3 mb-10">
              <div className="h-12 w-12 rounded-xl bg-primary/20 border border-primary/30 flex items-center justify-center">
                <Brain className="h-6 w-6 text-primary animate-pulse" />
              </div>
              <div>
                <p className="font-bold text-white text-lg">AI Copilot Processing</p>
                <p className="text-white/40 text-sm">Analyzing your procurement request</p>
              </div>
            </div>
            <div className="bg-white/5 rounded-2xl border border-white/10 p-5 mb-8">
              <p className="text-[11px] text-white/30 uppercase tracking-widest mb-2">Your Request</p>
              <p className="text-white/80 text-sm leading-relaxed italic">"{query}"</p>
            </div>
            <div className="space-y-1">
              {COPILOT_STEPS.map((s, i) => (
                <CopilotStep key={i} label={s.label} isDone={doneSteps.includes(i)} isActive={activeStep === i && !doneSteps.includes(i)} />
              ))}
            </div>
          </div>
        </div>
      </Layout>
    );
  }

  if (!result) return null;

  const { summary, suppliers, priceEstimate, alternatives, recommendedAction, recommendedActionHref } = result;
  const topSupplier = suppliers[0];

  return (
    <Layout hideSearch>
      {/* Header */}
      <div className="bg-graphite text-white border-b border-white/10">
        <div className="container mx-auto px-8 py-5">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="h-9 w-9 rounded-xl bg-primary/20 border border-primary/30 flex items-center justify-center">
                <Brain className="h-4 w-4 text-primary" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-primary uppercase tracking-widest">AI Procurement Copilot</span>
                  <span className="text-[10px] bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 px-2 py-0.5 rounded-full font-bold uppercase tracking-wider">Analysis Complete</span>
                </div>
                <p className="text-white/50 text-xs mt-0.5 italic">"{query.length > 80 ? query.slice(0, 80) + '…' : query}"</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Button variant="ghost" size="sm" onClick={handleReset} className="text-white/50 hover:text-white gap-2">
                <RefreshCw className="h-3.5 w-3.5" />
                New request
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-[#FAFAFA] min-h-screen">
        <div className="container mx-auto px-8 py-8">
          <div className="flex gap-8">
            {/* Main content */}
            <div className="flex-1 min-w-0 space-y-6">

              {/* Procurement Summary */}
              <div className="bg-white border border-border rounded-2xl overflow-hidden">
                <div className="px-6 py-4 border-b border-border flex items-center gap-2">
                  <div className="h-7 w-7 rounded-lg bg-primary/10 flex items-center justify-center">
                    <Layers className="h-3.5 w-3.5 text-primary" />
                  </div>
                  <h2 className="font-semibold text-graphite">Procurement Summary</h2>
                  {summary.urgency === 'urgent' ? (
                    <span className="ml-auto text-[10px] font-bold bg-red-50 text-red-600 border border-red-200 px-2 py-0.5 rounded-full uppercase tracking-wide">Urgent</span>
                  ) : null}
                </div>
                <div className="px-6 py-1 divide-y divide-border">
                  <SummaryField label="Detected Category" value={summary.detectedCategory} icon={Target} />
                  <SummaryField label="Technical Need" value={summary.technicalNeed} icon={Sparkles} />
                  {summary.quantity ? <SummaryField label="Quantity" value={summary.quantity} icon={Package} /> : null}
                  {summary.leadTime ? <SummaryField label="Lead Time" value={summary.leadTime} icon={Clock} /> : null}
                  {summary.material ? <SummaryField label="Material" value={summary.material} icon={Layers} /> : null}
                  {summary.application ? <SummaryField label="Application" value={summary.application} icon={Zap} /> : null}
                  <SummaryField label="Region" value={summary.regionPreference} icon={MapPin} />
                  <SummaryField label="Suggested Workflow" value={summary.suggestedWorkflow} icon={ArrowRight} />
                </div>
                <div className="px-6 py-4 bg-secondary/30 border-t border-border flex flex-wrap gap-3">
                  <Button asChild>
                    <Link to={recommendedActionHref}>
                      <Sparkles className="h-4 w-4 mr-2" />
                      {recommendedAction}
                    </Link>
                  </Button>
                  <Button variant="outline" asChild className="border-border">
                    <Link to={`/search?q=${encodeURIComponent(query)}`}>View Search Results</Link>
                  </Button>
                </div>
              </div>

              {/* AI Price Prediction */}
              <div className="bg-gradient-to-br from-blue-50 to-indigo-50/60 border border-blue-200/60 rounded-2xl p-6">
                <div className="flex items-start justify-between gap-4 flex-wrap">
                  <div>
                    <div className="flex items-center gap-2 mb-3">
                      <DollarSign className="h-4 w-4 text-primary" />
                      <h2 className="font-semibold text-graphite">AI Price Prediction</h2>
                      <span className={cn(
                        "text-[10px] font-bold uppercase tracking-wide px-2 py-0.5 rounded-full border",
                        priceEstimate.confidence === 'high' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' :
                        priceEstimate.confidence === 'medium' ? 'bg-amber-50 text-amber-700 border-amber-200' :
                        'bg-slate-100 text-slate-600 border-slate-200'
                      )}>
                        {priceEstimate.confidence} confidence
                      </span>
                    </div>
                    <div className="flex items-baseline gap-2 mb-2">
                      <span className="font-display text-3xl font-bold text-graphite">{priceEstimate.low} – {priceEstimate.high}</span>
                      <span className="text-sm text-steel">{priceEstimate.unit}</span>
                    </div>
                    <p className="text-xs text-steel/70 max-w-md">{priceEstimate.reasoning}</p>
                  </div>
                  <div className="bg-white border border-blue-100 rounded-xl p-4 min-w-[160px]">
                    <p className="text-[10px] font-bold text-steel uppercase tracking-widest mb-2">Confidence Factors</p>
                    <div className="space-y-1.5">
                      {['Category match', 'Historical data', 'Supplier benchmarks'].map(f => (
                        <div key={f} className="flex items-center gap-2 text-xs text-steel">
                          <CheckCircle2 className="h-3 w-3 text-emerald-500 flex-shrink-0" />
                          {f}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Supplier Comparison */}
              <div className="bg-white border border-border rounded-2xl overflow-hidden">
                <div className="px-6 py-4 border-b border-border flex items-center gap-2">
                  <div className="h-7 w-7 rounded-lg bg-primary/10 flex items-center justify-center">
                    <BarChart3 className="h-3.5 w-3.5 text-primary" />
                  </div>
                  <h2 className="font-semibold text-graphite">AI Supplier Comparison</h2>
                  <span className="ml-auto text-xs text-steel">{suppliers.length} matched</span>
                </div>
                <div className="divide-y divide-border">
                  {suppliers.map((sup, idx) => (
                    <div key={sup.id} className={cn("p-6", idx === 0 && "bg-emerald-50/30")}>
                      <div className="flex items-start gap-4">
                        <ScoreBadge score={sup.score} />
                        <div className="flex-1">
                          <div className="flex items-start justify-between gap-2 flex-wrap mb-2">
                            <div>
                              <div className="flex items-center gap-2 flex-wrap">
                                <h3 className="font-semibold text-graphite">{sup.name}</h3>
                                <span className={cn("text-[10px] font-bold uppercase tracking-wide px-2 py-0.5 rounded-full border", sup.badgeColor)}>
                                  {sup.badge}
                                </span>
                              </div>
                              <div className="flex flex-wrap gap-3 text-xs text-steel mt-1">
                                <span className="flex items-center gap-1"><MapPin className="h-3 w-3" />{sup.location}</span>
                                <span className="flex items-center gap-1"><Clock className="h-3 w-3" />{sup.leadTime}</span>
                                <span className="flex items-center gap-1"><Package className="h-3 w-3" />MOQ: {sup.moq}</span>
                              </div>
                            </div>
                            <div className="flex flex-col items-end gap-2">
                              <span className={cn(
                                "text-[10px] font-bold uppercase tracking-wide px-2 py-0.5 rounded-full border",
                                sup.capacity === 'Available' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' :
                                sup.capacity === 'Limited' ? 'bg-amber-50 text-amber-700 border-amber-200' :
                                'bg-red-50 text-red-700 border-red-200'
                              )}>
                                {sup.capacity}
                              </span>
                              <PriceIndexBar index={sup.priceIndex} />
                            </div>
                          </div>

                          {/* Certs */}
                          <div className="flex flex-wrap gap-1 mb-3">
                            {sup.certifications.map(c => (
                              <span key={c} className="text-[10px] font-medium bg-secondary border border-border text-graphite px-2 py-0.5 rounded">{c}</span>
                            ))}
                          </div>

                          {/* Why matched */}
                          <div className="bg-blue-50/50 border border-blue-100 rounded-xl p-3 mb-3">
                            <p className="text-[10px] font-bold text-blue-700 uppercase tracking-wide mb-2">Why this matched</p>
                            <div className="grid sm:grid-cols-2 gap-y-1 gap-x-4">
                              {sup.matchReasons.map((r, i) => (
                                <div key={i} className="flex items-start gap-1.5 text-[11px] text-blue-900/70">
                                  <CheckCircle2 className="h-3 w-3 text-blue-500 flex-shrink-0 mt-0.5" />
                                  {r}
                                </div>
                              ))}
                            </div>
                          </div>

                          {sup.alternativeNote ? (
                            <div className="flex items-start gap-2 text-[11px] text-steel/70 mb-3">
                              <Lightbulb className="h-3.5 w-3.5 text-amber-500 flex-shrink-0 mt-0.5" />
                              <span><strong>Alternative note:</strong> {sup.alternativeNote}</span>
                            </div>
                          ) : null}

                          <div className="flex gap-2">
                            <Button size="sm" variant={idx === 0 ? "default" : "outline"} className={idx !== 0 ? "border-border" : ""}>
                              Request Quote
                            </Button>
                            <Button size="sm" variant="ghost" className="text-steel">Contact</Button>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Alternative Suggestions */}
              {alternatives.length > 0 ? (
                <div className="bg-white border border-border rounded-2xl p-6">
                  <div className="flex items-center gap-2 mb-4">
                    <Lightbulb className="h-4 w-4 text-amber-500" />
                    <h2 className="font-semibold text-graphite">Alternative Suggestions</h2>
                  </div>
                  <div className="grid sm:grid-cols-2 gap-3">
                    {alternatives.map((alt, i) => (
                      <Link
                        key={i}
                        to={`/copilot?q=${encodeURIComponent(alt)}`}
                        onClick={() => { setQuery(alt); setPhase('processing'); setActiveStep(0); setDoneSteps([]); setResult(null); }}
                        className="flex items-center gap-3 px-4 py-3 rounded-xl border border-border hover:border-primary/30 hover:bg-primary/3 transition-all group"
                      >
                        <Search className="h-4 w-4 text-steel group-hover:text-primary transition-colors flex-shrink-0" />
                        <span className="text-sm text-steel group-hover:text-graphite transition-colors">{alt}</span>
                        <ChevronRight className="h-4 w-4 text-steel/30 group-hover:text-primary ml-auto transition-all group-hover:translate-x-0.5" />
                      </Link>
                    ))}
                  </div>
                </div>
              ) : null}
            </div>

            {/* Copilot Decision Sidebar */}
            <aside className="hidden xl:block w-72 flex-shrink-0 space-y-4">
              {/* Recommendation box */}
              <div className="bg-graphite text-white rounded-2xl p-5">
                <div className="flex items-center gap-2 mb-4">
                  <Star className="h-4 w-4 text-amber-400" />
                  <p className="font-bold text-white text-sm">Copilot Recommendation</p>
                </div>
                <div className="space-y-3 mb-5">
                  <div>
                    <p className="text-[10px] text-white/40 uppercase tracking-widest mb-1">Best Sourcing Path</p>
                    <p className="text-sm font-medium text-white">{summary.suggestedWorkflow}</p>
                  </div>
                  <div>
                    <p className="text-[10px] text-white/40 uppercase tracking-widest mb-1">Recommended Supplier</p>
                    <p className="text-sm font-medium text-white">{topSupplier.name}</p>
                    <p className="text-[11px] text-white/40 mt-0.5">Score: {topSupplier.score}% · {topSupplier.capacity}</p>
                  </div>
                  <div>
                    <p className="text-[10px] text-white/40 uppercase tracking-widest mb-1">Estimated Price</p>
                    <p className="text-sm font-bold text-white">{priceEstimate.low} – {priceEstimate.high}</p>
                    <p className="text-[11px] text-white/40">{priceEstimate.unit}</p>
                  </div>
                  <div>
                    <p className="text-[10px] text-white/40 uppercase tracking-widest mb-1">Expected Lead Time</p>
                    <p className="text-sm font-medium text-white">{topSupplier.leadTime}</p>
                  </div>
                </div>

                <div className="space-y-2">
                  <Button className="w-full bg-white text-graphite hover:bg-white/90 font-semibold" asChild>
                    <Link to={recommendedActionHref}>
                      <Send className="h-3.5 w-3.5 mr-2" />
                      {summary.suggestedWorkflow.includes('RFQ') ? 'Send RFQ' : 'Request Quote'}
                    </Link>
                  </Button>
                  <Button variant="ghost" className="w-full text-white/60 hover:text-white hover:bg-white/10 text-sm">
                    <Bookmark className="h-3.5 w-3.5 mr-2" />
                    Save to Dashboard
                  </Button>
                </div>
              </div>

              {/* Risk assessment */}
              <div className="bg-white border border-border rounded-2xl p-4">
                <p className="text-[11px] font-bold text-steel uppercase tracking-widest mb-3">Risk Assessment</p>
                <div className="space-y-2.5">
                  {[
                    { label: 'Supply Risk', value: 'Low', color: 'text-emerald-600' },
                    { label: 'Lead Time Risk', value: summary.urgency === 'urgent' ? 'Medium' : 'Low', color: summary.urgency === 'urgent' ? 'text-amber-600' : 'text-emerald-600' },
                    { label: 'Price Volatility', value: 'Medium', color: 'text-amber-600' },
                    { label: 'Supplier Availability', value: 'Good', color: 'text-emerald-600' },
                  ].map(r => (
                    <div key={r.label} className="flex items-center justify-between text-sm">
                      <span className="text-steel">{r.label}</span>
                      <span className={cn("font-semibold text-xs", r.color)}>{r.value}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Quick comparisons */}
              <div className="bg-white border border-border rounded-2xl p-4">
                <p className="text-[11px] font-bold text-steel uppercase tracking-widest mb-3">Quick Compare</p>
                <div className="space-y-2">
                  {suppliers.map(s => (
                    <div key={s.id} className="flex items-center gap-2 text-xs">
                      <div className={cn("h-6 w-6 rounded-full flex items-center justify-center text-[10px] font-bold flex-shrink-0",
                        s.score >= 85 ? 'bg-emerald-100 text-emerald-700' : s.score >= 75 ? 'bg-blue-100 text-blue-700' : 'bg-amber-100 text-amber-700'
                      )}>
                        {s.score}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-graphite truncate">{s.name}</p>
                        <p className="text-steel/60">{s.leadTime}</p>
                      </div>
                      <span className={cn("text-[9px] font-bold uppercase px-1.5 py-0.5 rounded border", s.badgeColor.split(' ').slice(0, 3).join(' '))}>{s.badge.split(' ')[0]}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Full search results button */}
              <Button variant="outline" className="w-full border-border" asChild>
                <Link to={`/search?q=${encodeURIComponent(query)}`}>
                  <BarChart3 className="h-4 w-4 mr-2" />
                  Full Search Results
                </Link>
              </Button>
            </aside>
          </div>
        </div>
      </div>
    </Layout>
  );
}
