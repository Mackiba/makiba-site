import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { Loader2, AlertTriangle, Plus, CheckCircle2 } from "lucide-react";
import { Layout } from "@/components/layout/Layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { AiParsedRFQ } from "@/components/SmartIntake";

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

const INDUSTRIES = [
  "Aerospace",
  "Automotive",
  "Medical",
  "Electronics",
  "Industrial",
  "Defense",
  "Consumer",
  "Other",
];

const LEAD_TIME_OPTIONS = [
  "ASAP (Expedited)",
  "1-2 weeks",
  "2-4 weeks",
  "4-6 weeks",
  "6-8 weeks",
  "Flexible",
];

const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || "";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

interface DraftForm {
  companyName: string;
  contactName: string;
  email: string;
  phone: string;
  industry: string;
  category: string;
  manufacturingProcess: string;
  material: string;
  quantity: string;
  targetLeadTime: string;
  tolerance: string;
  surfaceFinish: string;
  certifications: string;
  locationPreference: string;
  notes: string;
}

// ---------------------------------------------------------------------------
// AiFilled badge
// ---------------------------------------------------------------------------

function AiFilledBadge() {
  return (
    <span className="inline-flex items-center gap-1 bg-primary/10 text-primary text-[11px] px-1.5 py-0.5 rounded font-medium ml-1.5">
      <CheckCircle2 className="h-2.5 w-2.5" />
      AI-filled
    </span>
  );
}

// ---------------------------------------------------------------------------
// FieldLabel
// ---------------------------------------------------------------------------

function FieldLabel({
  htmlFor,
  children,
  aiGenerated,
  optional,
}: {
  htmlFor: string;
  children: React.ReactNode;
  aiGenerated?: boolean;
  optional?: boolean;
}) {
  return (
    <Label htmlFor={htmlFor} className="text-steel flex items-center flex-wrap gap-1">
      {children}
      {optional && (
        <span className="text-muted-foreground/60 text-[11px] font-normal">(Optional)</span>
      )}
      {aiGenerated && <AiFilledBadge />}
    </Label>
  );
}

// ---------------------------------------------------------------------------
// Main page
// ---------------------------------------------------------------------------

