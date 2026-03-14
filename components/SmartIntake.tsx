import { useState, useEffect, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Sparkles, CheckCircle2, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/api";
import { cn } from "@/lib/utils";
import { SupplierMatchPreview } from "@/components/SupplierMatchPreview";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface AiParsedRFQ {
  category?: string;
  material?: string;
  quantity?: string;
  leadTime?: string;
  manufacturingProcess?: string;
  tolerance?: string;
  surfaceFinish?: string;
  certifications?: string;
  locationPreference?: string;
  notes?: string;
  missingFields?: string[];
  routeToSupplierDiscovery?: boolean;
  supplierDiscoveryFilters?: {
    category?: string;
    region?: string;
    certifications?: string;
  };
  confidence?: "high" | "medium" | "low";
}

export interface SmartIntakeProps {
  variant?: "hero" | "page";
  onDraftReady?: (draft: AiParsedRFQ, rawText: string) => void;
  showRfqLink?: boolean;
  className?: string;
}

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

const PARSING_STEPS = [
  { label: "Parsing sourcing requirements", doneAfterMs: 2000 },
  { label: "Identifying manufacturing category", doneAfterMs: 2600 },
  { label: "Structuring RFQ fields", doneAfterMs: 3200 },
];

// ---------------------------------------------------------------------------
// ParseStep sub-component
// ---------------------------------------------------------------------------

function ParseStep({
  label,
  isDone,
  isActive,
  index,
}: {
  label: string;
  isDone: boolean;
  isActive: boolean;
  index: number;
}) {
  return (
    <div
      className={cn(
        "flex items-center gap-3 py-2 transition-opacity duration-300",
        !isActive && !isDone && "opacity-40"
      )}
      style={{ animationDelay: `${index * 0.6}s` }}
    >
      <div className="h-5 w-5 shrink-0 flex items-center justify-center">
        {isDone ? (
          <CheckCircle2 className="h-4 w-4 text-emerald-500" />
        ) : isActive ? (
          <span className="relative flex h-3 w-3">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-60" />
            <span className="relative inline-flex rounded-full h-3 w-3 bg-primary" />
          </span>
        ) : (
          <span className="h-3 w-3 rounded-full border-2 border-border" />
        )}
      </div>
      <span
        className={cn(
          "text-sm transition-colors duration-300",
          isDone && "text-muted-foreground",
          isActive && "text-foreground font-medium",
          !isActive && !isDone && "text-muted-foreground"
        )}
      >
        {label}
      </span>
    </div>
  );
}

// ---------------------------------------------------------------------------
// SmartIntake
// ---------------------------------------------------------------------------

export function SmartIntake({
  variant = "hero",
  onDraftReady,
  showRfqLink = false,
  className,
}: SmartIntakeProps) {
  const navigate = useNavigate();
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const [text, setText] = useState<string>("");
  const [status, setStatus] = useState<"idle" | "parsing" | "done">("idle");
  const [error, setError] = useState<string | null>(null);
  const [completedSteps, setCompletedSteps] = useState<number[]>([]);
  const [activeStep, setActiveStep] = useState<number>(0);
  const [draftPath, setDraftPath] = useState<string | null>(null);
  const [uploadState, setUploadState] = useState<'idle' | 'analyzing' | 'done'>('idle');
  const [uploadStep, setUploadStep] = useState(0);
  const [uploadedFileName, setUploadedFileName] = useState<string | null>(null);

  const uploadSteps = [
    'Analyzing drawing…',
    'Extracting manufacturing parameters',
    'Identifying process and material',
  ];

  // Run step timers only when parsing begins
  useEffect(() => {
    if (status !== "parsing") return;

    const timers: ReturnType<typeof setTimeout>[] = [];

    PARSING_STEPS.forEach((step, i) => {
      // Activate each step at offset delays
      const activateAt = i === 0 ? 0 : i * 600;
      timers.push(
        setTimeout(() => {
          setActiveStep(i);
        }, activateAt)
      );

      // Mark done after doneAfterMs
      timers.push(
        setTimeout(() => {
          setCompletedSteps((prev) => [...prev, i]);
        }, step.doneAfterMs)
      );
    });

    return () => timers.forEach(clearTimeout);
  }, [status]);

  const handleAnalyze = async () => {
    const trimmed = text.trim();
    if (!trimmed) {
      setError("Please describe what you need before analyzing.");
      return;
    }

    setError(null);
    setStatus("parsing");
    setCompletedSteps([]);
    setActiveStep(0);

    const startTime = Date.now();

    try {
      const parsed = await api.post<AiParsedRFQ>("/api/ai/parse-rfq", {
        text: trimmed,
      });

      // Ensure minimum display time of 3.4s so the animation completes
      const elapsed = Date.now() - startTime;
      const remaining = Math.max(0, 3400 - elapsed);

      setTimeout(() => {
        setStatus("done");

        // Store in sessionStorage for draft page
        sessionStorage.setItem(
          "rfq_draft",
          JSON.stringify({ parsedRFQ: parsed, rawText: trimmed })
        );

        // Call optional callback
        if (onDraftReady) {
          onDraftReady(parsed, trimmed);
        }

        // Route based on AI decision
        if (parsed.routeToSupplierDiscovery) {
          const params = new URLSearchParams();
          if (parsed.supplierDiscoveryFilters?.category) {
            params.set("category", parsed.supplierDiscoveryFilters.category);
          }
          if (parsed.supplierDiscoveryFilters?.region) {
            params.set("region", parsed.supplierDiscoveryFilters.region);
          }
          if (parsed.supplierDiscoveryFilters?.certifications) {
            params.set(
              "certifications",
              parsed.supplierDiscoveryFilters.certifications
            );
          }
          const query = params.toString();
          navigate(query ? `/marketplace?${query}` : "/marketplace");
        } else {
          const path = `/rfq/draft?raw=${encodeURIComponent(trimmed)}`;
          // Hero variant: show supplier preview inline instead of navigating away
          if (variant === "hero") {
            setDraftPath(path);
          } else {
            navigate(path);
          }
        }
      }, remaining);
    } catch {
      setStatus("idle");
      setError(
        "Unable to analyze your request. Please try again or use the full RFQ form."
      );
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
      e.preventDefault();
      void handleAnalyze();
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadedFileName(file.name);
    setUploadState('analyzing');
    setUploadStep(0);

    // Simulate sequential analysis steps
    const t1 = setTimeout(() => setUploadStep(1), 1200);
    const t2 = setTimeout(() => setUploadStep(2), 2400);
    const t3 = setTimeout(() => setUploadState('done'), 3600);

    // Store timers for cleanup (just let them run - no cleanup needed for one-time use)
    return () => { clearTimeout(t1); clearTimeout(t2); clearTimeout(t3); };
  };

  // ---------------------------------------------------------------------------
  // Derived flags — captured before any early returns so TS doesn't narrow them away
  // ---------------------------------------------------------------------------

  const isParsing = status === "parsing";
  const isDoneStatus = status === "done";
  const showParsingUI = isParsing || isDoneStatus;
  const minH = variant === "hero" ? "min-h-[140px]" : "min-h-[160px]";

  const containerClass = cn(
    variant === "hero"
      ? "bg-white rounded-2xl shadow-xl border border-border/50 p-6"
      : "bg-white rounded-xl border border-border p-6",
    className
  );

  // ---------------------------------------------------------------------------
  // Render
  // ---------------------------------------------------------------------------

  return (
    <div>
      <div className={containerClass}>
        <div className="flex items-center gap-1.5 mb-3">
          <Sparkles className="h-3.5 w-3.5 text-primary" />
          <p className="text-primary font-semibold text-xs tracking-widest uppercase">
            AI Sourcing Assistant
          </p>
        </div>

        {showParsingUI ? (
          <>
            {/* Original request quote */}
            <div className="bg-secondary/60 rounded-lg px-4 py-2.5 mb-5 border border-border">
              <p className="text-sm text-muted-foreground italic line-clamp-2">
                "{text.trim()}"
              </p>
            </div>

            {/* Steps */}
            <div className="space-y-0.5">
              {PARSING_STEPS.map((step, i) => {
                const done = completedSteps.includes(i);
                const active = activeStep === i && !done;
                return (
                  <ParseStep
                    key={i}
                    index={i}
                    label={step.label}
                    isDone={done}
                    isActive={active}
                  />
                );
              })}
            </div>
          </>
        ) : (
          <>
            {/* Textarea */}
            <textarea
              ref={textareaRef}
              value={text}
              onChange={(e) => {
                setText(e.target.value);
                if (error) setError(null);
              }}
              onKeyDown={handleKeyDown}
              placeholder='Example: "CNC aluminum housing, 500 pcs, ±0.02 tolerance, 2 week lead time"'
              className={cn(
                "w-full resize-none rounded-lg border border-border bg-white px-4 py-3.5 text-base text-foreground placeholder:text-muted-foreground/70",
                "focus:outline-none focus:ring-2 focus:ring-primary/25 focus:border-primary",
                "transition-colors duration-150",
                minH
              )}
            />

            {/* Error */}
            {error !== null && (
              <p className="mt-1.5 text-xs text-destructive">{error}</p>
            )}

            {/* Upload Drawing section */}
            <div className="mt-3">
              <label className="flex items-center gap-3 px-4 py-3 border border-dashed border-border rounded-xl cursor-pointer hover:border-primary/40 hover:bg-secondary/40 transition-all group">
                <input
                  type="file"
                  accept=".step,.stp,.pdf,.dxf,.dwg"
                  className="hidden"
                  onChange={handleFileUpload}
                />
                <div className="h-8 w-8 rounded-lg bg-secondary border border-border flex items-center justify-center group-hover:bg-primary/5 group-hover:border-primary/30 transition-all flex-shrink-0">
                  <Upload className="h-4 w-4 text-steel group-hover:text-primary transition-colors" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-graphite group-hover:text-primary transition-colors">
                    {uploadState === 'idle' ? 'Upload Drawing' : uploadState === 'analyzing' ? uploadSteps[uploadStep] : 'Drawing analyzed'}
                  </p>
                  <p className="text-[11px] text-steel/60 mt-0.5">
                    {uploadState === 'idle' ? 'Supported formats: STEP, PDF, DXF' : uploadState === 'done' ? uploadedFileName ?? 'File ready' : 'Processing...'}
                  </p>
                </div>
                {uploadState === 'analyzing' && (
                  <span className="relative flex h-3 w-3 shrink-0">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-60" />
                    <span className="relative inline-flex rounded-full h-3 w-3 bg-primary" />
                  </span>
                )}
                {uploadState === 'done' && (
                  <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />
                )}
              </label>
            </div>

            {/* Button + inline fallback link */}
            <div className="mt-4 flex flex-col gap-2">
              <Button
                onClick={handleAnalyze}
                className="w-full gap-2 h-11 text-sm font-semibold"
                disabled={isParsing}
              >
                <Sparkles className="h-4 w-4" />
                Generate RFQ with AI
              </Button>
              {showRfqLink && (
                <p className="text-center text-[11px] text-muted-foreground/50">
                  or{" "}
                  <Link
                    to="/rfq"
                    className="underline underline-offset-2 hover:text-primary transition-colors"
                  >
                    complete the full RFQ form →
                  </Link>
                </p>
              )}
            </div>
          </>
        )}
      </div>

      {/* Supplier match preview — shown after successful parse in hero mode */}
      {draftPath !== null && (
        <SupplierMatchPreview rfqDraftPath={draftPath} />
      )}
    </div>
  );
}