export default function RFQDraft() {
  const navigate = useNavigate();

  // Load from sessionStorage
  const [parsedRFQ, setParsedRFQ] = useState<AiParsedRFQ | null>(null);
  const [rawText, setRawText] = useState<string>("");

  useEffect(() => {
    const stored = sessionStorage.getItem("rfq_draft");
    if (!stored) {
      navigate("/rfq");
      return;
    }
    try {
      const { parsedRFQ: parsed, rawText: raw } = JSON.parse(stored) as {
        parsedRFQ: AiParsedRFQ;
        rawText: string;
      };
      setParsedRFQ(parsed ?? null);
      setRawText(raw ?? "");
    } catch {
      navigate("/rfq");
    }
  }, [navigate]);

  const [form, setForm] = useState<DraftForm>({
    companyName: "",
    contactName: "",
    email: "",
    phone: "",
    industry: "",
    category: "",
    manufacturingProcess: "",
    material: "",
    quantity: "",
    targetLeadTime: "",
    tolerance: "",
    surfaceFinish: "",
    certifications: "",
    locationPreference: "",
    notes: "",
  });

  // Pre-fill form once parsedRFQ is loaded
  useEffect(() => {
    if (!parsedRFQ) return;
    setForm((prev) => ({
      ...prev,
      category: parsedRFQ.category ?? prev.category,
      manufacturingProcess: parsedRFQ.manufacturingProcess ?? prev.manufacturingProcess,
      material: parsedRFQ.material ?? prev.material,
      quantity: parsedRFQ.quantity ?? prev.quantity,
      targetLeadTime: parsedRFQ.leadTime ?? prev.targetLeadTime,
      tolerance: parsedRFQ.tolerance ?? prev.tolerance,
      surfaceFinish: parsedRFQ.surfaceFinish ?? prev.surfaceFinish,
      certifications: parsedRFQ.certifications ?? prev.certifications,
      locationPreference: parsedRFQ.locationPreference ?? prev.locationPreference,
      notes: parsedRFQ.notes ?? prev.notes,
    }));
  }, [parsedRFQ]);

  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSelect = (name: keyof DraftForm, value: string) => {
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setSubmitError(null);

    try {
      const response = await fetch(`${BACKEND_URL}/api/rfq`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          companyName: form.companyName,
          contactName: form.contactName,
          email: form.email,
          phone: form.phone || undefined,
          industry: form.industry,
          category: form.category,
          quantity: form.quantity,
          material: form.material,
          targetLeadTime: form.targetLeadTime,
          notes: form.notes || undefined,
          rawRequestText: rawText,
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to submit RFQ. Please try again.");
      }

      const json = await response.json();
      const rfqId: string = json?.data?.id;

      sessionStorage.removeItem("rfq_draft");

      if (rfqId) {
        navigate(`/rfq/results/${rfqId}`);
      } else {
        navigate("/rfq/results/unknown");
      }
    } catch (err) {
      setSubmitError(
        err instanceof Error ? err.message : "An unexpected error occurred."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  // Confidence badge config
  const confidenceBadge = (() => {
    const c = parsedRFQ?.confidence;
    if (c === "high")
      return { label: "High Confidence", className: "bg-emerald-100 text-emerald-700 border-emerald-200" };
    if (c === "medium")
      return { label: "Review Suggested", className: "bg-amber-100 text-amber-700 border-amber-200" };
    return { label: "Needs Review", className: "bg-gray-100 text-gray-600 border-gray-200" };
  })();

  const missingFields = parsedRFQ?.missingFields ?? [];

  // Live summary values
  const summaryFields = [
    { label: "Category", value: form.category },
    { label: "Material", value: form.material },
    { label: "Quantity", value: form.quantity },
    { label: "Lead Time", value: form.targetLeadTime },
  ].filter((f) => f.value.trim().length > 0);

  if (!parsedRFQ) {
    // Loading / redirect in progress
    return (
      <Layout>
        <div className="min-h-screen flex items-center justify-center">
          <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      {/* Page header */}
      <section className="hero-industrial py-10 border-b border-border">
        <div className="container mx-auto px-6 md:px-8">
          <div className="max-w-4xl">
            <div className="flex flex-wrap items-center gap-3 mb-3">
              <h1 className="font-display text-display-sm md:text-display-md text-graphite">
                AI-Generated RFQ Draft
              </h1>
              <span
                className={cn(
                  "inline-flex items-center text-xs px-2.5 py-1 rounded-full border font-medium",
                  confidenceBadge.className
                )}
              >
                {confidenceBadge.label}
              </span>
            </div>
            <p className="text-steel text-base mb-4">
              Review and complete the fields below before submitting.
            </p>
            {rawText && (
              <blockquote className="border-l-2 border-primary/30 pl-4 text-sm text-muted-foreground italic">
                "{rawText}"
              </blockquote>
            )}
          </div>
        </div>
      </section>

      <div className="bg-surface-elevated min-h-screen">
        <div className="container mx-auto px-6 md:px-8 py-10">
          <form onSubmit={handleSubmit}>
            <div className="flex flex-col lg:flex-row gap-8 items-start">
              {/* ----------------------------------------------------------------
               * LEFT COLUMN — Editable form
               * ---------------------------------------------------------------- */}
              <div className="flex-1 min-w-0 space-y-8">

                {/* Missing fields callout */}
                {missingFields.length > 0 && (
                  <div className="rounded-xl border border-amber-200 bg-amber-50 p-4">
                    <div className="flex items-start gap-2 mb-3">
                      <AlertTriangle className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
                      <p className="text-sm font-medium text-amber-800">
                        To improve matching accuracy, consider adding:
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {missingFields.map((field) => (
                        <span
                          key={field}
                          className="inline-flex items-center gap-1 text-xs bg-white border border-amber-200 text-amber-700 px-2.5 py-1 rounded-full"
                        >
                          <Plus className="h-3 w-3" />
                          {field}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Section 1 — Contact Information */}
                <div className="bg-white rounded-xl border border-border p-6 space-y-5">
                  <h3 className="font-display font-semibold text-graphite text-base">
                    Contact Information
                  </h3>

                  <div className="grid sm:grid-cols-2 gap-5">
                    <div className="space-y-2">
                      <FieldLabel htmlFor="companyName">Company Name *</FieldLabel>
                      <Input
                        id="companyName"
                        name="companyName"
                        value={form.companyName}
                        onChange={handleChange}
                        placeholder="Your company name"
                        required
                        className="h-11"
                      />
                    </div>
                    <div className="space-y-2">
                      <FieldLabel htmlFor="contactName">Contact Name *</FieldLabel>
                      <Input
                        id="contactName"
                        name="contactName"
                        value={form.contactName}
                        onChange={handleChange}
                        placeholder="Your full name"
                        required
                        className="h-11"
                      />
                    </div>
                  </div>

                  <div className="grid sm:grid-cols-2 gap-5">
                    <div className="space-y-2">
                      <FieldLabel htmlFor="email">Email *</FieldLabel>
                      <Input
                        id="email"
                        name="email"
                        type="email"
                        value={form.email}
                        onChange={handleChange}
                        placeholder="you@company.com"
                        required
                        className="h-11"
                      />
                    </div>
                    <div className="space-y-2">
                      <FieldLabel htmlFor="phone" optional>Phone</FieldLabel>
                      <Input
                        id="phone"
                        name="phone"
                        type="tel"
                        value={form.phone}
                        onChange={handleChange}
                        placeholder="+1 (555) 000-0000"
                        className="h-11"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <FieldLabel htmlFor="industry">Industry *</FieldLabel>
                    <Select
                      value={form.industry}
                      onValueChange={(v) => handleSelect("industry", v)}
                      required
                    >
                      <SelectTrigger className="h-11">
                        <SelectValue placeholder="Select your industry" />
                      </SelectTrigger>
                      <SelectContent>
                        {INDUSTRIES.map((ind) => (
                          <SelectItem key={ind} value={ind}>
                            {ind}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                {/* Section 2 — RFQ Details */}
                <div className="bg-white rounded-xl border border-border p-6 space-y-5">
                  <h3 className="font-display font-semibold text-graphite text-base">
                    RFQ Details
                  </h3>

                  <div className="grid sm:grid-cols-2 gap-5">
                    <div className="space-y-2">
                      <FieldLabel
                        htmlFor="category"
                        aiGenerated={Boolean(parsedRFQ.category)}
                      >
                        Category
                      </FieldLabel>
                      <Input
                        id="category"
                        name="category"
                        value={form.category}
                        onChange={handleChange}
                        placeholder="e.g. CNC Machining"
                        className="h-11"
                      />
                    </div>
                    <div className="space-y-2">
                      <FieldLabel
                        htmlFor="manufacturingProcess"
                        aiGenerated={Boolean(parsedRFQ.manufacturingProcess)}
                        optional
                      >
                        Manufacturing Process
                      </FieldLabel>
                      <Input
                        id="manufacturingProcess"
                        name="manufacturingProcess"
                        value={form.manufacturingProcess}
                        onChange={handleChange}
                        placeholder="e.g. 5-axis milling"
                        className="h-11"
                      />
                    </div>
                  </div>

                  <div className="grid sm:grid-cols-2 gap-5">
                    <div className="space-y-2">
                      <FieldLabel
                        htmlFor="material"
                        aiGenerated={Boolean(parsedRFQ.material)}
                      >
                        Material
                      </FieldLabel>
                      <Input
                        id="material"
                        name="material"
                        value={form.material}
                        onChange={handleChange}
                        placeholder="e.g. 6061 Aluminum"
                        className="h-11"
                      />
                    </div>
                    <div className="space-y-2">
                      <FieldLabel
                        htmlFor="quantity"
                        aiGenerated={Boolean(parsedRFQ.quantity)}
                      >
                        Quantity
                      </FieldLabel>
                      <Input
                        id="quantity"
                        name="quantity"
                        value={form.quantity}
                        onChange={handleChange}
                        placeholder="e.g. 500 units"
                        className="h-11"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <FieldLabel
                      htmlFor="targetLeadTime"
                      aiGenerated={Boolean(parsedRFQ.leadTime)}
                    >
                      Target Lead Time
                    </FieldLabel>
                    <Select
                      value={form.targetLeadTime}
                      onValueChange={(v) => handleSelect("targetLeadTime", v)}
                    >
                      <SelectTrigger className="h-11">
                        <SelectValue placeholder="Select or type lead time" />
                      </SelectTrigger>
                      <SelectContent>
                        {LEAD_TIME_OPTIONS.map((opt) => (
                          <SelectItem key={opt} value={opt}>
                            {opt}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="grid sm:grid-cols-2 gap-5">
                    <div className="space-y-2">
                      <FieldLabel
                        htmlFor="tolerance"
                        aiGenerated={Boolean(parsedRFQ.tolerance)}
                        optional
                      >
                        Tolerance
                      </FieldLabel>
                      <Input
                        id="tolerance"
                        name="tolerance"
                        value={form.tolerance}
                        onChange={handleChange}
                        placeholder="e.g. ±0.005 in"
                        className="h-11"
                      />
                    </div>
                    <div className="space-y-2">
                      <FieldLabel
                        htmlFor="surfaceFinish"
                        aiGenerated={Boolean(parsedRFQ.surfaceFinish)}
                        optional
                      >
                        Surface Finish
                      </FieldLabel>
                      <Input
                        id="surfaceFinish"
                        name="surfaceFinish"
                        value={form.surfaceFinish}
                        onChange={handleChange}
                        placeholder="e.g. Anodized Type II"
                        className="h-11"
                      />
                    </div>
                  </div>

                  <div className="grid sm:grid-cols-2 gap-5">
                    <div className="space-y-2">
                      <FieldLabel
                        htmlFor="certifications"
                        aiGenerated={Boolean(parsedRFQ.certifications)}
                        optional
                      >
                        Certifications Required
                      </FieldLabel>
                      <Input
                        id="certifications"
                        name="certifications"
                        value={form.certifications}
                        onChange={handleChange}
                        placeholder="e.g. AS9100, ISO9001"
                        className="h-11"
                      />
                    </div>
                    <div className="space-y-2">
                      <FieldLabel
                        htmlFor="locationPreference"
                        aiGenerated={Boolean(parsedRFQ.locationPreference)}
                        optional
                      >
                        Location Preference
                      </FieldLabel>
                      <Input
                        id="locationPreference"
                        name="locationPreference"
                        value={form.locationPreference}
                        onChange={handleChange}
                        placeholder="e.g. Midwest, Southeast"
                        className="h-11"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <FieldLabel
                      htmlFor="notes"
                      aiGenerated={Boolean(parsedRFQ.notes)}
                      optional
                    >
                      Additional Notes
                    </FieldLabel>
                    <Textarea
                      id="notes"
                      name="notes"
                      value={form.notes}
                      onChange={handleChange}
                      placeholder="Any additional requirements, special handling, packaging needs..."
                      rows={4}
                      className="min-h-[100px]"
                    />
                  </div>
                </div>

                {/* Submit */}
                <div className="bg-white rounded-xl border border-border p-6">
                  {submitError && (
                    <div className="mb-4 p-3 bg-destructive/10 text-destructive rounded-lg text-sm">
                      {submitError}
                    </div>
                  )}

                  <Button
                    type="submit"
                    size="lg"
                    className="w-full h-12"
                    disabled={isSubmitting}
                  >
                    {isSubmitting ? (
                      <span className="flex items-center gap-2">
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Submitting and matching suppliers...
                      </span>
                    ) : (
                      "Confirm and Submit RFQ"
                    )}
                  </Button>

                  <p className="mt-3 text-xs text-muted-foreground text-center">
                    By submitting, your RFQ will be matched against verified U.S.
                    suppliers.
                  </p>
                </div>
              </div>

              {/* ----------------------------------------------------------------
               * RIGHT COLUMN — Sticky summary sidebar
               * ---------------------------------------------------------------- */}
              <div className="w-full lg:w-80 shrink-0 lg:sticky lg:top-6 space-y-4">
                {/* Summary card */}
                <div className="bg-white rounded-xl border border-border p-5">
                  <p className="text-xs font-semibold tracking-widest uppercase text-muted-foreground mb-4">
                    RFQ Summary
                  </p>

                  {summaryFields.length > 0 ? (
                    <div className="space-y-3">
                      {summaryFields.map((field) => (
                        <div key={field.label} className="flex items-start justify-between gap-2">
                          <span className="text-xs text-muted-foreground shrink-0">
                            {field.label}
                          </span>
                          <span className="text-xs font-medium text-foreground text-right line-clamp-2">
                            {field.value}
                          </span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-xs text-muted-foreground">
                      Fill in the fields to see a live summary.
                    </p>
                  )}

                  {missingFields.length > 0 && (
                    <div className="mt-4 pt-4 border-t border-border">
                      <p className="text-xs text-amber-600 font-medium">
                        {missingFields.length} field
                        {missingFields.length !== 1 ? "s" : ""} could improve
                        matching
                      </p>
                    </div>
                  )}
                </div>

                {/* Matching preview */}
                <div className="bg-white rounded-xl border border-border p-5">
                  <p className="text-xs font-semibold tracking-widest uppercase text-muted-foreground mb-3">
                    Matching Preview
                  </p>
                  <p className="text-sm text-steel leading-relaxed">
                    Once submitted, our AI will match your RFQ against{" "}
                    <span className="font-semibold text-foreground">18+</span>{" "}
                    verified U.S. suppliers in real time.
                  </p>
                </div>

                {/* Back link */}
                <div className="text-center">
                  <Link
                    to="/rfq"
                    className="text-xs text-muted-foreground hover:text-primary underline underline-offset-2 transition-colors"
                  >
                    Use the full RFQ form instead
                  </Link>
                </div>
              </div>
            </div>
          </form>
        </div>
      </div>
    </Layout>
  );
}
