import { useState } from "react";
import { useParams, Link } from "react-router-dom";
import { Layout } from "@/components/layout/Layout";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { runMatching, type MatchResult } from "@/lib/matching-engine";
import { SupplierMatchPanel } from "@/components/sourcing/SupplierMatchPanel";
import {
  ChevronLeft,
  ChevronRight,
  Edit3,
  Send,
  Archive,
  Star,
  CheckCircle2,
  Clock,
  Users,
  Package,
  MessageSquare,
  Sparkles,
  FileText,
  FolderOpen,
  Activity,
  Shield,
  MapPin,
  DollarSign,
  AlertCircle,
  Zap,
  Brain,
  TrendingUp,
  Plus,
  Trash2,
  Download,
  Eye,
  Upload,
  X,
  BarChart3,
  ChevronDown,
} from "lucide-react";

// ─── Mock Data ────────────────────────────────────────────────────────────────

const PROJECT = {
  id: "p1",
  name: "CNC Aluminum Housing – 500 pcs",
  category: "Custom Manufacturing",
  description:
    "Precision CNC machined aluminum housing for industrial control unit. IP65 rated, ±0.02mm tolerance, anodized finish.",
  status: "Active",
  stage: "quotes" as const,
  createdAt: "March 11, 2026",
  updatedAt: "2 hours ago",
  targetLeadTime: "2 weeks",
  estimatedPrice: "$8.20 – $10.50/pc",
  matchedSuppliers: 3,
  quotesReceived: 2,
  shortlisted: 1,
  filesUploaded: 2,
  messagesSent: 4,
};

const STAGES = ["search", "rfq", "quotes", "shortlist", "order"] as const;
type Stage = (typeof STAGES)[number];

const STAGE_LABELS: Record<Stage, string> = {
  search: "Search",
  rfq: "RFQ",
  quotes: "Quotes",
  shortlist: "Shortlist",
  order: "Order",
};

const SUPPLIERS = [
  {
    id: 1,
    name: "Apex CNC Technologies",
    location: "Cleveland, OH",
    score: 94,
    verified: true,
    certs: ["ISO 9001", "AS9100", "ITAR"],
    leadTime: "2 weeks",
    capacity: "Available",
    capabilities: ["5-Axis CNC", "Swiss CNC", "Titanium", "Aluminum", "Stainless"],
    reason:
      "Highest compatibility score. Full aerospace certification stack. Confirmed available capacity for Q2.",
  },
  {
    id: 2,
    name: "Precision Dynamics LLC",
    location: "Detroit, MI",
    score: 87,
    verified: true,
    certs: ["ISO 9001", "AS9100"],
    leadTime: "3 weeks",
    capacity: "Limited",
    capabilities: ["CNC Milling", "CNC Turning", "Aluminum", "Steel"],
    reason:
      "Strong CNC capability and material match. Slightly longer lead time. Capacity may be limited in 2 weeks.",
  },
  {
    id: 3,
    name: "Great Lakes Manufacturing",
    location: "Indianapolis, IN",
    score: 81,
    verified: true,
    certs: ["ISO 9001", "RoHS"],
    leadTime: "10 days",
    capacity: "Available",
    capabilities: ["High-Speed Milling", "Aluminum", "6061 alloy", "Prototypes"],
    reason:
      "Fastest lead time option. Excellent for 6061-T6 aluminum. Less aerospace experience but strong precision track record.",
  },
];

const QUOTES = [
  {
    id: 1,
    supplier: "Apex CNC Technologies",
    location: "Cleveland, OH",
    price: 9.2,
    unit: "per pc",
    leadTime: "14 days",
    moq: 500,
    region: "Midwest",
    certs: ["ISO 9001", "AS9100"],
    status: "shortlisted" as const,
    receivedAt: "2 hours ago",
    aiScore: 94,
    tags: ["Best Match"],
  },
  {
    id: 2,
    supplier: "Precision Dynamics LLC",
    location: "Detroit, MI",
    price: 10.5,
    unit: "per pc",
    leadTime: "18 days",
    moq: 250,
    region: "Midwest",
    certs: ["ISO 9001"],
    status: "received" as const,
    receivedAt: "Yesterday",
    aiScore: 87,
    tags: [],
  },
  {
    id: 3,
    supplier: "Great Lakes Manufacturing",
    location: "Indianapolis, IN",
    price: null,
    unit: "—",
    leadTime: "—",
    moq: null,
    region: "Midwest",
    certs: ["ISO 9001"],
    status: "awaiting" as const,
    receivedAt: "—",
    aiScore: 81,
    tags: ["Fastest Lead Time"],
  },
];

const MESSAGES = [
  {
    id: 1,
    type: "system" as const,
    text: "RFQ sent to Apex CNC Technologies",
    time: "March 12, 2026 · 9:00 AM",
  },
  {
    id: 2,
    type: "supplier" as const,
    supplier: "Apex CNC Technologies",
    text: "Received your RFQ. We can accommodate the 500-unit order at $9.20/pc with ±0.02 tolerance. 14 business day lead time.",
    time: "March 12 · 2:30 PM",
  },
  {
    id: 3,
    type: "buyer" as const,
    text: "Thank you. Can you confirm the 2-week lead time and provide a formal quote?",
    time: "March 12 · 3:15 PM",
  },
  {
    id: 4,
    type: "supplier" as const,
    supplier: "Apex CNC Technologies",
    text: "Formal quote attached. Lead time is 14 business days from PO. Quote valid for 30 days. $9.20/pc for 500 units, $8.80/pc for 1,000+.",
    time: "March 13 · 10:00 AM",
  },
  {
    id: 5,
    type: "system" as const,
    text: "Quote received from Apex CNC Technologies — $9.20/pc",
    time: "March 13 · 10:01 AM",
  },
];

const FILES = [
  {
    id: 1,
    name: "housing_v2.step",
    type: "STEP",
    size: "4.2 MB",
    uploadedAt: "March 11, 2026",
    uploadedBy: "You",
  },
  {
    id: 2,
    name: "housing_spec_v1.pdf",
    type: "PDF",
    size: "1.1 MB",
    uploadedAt: "March 11, 2026",
    uploadedBy: "You",
  },
];

const ACTIVITY = [
  {
    id: 1,
    color: "bg-blue-400",
    title: "Project created",
    desc: "CNC Aluminum Housing project opened",
    time: "March 11, 2026",
  },
  {
    id: 2,
    color: "bg-slate-400",
    title: "AI Search completed",
    desc: "Query: 'CNC aluminum housing 500 pcs ±0.02 tolerance' — 3 suppliers matched",
    time: "March 11 · 9:30 AM",
  },
  {
    id: 3,
    color: "bg-blue-400",
    title: "RFQ drafted",
    desc: "Part description, material (6061-T6), quantity (500), and tolerances added",
    time: "March 11 · 10:15 AM",
  },
  {
    id: 4,
    color: "bg-indigo-400",
    title: "RFQ sent to 3 suppliers",
    desc: "Apex CNC, Precision Dynamics, Great Lakes Manufacturing",
    time: "March 12 · 9:00 AM",
  },
  {
    id: 5,
    color: "bg-emerald-400",
    title: "Quote received — Apex CNC Technologies",
    desc: "$9.20/pc, 14 day lead time, 500 unit MOQ",
    time: "March 13 · 10:00 AM",
  },
  {
    id: 6,
    color: "bg-emerald-400",
    title: "Quote received — Precision Dynamics LLC",
    desc: "$10.50/pc, 18 day lead time, 250 unit MOQ",
    time: "March 13 · 3:45 PM",
  },
  {
    id: 7,
    color: "bg-violet-400",
    title: "Apex CNC shortlisted",
    desc: "Added to shortlist based on AI recommendation",
    time: "March 14 · 11:00 AM",
  },
];

// ─── Sub-components ───────────────────────────────────────────────────────────

function StagePill({
  stage,
  index,
  currentStage,
  isActive,
  onClick,
}: {
  stage: Stage;
  index: number;
  currentStage: Stage;
  isActive: boolean;
  onClick: () => void;
}) {
  const currentIdx = STAGES.indexOf(currentStage);
  const stageIdx = STAGES.indexOf(stage);
  const isCompleted = stageIdx < currentIdx;
  const isCurrent = stage === currentStage;

  return (
    <button
      onClick={onClick}
      className={cn(
        "flex items-center gap-2 px-3.5 py-2 rounded-full border text-xs font-semibold whitespace-nowrap transition-all",
        isActive && isCurrent
          ? "bg-amber-500 border-amber-500 text-white shadow-sm"
          : isActive && isCompleted
          ? "bg-primary border-primary text-white shadow-sm"
          : isActive
          ? "bg-secondary border-primary/40 text-primary"
          : isCompleted
          ? "bg-white border-emerald-200 text-emerald-700 hover:border-emerald-300"
          : isCurrent
          ? "bg-amber-50 border-amber-300 text-amber-700 hover:bg-amber-100"
          : "bg-secondary border-border text-steel/60 hover:text-steel"
      )}
    >
      {isCompleted ? (
        <CheckCircle2 className="h-3.5 w-3.5 flex-shrink-0 text-emerald-500" />
      ) : (
        <span
          className={cn(
            "w-4 h-4 rounded-full flex items-center justify-center text-[10px] font-bold flex-shrink-0",
            isActive && isCurrent
              ? "bg-white/20 text-white"
              : isCurrent
              ? "bg-amber-200 text-amber-800"
              : "bg-border/60 text-steel/60"
          )}
        >
          {index + 1}
        </span>
      )}
      {STAGE_LABELS[stage]}
    </button>
  );
}

// ─── Overview Tab ─────────────────────────────────────────────────────────────

function OverviewTab() {
  const stats = [
    {
      label: "Matched Suppliers",
      value: PROJECT.matchedSuppliers,
      icon: Users,
      color: "text-blue-600",
      bg: "bg-blue-50",
      border: "border-blue-100",
    },
    {
      label: "Quotes Received",
      value: PROJECT.quotesReceived,
      icon: DollarSign,
      color: "text-emerald-600",
      bg: "bg-emerald-50",
      border: "border-emerald-100",
    },
    {
      label: "Shortlisted",
      value: PROJECT.shortlisted,
      icon: Star,
      color: "text-amber-600",
      bg: "bg-amber-50",
      border: "border-amber-100",
    },
    {
      label: "Target Lead Time",
      value: PROJECT.targetLeadTime,
      icon: Clock,
      color: "text-slate-600",
      bg: "bg-slate-50",
      border: "border-slate-100",
    },
  ];

  const details = [
    { label: "Part Description", value: "CNC Aluminum Housing – 500 pcs" },
    { label: "Category", value: "Custom Manufacturing" },
    { label: "Material", value: "6061-T6 Aluminum" },
    { label: "Quantity", value: "500 units" },
    { label: "Tolerance", value: "±0.02mm" },
    { label: "Surface Finish", value: "Anodized (Type II)" },
    { label: "Lead Time Target", value: "2 weeks" },
    { label: "Special Requirements", value: "IP65 rated enclosure" },
    { label: "Region Preference", value: "Midwest / Northeast" },
    { label: "Estimated Price", value: "$8.20 – $10.50/pc" },
  ];

  const receivedQuotes = QUOTES.filter((q) => q.status !== "awaiting");

  return (
    <div className="space-y-5">
      {/* Stats row */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-3">
        {stats.map((s) => {
          const Icon = s.icon;
          return (
            <div
              key={s.label}
              className={cn(
                "bg-white border rounded-xl p-4 hover:shadow-sm transition-all",
                s.border
              )}
            >
              <div className={cn("inline-flex p-2 rounded-lg mb-3", s.bg)}>
                <Icon className={cn("h-4 w-4", s.color)} />
              </div>
              <p className="text-2xl font-bold text-graphite">{s.value}</p>
              <p className="text-xs text-steel mt-0.5">{s.label}</p>
            </div>
          );
        })}
      </div>

      {/* AI Summary Panel */}
      <div className="bg-gradient-to-br from-blue-50 to-indigo-50 border border-blue-200 rounded-xl p-5">
        <div className="flex items-center gap-2.5 mb-3">
          <div className="w-7 h-7 rounded-lg bg-blue-600 flex items-center justify-center">
            <Sparkles className="h-4 w-4 text-white" />
          </div>
          <p className="text-sm font-bold text-blue-900">Makiba AI Project Summary</p>
        </div>
        <p className="text-sm text-blue-800 leading-relaxed mb-4">
          Best current option: <span className="font-semibold">Apex CNC Technologies</span> — 94%
          compatibility, AS9100 certified, available capacity. Quote at $9.20/pc for 500 units
          (14-day lead time) is within your target window. Recommend requesting formal shortlist
          confirmation.
        </p>
        <div className="flex items-center gap-3">
          <span className="text-xs font-semibold text-blue-700">Confidence</span>
          <div className="flex-1 h-2 bg-blue-200 rounded-full overflow-hidden">
            <div className="h-full w-[94%] bg-blue-600 rounded-full" />
          </div>
          <span className="text-xs font-bold text-blue-700">94%</span>
        </div>
      </div>

      {/* Project Details */}
      <div className="bg-white border border-border rounded-xl overflow-hidden">
        <div className="px-5 py-3.5 border-b border-border bg-secondary/30 flex items-center gap-2">
          <FileText className="h-4 w-4 text-steel" />
          <p className="text-sm font-semibold text-graphite">Project Details</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-border">
          <div className="divide-y divide-border">
            {details.slice(0, 5).map((d) => (
              <div key={d.label} className="flex items-start px-5 py-3 gap-4">
                <span className="w-36 flex-shrink-0 text-xs font-medium text-steel pt-0.5">
                  {d.label}
                </span>
                <span className="text-sm text-graphite font-medium flex-1">{d.value}</span>
              </div>
            ))}
          </div>
          <div className="divide-y divide-border">
            {details.slice(5).map((d) => (
              <div key={d.label} className="flex items-start px-5 py-3 gap-4">
                <span className="w-36 flex-shrink-0 text-xs font-medium text-steel pt-0.5">
                  {d.label}
                </span>
                <span className="text-sm text-graphite font-medium flex-1">{d.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent Quotes */}
      <div className="bg-white border border-border rounded-xl overflow-hidden">
        <div className="px-5 py-3.5 border-b border-border bg-secondary/30 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <DollarSign className="h-4 w-4 text-steel" />
            <p className="text-sm font-semibold text-graphite">Recent Quotes</p>
          </div>
          <button className="text-xs text-primary font-medium hover:underline flex items-center gap-1">
            View all quotes <ChevronRight className="h-3 w-3" />
          </button>
        </div>
        <div className="divide-y divide-border">
          {receivedQuotes.map((q) => (
            <div key={q.id} className="flex items-center px-5 py-3.5 gap-4">
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-graphite leading-tight">{q.supplier}</p>
                <p className="text-xs text-steel mt-0.5">{q.location}</p>
              </div>
              <div className="text-right flex-shrink-0">
                <p className="text-base font-bold text-graphite">${q.price?.toFixed(2)}/pc</p>
                <p className="text-xs text-steel">{q.leadTime}</p>
              </div>
              <span
                className={cn(
                  "text-xs font-semibold px-2.5 py-1 rounded-full border flex-shrink-0",
                  q.status === "shortlisted"
                    ? "bg-violet-50 text-violet-700 border-violet-200"
                    : "bg-emerald-50 text-emerald-700 border-emerald-200"
                )}
              >
                {q.status === "shortlisted" ? "Shortlisted" : "Received"}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ─── RFQ Tab ──────────────────────────────────────────────────────────────────

function RFQTab() {
  const rfqFields = [
    { label: "Part Description", value: "CNC Aluminum Housing – 500 pcs" },
    { label: "Category", value: "Custom Manufacturing" },
    { label: "Material", value: "6061-T6 Aluminum" },
    { label: "Quantity", value: "500 units" },
    { label: "Tolerance", value: "±0.02mm" },
    { label: "Surface Finish", value: "Anodized (Type II)" },
    { label: "Lead Time Target", value: "2 weeks" },
    {
      label: "Special Requirements",
      value: "IP65 rated enclosure, military-grade anodizing preferred",
    },
    { label: "Region Preference", value: "Midwest / Northeast U.S." },
  ];

  const responseStatus = [
    { supplier: "Apex CNC Technologies", status: "received", response: "$9.20/pc" },
    { supplier: "Precision Dynamics", status: "received", response: "$10.50/pc" },
    { supplier: "Great Lakes Mfg", status: "awaiting", response: "—" },
  ];

  return (
    <div className="space-y-5">
      {/* Sent banner */}
      <div className="flex items-center gap-3 bg-emerald-50 border border-emerald-200 rounded-xl px-4 py-3">
        <CheckCircle2 className="h-4 w-4 text-emerald-600 flex-shrink-0" />
        <p className="text-sm font-semibold text-emerald-800">
          RFQ sent to 3 suppliers · 2 of 3 responded
        </p>
      </div>

      {/* RFQ Fields */}
      <div className="bg-white border border-border rounded-xl overflow-hidden">
        <div className="px-5 py-3.5 border-b border-border bg-secondary/30 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <FileText className="h-4 w-4 text-steel" />
            <p className="text-sm font-semibold text-graphite">RFQ-2026-001</p>
          </div>
          <span className="text-[10px] px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 font-semibold">
            Sent
          </span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-border">
          <div className="divide-y divide-border">
            {rfqFields.slice(0, Math.ceil(rfqFields.length / 2)).map((f) => (
              <div key={f.label} className="flex items-start px-5 py-3 gap-3">
                <span className="w-36 flex-shrink-0 text-xs font-medium text-steel pt-0.5">
                  {f.label}
                </span>
                <span className="text-sm text-graphite flex-1">{f.value}</span>
              </div>
            ))}
          </div>
          <div className="divide-y divide-border">
            {rfqFields.slice(Math.ceil(rfqFields.length / 2)).map((f) => (
              <div key={f.label} className="flex items-start px-5 py-3 gap-3">
                <span className="w-36 flex-shrink-0 text-xs font-medium text-steel pt-0.5">
                  {f.label}
                </span>
                <span className="text-sm text-graphite flex-1">{f.value}</span>
              </div>
            ))}
            <div className="flex items-start px-5 py-3 gap-3">
              <span className="w-36 flex-shrink-0 text-xs font-medium text-steel pt-0.5">
                Attached Files
              </span>
              <div className="flex flex-wrap gap-2">
                {FILES.map((f) => (
                  <span
                    key={f.id}
                    className={cn(
                      "inline-flex items-center gap-1.5 text-xs px-2.5 py-1.5 rounded-lg border font-medium",
                      f.type === "STEP"
                        ? "bg-blue-50 text-blue-700 border-blue-200"
                        : "bg-red-50 text-red-700 border-red-200"
                    )}
                  >
                    <FileText className="h-3 w-3" />
                    {f.name}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* AI RFQ Notes */}
      <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex gap-3">
        <AlertCircle className="h-4 w-4 text-amber-600 flex-shrink-0 mt-0.5" />
        <div>
          <p className="text-sm font-semibold text-amber-800 mb-1">AI RFQ Notes</p>
          <p className="text-sm text-amber-700 leading-relaxed">
            Your RFQ is well-structured. Consider adding: packaging requirements and first article
            inspection (FAI) criteria. This could improve quote accuracy.
          </p>
        </div>
      </div>

      {/* Response Status Table */}
      <div className="bg-white border border-border rounded-xl overflow-hidden">
        <div className="px-5 py-3.5 border-b border-border bg-secondary/30">
          <p className="text-sm font-semibold text-graphite">Supplier Response Status</p>
        </div>
        <table className="w-full">
          <thead>
            <tr className="border-b border-border">
              <th className="px-5 py-2.5 text-left text-xs font-semibold text-steel uppercase tracking-wider">
                Supplier
              </th>
              <th className="px-5 py-2.5 text-left text-xs font-semibold text-steel uppercase tracking-wider">
                Status
              </th>
              <th className="px-5 py-2.5 text-left text-xs font-semibold text-steel uppercase tracking-wider">
                Response
              </th>
            </tr>
          </thead>
          <tbody>
            {responseStatus.map((row) => (
              <tr key={row.supplier} className="border-b border-border last:border-0">
                <td className="px-5 py-3 text-sm font-semibold text-graphite">{row.supplier}</td>
                <td className="px-5 py-3">
                  <span
                    className={cn(
                      "text-xs font-semibold px-2.5 py-1 rounded-full border",
                      row.status === "received"
                        ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                        : "bg-amber-50 text-amber-700 border-amber-200"
                    )}
                  >
                    {row.status === "received" ? "Quote Received" : "Awaiting"}
                  </span>
                </td>
                <td className="px-5 py-3 text-sm font-semibold text-graphite">{row.response}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Actions */}
      <div className="flex gap-2.5 flex-wrap">
        <Button variant="outline" className="border-border h-9 text-sm gap-2">
          <Edit3 className="h-4 w-4" />
          Edit RFQ
        </Button>
        <Button variant="outline" className="border-border h-9 text-sm gap-2">
          <Upload className="h-4 w-4" />
          Upload Drawing
        </Button>
        <Button className="h-9 text-sm gap-2">
          <Plus className="h-4 w-4" />
          Add Suppliers
        </Button>
      </div>
    </div>
  );
}

// ─── Suppliers Tab ────────────────────────────────────────────────────────────

function SuppliersTab() {
  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h2 className="text-base font-bold text-graphite flex items-center gap-2">
          <Users className="h-4 w-4 text-steel" />
          Matched Suppliers
          <span className="text-xs bg-secondary border border-border text-steel px-2 py-0.5 rounded-full font-medium">
            3
          </span>
        </h2>
      </div>
      <div className="space-y-4">
        {SUPPLIERS.map((s) => (
          <div
            key={s.id}
            className="bg-white border border-border rounded-xl p-5 hover:shadow-sm hover:border-primary/20 transition-all"
          >
            <div className="flex flex-col lg:flex-row lg:items-start gap-5">
              {/* Left: Name + location + capabilities */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2.5 mb-1 flex-wrap">
                  <p className="text-base font-bold text-graphite">{s.name}</p>
                  {s.verified && (
                    <span className="inline-flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 font-semibold">
                      <CheckCircle2 className="h-2.5 w-2.5" />
                      Verified
                    </span>
                  )}
                </div>
                <p className="text-sm text-steel mb-3 flex items-center gap-1.5">
                  <MapPin className="h-3.5 w-3.5" />
                  {s.location}
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {s.capabilities.map((cap) => (
                    <span
                      key={cap}
                      className="text-[11px] px-2 py-0.5 rounded-md bg-secondary border border-border text-steel font-medium"
                    >
                      {cap}
                    </span>
                  ))}
                </div>
              </div>

              {/* Center: Score + certs */}
              <div className="w-full lg:w-44 flex-shrink-0">
                <div className="mb-3">
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-xs font-medium text-steel">Compatibility</span>
                    <span
                      className={cn(
                        "text-sm font-bold",
                        s.score >= 90
                          ? "text-emerald-600"
                          : s.score >= 85
                          ? "text-blue-600"
                          : "text-amber-600"
                      )}
                    >
                      {s.score}%
                    </span>
                  </div>
                  <div className="h-2 bg-secondary rounded-full overflow-hidden">
                    <div
                      className={cn(
                        "h-full rounded-full",
                        s.score >= 90
                          ? "bg-emerald-500"
                          : s.score >= 85
                          ? "bg-blue-500"
                          : "bg-amber-400"
                      )}
                      style={{ width: `${s.score}%` }}
                    />
                  </div>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {s.certs.map((cert) => (
                    <span
                      key={cert}
                      className="inline-flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-full bg-secondary border border-border text-steel font-medium"
                    >
                      <Shield className="h-2.5 w-2.5" />
                      {cert}
                    </span>
                  ))}
                </div>
              </div>

              {/* Right: Lead time + capacity + actions */}
              <div className="w-full lg:w-40 flex-shrink-0 flex flex-col gap-3">
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2">
                    <Clock className="h-3.5 w-3.5 text-steel/50" />
                    <span className="text-xs text-steel">{s.leadTime}</span>
                  </div>
                  <span
                    className={cn(
                      "inline-flex text-[10px] font-semibold px-2.5 py-1 rounded-full border",
                      s.capacity === "Available"
                        ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                        : "bg-amber-50 text-amber-700 border-amber-200"
                    )}
                  >
                    {s.capacity}
                  </span>
                </div>
                <div className="flex flex-col gap-1.5">
                  <Button size="sm" className="h-7 text-xs w-full">
                    Shortlist
                  </Button>
                  <Button size="sm" variant="outline" className="h-7 text-xs w-full border-border">
                    Message
                  </Button>
                  <Button size="sm" variant="outline" className="h-7 text-xs w-full border-border">
                    Request Quote
                  </Button>
                </div>
              </div>
            </div>

            {/* Why this matched */}
            <div className="mt-4 pt-4 border-t border-border">
              <div className="flex items-start gap-2">
                <Brain className="h-3.5 w-3.5 text-blue-400 flex-shrink-0 mt-0.5" />
                <p className="text-xs text-steel italic leading-relaxed">{s.reason}</p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── Quotes Tab ───────────────────────────────────────────────────────────────

function QuotesTab() {
  const [quoteView, setQuoteView] = useState<"cards" | "table">("cards");

  const compareRows = [
    {
      label: "Price",
      values: ["$9.20/pc", "$10.50/pc", "—"],
      bestIdx: 0,
    },
    {
      label: "Lead Time",
      values: ["14 days", "18 days", "10 days"],
      bestIdx: 2,
    },
    {
      label: "MOQ",
      values: ["500 units", "250 units", "—"],
      bestIdx: 1,
    },
    {
      label: "Region",
      values: ["Midwest", "Midwest", "Midwest"],
      bestIdx: -1,
    },
    {
      label: "AI Score",
      values: ["94%", "87%", "81%"],
      bestIdx: 0,
    },
    {
      label: "Certifications",
      values: ["ISO 9001, AS9100", "ISO 9001", "ISO 9001"],
      bestIdx: 0,
    },
  ];

  return (
    <div className="space-y-5">
      {/* Top bar */}
      <div className="flex flex-col sm:flex-row sm:items-center gap-3 justify-between">
        <p className="text-sm text-steel">
          <span className="font-semibold text-graphite">2 quotes received</span> · 1 awaiting ·{" "}
          <span className="font-semibold text-emerald-600">Best: $9.20/pc</span>
        </p>
        <div className="inline-flex items-center bg-secondary rounded-lg p-1 gap-0.5 border border-border self-start sm:self-auto">
          <button
            onClick={() => setQuoteView("cards")}
            className={cn(
              "px-3 py-1.5 rounded-md text-xs font-semibold transition-all",
              quoteView === "cards"
                ? "bg-white text-graphite shadow-sm"
                : "text-steel hover:text-graphite"
            )}
          >
            Cards
          </button>
          <button
            onClick={() => setQuoteView("table")}
            className={cn(
              "px-3 py-1.5 rounded-md text-xs font-semibold transition-all flex items-center gap-1.5",
              quoteView === "table"
                ? "bg-white text-graphite shadow-sm"
                : "text-steel hover:text-graphite"
            )}
          >
            <BarChart3 className="h-3 w-3" />
            Compare Table
          </button>
        </div>
      </div>

      {quoteView === "cards" ? (
        <div className="space-y-3">
          {QUOTES.map((q) => (
            <div
              key={q.id}
              className={cn(
                "bg-white border rounded-xl p-5 transition-all",
                q.status === "awaiting"
                  ? "border-dashed border-border"
                  : q.status === "shortlisted"
                  ? "border-violet-200 ring-1 ring-violet-100 shadow-sm"
                  : "border-border hover:shadow-sm"
              )}
            >
              {q.status === "awaiting" ? (
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-bold text-graphite">{q.supplier}</p>
                    <p className="text-xs text-steel mt-0.5 flex items-center gap-1.5">
                      <MapPin className="h-3 w-3" />
                      {q.location}
                    </p>
                  </div>
                  <div className="flex flex-col items-end gap-1.5">
                    <span className="text-xs bg-amber-50 text-amber-700 border border-amber-200 px-2.5 py-1 rounded-full font-semibold">
                      Awaiting Response
                    </span>
                    {q.tags.map((tag) => (
                      <span
                        key={tag}
                        className="text-[10px] bg-blue-50 text-blue-700 border border-blue-200 px-2 py-0.5 rounded-full font-semibold"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              ) : (
                <>
                  <div className="flex flex-col sm:flex-row sm:items-start gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1.5 flex-wrap">
                        <p className="text-base font-bold text-graphite">{q.supplier}</p>
                        {q.tags.map((tag) => (
                          <span
                            key={tag}
                            className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 font-bold"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                      <p className="text-xs text-steel mb-3 flex items-center gap-1.5">
                        <MapPin className="h-3 w-3" />
                        {q.location}
                      </p>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs text-steel mb-3">
                        <div>
                          <p className="text-[10px] font-semibold uppercase tracking-wider text-steel/60 mb-0.5">
                            Lead Time
                          </p>
                          <p className="font-semibold text-graphite">{q.leadTime}</p>
                        </div>
                        <div>
                          <p className="text-[10px] font-semibold uppercase tracking-wider text-steel/60 mb-0.5">
                            MOQ
                          </p>
                          <p className="font-semibold text-graphite">
                            {q.moq ? `${q.moq} units` : "—"}
                          </p>
                        </div>
                        <div>
                          <p className="text-[10px] font-semibold uppercase tracking-wider text-steel/60 mb-0.5">
                            Region
                          </p>
                          <p className="font-semibold text-graphite">{q.region}</p>
                        </div>
                        <div>
                          <p className="text-[10px] font-semibold uppercase tracking-wider text-steel/60 mb-0.5">
                            AI Score
                          </p>
                          <p className="font-semibold text-emerald-600">{q.aiScore}%</p>
                        </div>
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {q.certs.map((cert) => (
                          <span
                            key={cert}
                            className="inline-flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-full bg-secondary border border-border text-steel font-medium"
                          >
                            <Shield className="h-2.5 w-2.5" />
                            {cert}
                          </span>
                        ))}
                      </div>
                    </div>
                    <div className="flex sm:flex-col items-center sm:items-end gap-3 sm:gap-2 flex-shrink-0">
                      <div className="text-right">
                        <p className="text-2xl font-bold text-graphite">
                          ${q.price?.toFixed(2)}
                        </p>
                        <p className="text-xs text-steel">{q.unit}</p>
                        <span
                          className={cn(
                            "inline-block mt-1.5 text-[10px] px-2.5 py-0.5 rounded-full font-semibold border",
                            q.status === "shortlisted"
                              ? "bg-violet-50 text-violet-700 border-violet-200"
                              : "bg-emerald-50 text-emerald-700 border-emerald-200"
                          )}
                        >
                          {q.status === "shortlisted" ? "Shortlisted" : "Received"}
                        </span>
                        <p className="text-[10px] text-steel/50 mt-1">{q.receivedAt}</p>
                      </div>
                      <div className="flex gap-1.5 flex-wrap sm:flex-col">
                        {q.status === "shortlisted" ? (
                          <Button
                            size="sm"
                            variant="outline"
                            className="h-7 text-xs border-violet-300 text-violet-700 hover:bg-violet-50"
                          >
                            Shortlisted
                          </Button>
                        ) : (
                          <Button
                            size="sm"
                            className="h-7 text-xs bg-violet-600 hover:bg-violet-700 text-white"
                          >
                            Shortlist
                          </Button>
                        )}
                        <Button
                          size="sm"
                          variant="ghost"
                          className="h-7 text-xs text-steel hover:text-graphite"
                        >
                          <MessageSquare className="h-3.5 w-3.5" />
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          className="h-7 text-xs text-red-500 hover:bg-red-50"
                        >
                          <X className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </div>
                  </div>
                </>
              )}
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-white border border-border rounded-xl overflow-hidden overflow-x-auto">
          <div
            className="grid"
            style={{ gridTemplateColumns: "140px repeat(3, 1fr)", minWidth: "540px" }}
          >
            <div className="p-4 bg-secondary/40 border-b border-border" />
            {QUOTES.map((q) => (
              <div key={q.id} className="p-4 border-b border-border border-l first:border-l-0">
                <p className="text-sm font-bold text-graphite leading-tight">{q.supplier}</p>
                <p className="text-xs text-steel mt-0.5">{q.location}</p>
                {q.tags.length > 0 && (
                  <span className="inline-block mt-1 text-[10px] px-1.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 font-bold">
                    {q.tags[0]}
                  </span>
                )}
              </div>
            ))}
          </div>
          {compareRows.map((row) => (
            <div
              key={row.label}
              className="grid border-b border-border last:border-0 hover:bg-secondary/10 transition-colors"
              style={{ gridTemplateColumns: "140px repeat(3, 1fr)", minWidth: "540px" }}
            >
              <div className="px-4 py-3.5 text-xs font-semibold text-steel uppercase tracking-wider bg-secondary/20 flex items-center">
                {row.label}
              </div>
              {row.values.map((val, vIdx) => (
                <div
                  key={vIdx}
                  className="px-4 py-3.5 border-l border-border flex items-center gap-2"
                >
                  <span
                    className={cn(
                      "text-sm font-medium",
                      val === "—" ? "text-steel/40" : "text-graphite"
                    )}
                  >
                    {val}
                  </span>
                  {row.bestIdx === vIdx && val !== "—" ? (
                    <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 font-bold">
                      Best
                    </span>
                  ) : null}
                </div>
              ))}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ─── Shortlist Tab ────────────────────────────────────────────────────────────

function ShortlistTab() {
  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h2 className="text-base font-bold text-graphite flex items-center gap-2">
          <Star className="h-4 w-4 text-steel" />
          Shortlisted Suppliers
          <span className="text-xs bg-secondary border border-border text-steel px-2 py-0.5 rounded-full font-medium">
            1
          </span>
        </h2>
      </div>

      {/* Shortlisted card */}
      <div className="bg-white border border-violet-200 rounded-xl overflow-hidden shadow-sm ring-1 ring-violet-100">
        <div className="h-1 bg-gradient-to-r from-violet-500 to-purple-400" />
        <div className="p-5">
          <div className="flex items-start justify-between gap-3 mb-4">
            <div>
              <div className="flex items-center gap-2.5 mb-1">
                <p className="text-base font-bold text-graphite">Apex CNC Technologies</p>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-violet-50 text-violet-700 border border-violet-200 font-bold">
                  Top Pick
                </span>
              </div>
              <p className="text-sm text-steel flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5" />
                Cleveland, OH
              </p>
            </div>
            <div className="flex flex-col items-end flex-shrink-0">
              <span className="text-2xl font-bold text-emerald-600">94%</span>
              <span className="text-[10px] text-steel/60">compatibility</span>
            </div>
          </div>

          {/* Compat bar */}
          <div className="mb-4">
            <div className="h-2.5 bg-secondary rounded-full overflow-hidden">
              <div className="h-full w-[94%] bg-gradient-to-r from-emerald-500 to-emerald-400 rounded-full" />
            </div>
          </div>

          {/* Quote summary */}
          <div className="bg-secondary/50 border border-border rounded-lg px-4 py-3 mb-4">
            <div className="grid grid-cols-3 gap-3 text-center">
              <div>
                <p className="text-[10px] font-semibold text-steel/60 uppercase tracking-wider mb-1">
                  Price
                </p>
                <p className="text-sm font-bold text-graphite">$9.20/pc</p>
              </div>
              <div>
                <p className="text-[10px] font-semibold text-steel/60 uppercase tracking-wider mb-1">
                  Lead Time
                </p>
                <p className="text-sm font-bold text-graphite">14 days</p>
              </div>
              <div>
                <p className="text-[10px] font-semibold text-steel/60 uppercase tracking-wider mb-1">
                  MOQ
                </p>
                <p className="text-sm font-bold text-graphite">500 units</p>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-1.5">
              <Shield className="h-3.5 w-3.5 text-steel/50" />
              <div className="flex gap-1.5">
                {["ISO 9001", "AS9100", "ITAR"].map((c) => (
                  <span
                    key={c}
                    className="text-[10px] px-2 py-0.5 rounded-full bg-secondary border border-border text-steel font-medium"
                  >
                    {c}
                  </span>
                ))}
              </div>
            </div>
            <span className="text-xs font-semibold px-2.5 py-1 rounded-full border bg-emerald-50 text-emerald-700 border-emerald-200">
              Low Risk
            </span>
          </div>

          <div className="mb-5 bg-secondary/40 border border-border rounded-lg px-4 py-3">
            <p className="text-xs font-semibold text-steel mb-1">Notes</p>
            <p className="text-sm text-graphite">
              Strong fit. Confirmed capacity. Quote valid 30 days.
            </p>
          </div>

          <div className="flex flex-col gap-2">
            <Button className="w-full h-10 font-semibold">Select for Order</Button>
            <div className="flex gap-2">
              <Button variant="outline" className="flex-1 border-border h-9 text-sm">
                Request Revised Quote
              </Button>
              <Button
                variant="ghost"
                className="h-9 text-sm text-red-500 hover:bg-red-50 hover:text-red-600 px-3"
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* CTA cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="bg-white border border-border rounded-xl p-4 hover:border-primary/30 hover:shadow-sm transition-all">
          <div className="flex items-center gap-2.5 mb-2">
            <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
              <DollarSign className="h-4 w-4 text-primary" />
            </div>
            <p className="text-sm font-semibold text-graphite">Add more to shortlist</p>
          </div>
          <p className="text-xs text-steel mb-3">Review all quotes and shortlist additional suppliers.</p>
          <button className="text-xs text-primary font-semibold flex items-center gap-1 hover:underline">
            View all quotes <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>
        <Link
          to="/copilot"
          className="bg-gradient-to-br from-graphite to-slate-700 border border-white/10 rounded-xl p-4 hover:shadow-sm transition-all block group"
        >
          <div className="flex items-center gap-2.5 mb-2">
            <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center">
              <Brain className="h-4 w-4 text-blue-400" />
            </div>
            <p className="text-sm font-semibold text-white">Run Copilot Analysis</p>
          </div>
          <p className="text-xs text-white/60 mb-3">
            Get a deeper AI analysis of your shortlisted suppliers.
          </p>
          <span className="text-xs text-blue-400 font-semibold flex items-center gap-1 group-hover:underline">
            Open Copilot <ChevronRight className="h-3.5 w-3.5" />
          </span>
        </Link>
      </div>
    </div>
  );
}

// ─── Files Tab ────────────────────────────────────────────────────────────────

function FilesTab() {
  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h2 className="text-base font-bold text-graphite flex items-center gap-2">
          <Package className="h-4 w-4 text-steel" />
          Project Files
          <span className="text-xs bg-secondary border border-border text-steel px-2 py-0.5 rounded-full font-medium">
            2
          </span>
        </h2>
      </div>

      {/* Upload area */}
      <div className="border-2 border-dashed border-border rounded-xl p-8 flex flex-col items-center justify-center text-center hover:border-primary/30 hover:bg-primary/2 transition-all cursor-pointer group">
        <div className="w-12 h-12 rounded-xl bg-secondary border border-border flex items-center justify-center mb-3 group-hover:border-primary/30 transition-colors">
          <Upload className="h-5 w-5 text-steel group-hover:text-primary transition-colors" />
        </div>
        <p className="text-sm font-semibold text-graphite mb-1">Drag files here or click to upload</p>
        <p className="text-xs text-steel/70">PDF, STEP, DXF, CAD supported</p>
      </div>

      {/* File list */}
      <div className="bg-white border border-border rounded-xl overflow-hidden">
        <div className="px-5 py-3.5 border-b border-border bg-secondary/30">
          <p className="text-xs font-semibold text-steel uppercase tracking-wider">Files</p>
        </div>
        <div className="divide-y divide-border">
          {FILES.map((f) => (
            <div key={f.id} className="flex items-center gap-4 px-5 py-4 hover:bg-secondary/20 transition-colors group">
              <div
                className={cn(
                  "w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0 text-[10px] font-bold",
                  f.type === "STEP"
                    ? "bg-blue-50 text-blue-700 border border-blue-200"
                    : "bg-red-50 text-red-700 border border-red-200"
                )}
              >
                {f.type}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-graphite leading-tight">{f.name}</p>
                <p className="text-xs text-steel mt-0.5">
                  {f.size} · {f.uploadedAt} · by {f.uploadedBy}
                </p>
              </div>
              <div className="flex items-center gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
                <button className="w-7 h-7 rounded-md flex items-center justify-center text-steel hover:text-graphite hover:bg-secondary border border-transparent hover:border-border transition-all">
                  <Eye className="h-3.5 w-3.5" />
                </button>
                <button className="w-7 h-7 rounded-md flex items-center justify-center text-steel hover:text-graphite hover:bg-secondary border border-transparent hover:border-border transition-all">
                  <Download className="h-3.5 w-3.5" />
                </button>
                <button className="w-7 h-7 rounded-md flex items-center justify-center text-red-400 hover:text-red-600 hover:bg-red-50 border border-transparent hover:border-red-200 transition-all">
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ─── Messages Tab ─────────────────────────────────────────────────────────────

function MessagesTab() {
  const [activeConvo, setActiveConvo] = useState<string>("Apex CNC Technologies");
  const [message, setMessage] = useState<string>("");

  const conversations = [
    {
      supplier: "Apex CNC Technologies",
      preview: "Quote updated: $9.20/pc...",
      time: "2h",
      unread: 1,
    },
    {
      supplier: "Precision Dynamics LLC",
      preview: "We can confirm the ISO 9001...",
      time: "1d",
      unread: 0,
    },
    {
      supplier: "Great Lakes Manufacturing",
      preview: "RFQ received, preparing...",
      time: "2d",
      unread: 0,
    },
  ];

  const quickActions = [
    "Request revised quote",
    "Ask for FAI process",
    "Confirm specs",
  ];

  return (
    <div className="flex h-[560px] min-h-[400px] border border-border rounded-xl overflow-hidden bg-white">
      {/* Left: Supplier list */}
      <div className="w-56 flex-shrink-0 border-r border-border flex flex-col">
        <div className="px-4 py-3 border-b border-border bg-secondary/30">
          <p className="text-xs font-semibold text-steel uppercase tracking-wider">Conversations</p>
        </div>
        <div className="flex-1 overflow-y-auto">
          {conversations.map((c) => (
            <button
              key={c.supplier}
              onClick={() => setActiveConvo(c.supplier)}
              className={cn(
                "w-full text-left px-4 py-3.5 border-b border-border last:border-0 transition-colors",
                activeConvo === c.supplier
                  ? "bg-primary/5 border-l-2 border-l-primary"
                  : "hover:bg-secondary/30"
              )}
            >
              <div className="flex items-start justify-between gap-2 mb-1">
                <p
                  className={cn(
                    "text-xs font-semibold leading-tight",
                    activeConvo === c.supplier ? "text-primary" : "text-graphite"
                  )}
                >
                  {c.supplier}
                </p>
                <div className="flex items-center gap-1 flex-shrink-0">
                  <span className="text-[10px] text-steel/50">{c.time}</span>
                  {c.unread > 0 ? (
                    <span className="w-4 h-4 rounded-full bg-primary text-white text-[9px] font-bold flex items-center justify-center">
                      {c.unread}
                    </span>
                  ) : null}
                </div>
              </div>
              <p className="text-[11px] text-steel/70 truncate">{c.preview}</p>
            </button>
          ))}
        </div>
      </div>

      {/* Right: Conversation */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Header */}
        <div className="px-4 py-3 border-b border-border bg-secondary/20 flex items-center justify-between">
          <div>
            <p className="text-sm font-bold text-graphite">{activeConvo}</p>
            <p className="text-xs text-steel">4 messages</p>
          </div>
          <Button
            size="sm"
            variant="outline"
            className="h-7 text-xs border-border"
          >
            View Profile
          </Button>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
          {MESSAGES.map((msg) => (
            <div key={msg.id}>
              {msg.type === "system" ? (
                <div className="flex items-center justify-center gap-3 my-2">
                  <div className="flex-1 h-px bg-border" />
                  <span className="text-[10px] font-medium text-steel/60 whitespace-nowrap">
                    {msg.text}
                  </span>
                  <div className="flex-1 h-px bg-border" />
                </div>
              ) : msg.type === "supplier" ? (
                <div className="flex flex-col items-start max-w-[80%]">
                  <p className="text-[10px] font-semibold text-steel/70 mb-1 ml-1">
                    {msg.supplier}
                  </p>
                  <div className="bg-white border border-border rounded-r-xl rounded-tl-xl px-4 py-2.5 shadow-sm">
                    <p className="text-sm text-graphite leading-relaxed">{msg.text}</p>
                  </div>
                  <p className="text-[10px] text-steel/50 mt-1 ml-1">{msg.time}</p>
                </div>
              ) : (
                <div className="flex flex-col items-end max-w-[80%] ml-auto">
                  <div className="bg-primary rounded-l-xl rounded-tr-xl px-4 py-2.5">
                    <p className="text-sm text-white leading-relaxed">{msg.text}</p>
                  </div>
                  <p className="text-[10px] text-steel/50 mt-1 mr-1">{msg.time}</p>
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Input bar */}
        <div className="px-4 pt-3 pb-3 border-t border-border bg-secondary/10">
          <div className="flex gap-2 mb-2">
            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              rows={2}
              placeholder="Send a message or request a revised quote..."
              className="flex-1 resize-none text-sm border border-border rounded-lg px-3 py-2 bg-white focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary/40 transition-all text-graphite placeholder:text-steel/50"
            />
            <Button className="h-auto px-3 self-end">
              <Send className="h-4 w-4" />
            </Button>
          </div>
          <div className="flex gap-1.5 flex-wrap">
            {quickActions.map((action) => (
              <button
                key={action}
                className="text-[11px] px-2.5 py-1 rounded-full border border-border text-steel hover:text-primary hover:border-primary/40 hover:bg-primary/5 transition-all font-medium"
              >
                {action}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Activity Tab ─────────────────────────────────────────────────────────────

function ActivityTab() {
  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h2 className="text-base font-bold text-graphite flex items-center gap-2">
          <Activity className="h-4 w-4 text-steel" />
          Project Activity Log
        </h2>
      </div>

      <div className="bg-white border border-border rounded-xl p-5">
        <div className="space-y-0">
          {ACTIVITY.map((ev, idx) => (
            <div key={ev.id} className="flex gap-4">
              <div className="flex flex-col items-center flex-shrink-0">
                <div className={cn("w-2.5 h-2.5 rounded-full flex-shrink-0 mt-1", ev.color)} />
                {idx < ACTIVITY.length - 1 ? (
                  <div className="w-px flex-1 bg-border mt-1 mb-0" style={{ minHeight: "28px" }} />
                ) : null}
              </div>
              <div className={cn("min-w-0", idx < ACTIVITY.length - 1 ? "pb-5" : "")}>
                <p className="text-sm font-semibold text-graphite leading-snug">{ev.title}</p>
                <p className="text-sm text-steel mt-0.5 leading-relaxed">{ev.desc}</p>
                <p className="text-xs text-steel/50 mt-1">{ev.time}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-5 pt-4 border-t border-border">
          <button className="text-xs text-primary font-semibold flex items-center gap-1.5 hover:underline">
            <Download className="h-3.5 w-3.5" />
            Export activity log
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Right Sidebar ────────────────────────────────────────────────────────────

function AISidebar({ activeStage, matchResult }: { activeStage: Stage; matchResult: MatchResult }) {
  const stageInsights: Record<Stage, string> = {
    quotes:
      "Best value: Apex CNC at $9.20/pc (94% match). Fastest: Great Lakes at 10 days. Recommend shortlisting Apex CNC immediately.",
    search:
      "AI detected: CNC machining, aluminum, precision tolerance. 3 suppliers matched. Create an RFQ to proceed.",
    rfq: "Your RFQ is well-structured. Consider adding packaging requirements and FAI criteria for better quote accuracy.",
    shortlist:
      "Apex CNC Technologies is the recommended finalist. Highest compatibility (94%), available capacity, AS9100 certified. Risk: Low.",
    order:
      "Order confirmed with Apex CNC. Next: confirm PO and share drawing files. Expected delivery: 14 business days.",
  };

  const quickStats = [
    { label: "Suppliers", value: PROJECT.matchedSuppliers },
    { label: "Quotes", value: PROJECT.quotesReceived },
    { label: "Shortlisted", value: PROJECT.shortlisted },
    { label: "Files", value: PROJECT.filesUploaded },
    { label: "Messages", value: PROJECT.messagesSent },
    { label: "Stage", value: "Quotes" },
  ];

  const recentActivity = ACTIVITY.slice(-3);

  return (
    <div
      className="w-full lg:w-[300px] xl:w-[316px] flex-shrink-0 rounded-xl overflow-hidden sticky top-20 self-start"
      style={{ background: "#1A1F24" }}
    >
      {/* AI Copilot Header */}
      <div className="px-5 py-4 border-b border-white/10">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-lg bg-white/10 flex items-center justify-center">
              <Sparkles className="h-4 w-4 text-blue-400" />
            </div>
            <p className="text-sm font-bold text-white">AI Copilot</p>
          </div>
          <div className="flex items-center gap-1.5 bg-emerald-500/20 border border-emerald-500/30 rounded-full px-2.5 py-1">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            <span className="text-[10px] font-semibold text-emerald-400">Live</span>
          </div>
        </div>
      </div>

      <div className="px-5 py-4 space-y-4">
        {/* Stage insight */}
        <div>
          <div className="flex items-center gap-2 mb-2.5">
            <Brain className="h-3.5 w-3.5 text-blue-400" />
            <p className="text-[10px] font-semibold text-white/40 uppercase tracking-widest">
              Stage Insight
            </p>
          </div>
          <p className="text-sm text-white/80 leading-relaxed">{stageInsights[activeStage]}</p>
        </div>

        {/* Best supplier highlight — live AI matching */}
        <SupplierMatchPanel result={matchResult} compact={true} showPriceEstimate={true} />

        {/* Next action */}
        <div className="border border-white/10 rounded-xl p-3">
          <div className="flex items-center gap-2 mb-2">
            <Zap className="h-3.5 w-3.5 text-amber-400" />
            <p className="text-[10px] font-semibold text-white/40 uppercase tracking-wider">
              Next Action
            </p>
          </div>
          <p className="text-xs text-white/70 mb-3 leading-relaxed">
            Compare final 2 quotes then shortlist Apex CNC.
          </p>
          <Button
            asChild
            size="sm"
            className="w-full bg-white/10 text-white border-white/20 hover:bg-white/20 border h-8 text-xs"
          >
            <Link to="/copilot">
              <Brain className="h-3.5 w-3.5 mr-1.5" />
              Run Copilot Analysis
            </Link>
          </Button>
        </div>
      </div>

      {/* Divider */}
      <div className="h-px bg-white/10 mx-5" />

      {/* Quick Stats */}
      <div className="px-5 py-4">
        <p className="text-[10px] font-semibold text-white/40 uppercase tracking-widest mb-3">
          Project Stats
        </p>
        <div className="grid grid-cols-2 gap-2">
          {quickStats.map((s) => (
            <div key={s.label} className="bg-white/6 border border-white/8 rounded-lg px-3 py-2">
              <p className="text-[10px] text-white/40 font-medium mb-0.5">{s.label}</p>
              <p className="text-sm font-bold text-white">{s.value}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Divider */}
      <div className="h-px bg-white/10 mx-5" />

      {/* Recent Activity */}
      <div className="px-5 py-4">
        <div className="flex items-center gap-2 mb-3">
          <Activity className="h-3.5 w-3.5 text-white/40" />
          <p className="text-[10px] font-semibold text-white/40 uppercase tracking-widest">
            Recent Activity
          </p>
        </div>
        <div className="space-y-3">
          {recentActivity.map((ev, idx) => (
            <div key={ev.id} className="flex items-start gap-2.5">
              <div className="flex flex-col items-center flex-shrink-0 mt-1">
                <div className={cn("w-1.5 h-1.5 rounded-full", ev.color)} />
                {idx < recentActivity.length - 1 ? (
                  <div className="w-px h-4 bg-white/10 mt-1" />
                ) : null}
              </div>
              <div className="min-w-0">
                <p className="text-xs text-white/70 leading-snug">{ev.title}</p>
                <p className="text-[10px] text-white/30 mt-0.5">{ev.time}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

type TabId =
  | "overview"
  | "rfq"
  | "suppliers"
  | "quotes"
  | "shortlist"
  | "files"
  | "messages"
  | "activity";

const TABS: {
  id: TabId;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: number;
}[] = [
  { id: "overview", label: "Overview", icon: FolderOpen },
  { id: "rfq", label: "RFQ", icon: FileText },
  { id: "suppliers", label: "Suppliers", icon: Users },
  { id: "quotes", label: "Quotes", icon: DollarSign },
  { id: "shortlist", label: "Shortlist", icon: Star },
  { id: "files", label: "Files", icon: Package },
  { id: "messages", label: "Messages", icon: MessageSquare, badge: 2 },
  { id: "activity", label: "Activity", icon: Activity },
];

export default function ProjectDetail() {
  useParams<{ id: string }>();
  const [activeTab, setActiveTab] = useState<TabId>("overview");
  const [activeStage, setActiveStage] = useState<Stage>(PROJECT.stage);

  function handleStageClick(stage: Stage) {
    setActiveStage(stage);
    const tabMap: Partial<Record<Stage, TabId>> = {
      rfq: "rfq",
      quotes: "quotes",
      shortlist: "shortlist",
    };
    if (tabMap[stage]) {
      setActiveTab(tabMap[stage] as TabId);
    }
  }

  const matchResult: MatchResult = runMatching({
    query: `${PROJECT.name} ${PROJECT.description}`,
    category: PROJECT.category,
    quantity: 500,
    leadTimeDays: 14,
  });

  return (
    <Layout hideSearch>
      <div className="min-h-screen bg-[#F8F8F8]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-5">

          {/* ── Page Header ────────────────────────────────────── */}
          <div className="bg-white border border-border rounded-xl p-5 space-y-4">
            {/* Back + breadcrumb */}
            <div>
              <Link
                to="/procurement-pipeline"
                className="inline-flex items-center gap-1.5 text-sm text-steel hover:text-graphite font-medium transition-colors group"
              >
                <ChevronLeft className="h-4 w-4 transition-transform group-hover:-translate-x-0.5" />
                Pipeline
              </Link>
            </div>

            {/* Title row */}
            <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
              <div className="min-w-0">
                <h1 className="text-2xl font-bold text-graphite tracking-tight leading-tight">
                  {PROJECT.name}
                </h1>
                <div className="flex items-center gap-2 mt-2 flex-wrap">
                  <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-blue-50 text-blue-700 border border-blue-200">
                    {PROJECT.category}
                  </span>
                  <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                    {PROJECT.status}
                  </span>
                  <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-amber-50 text-amber-700 border border-amber-200">
                    {STAGE_LABELS[PROJECT.stage]}
                  </span>
                  <span className="text-xs text-steel/60 flex items-center gap-1">
                    <Clock className="h-3 w-3" />
                    Updated {PROJECT.updatedAt}
                  </span>
                </div>
              </div>

              {/* Action buttons */}
              <div className="flex items-center gap-2 flex-wrap flex-shrink-0">
                <Button variant="outline" size="sm" className="h-8 text-xs border-border gap-1.5">
                  <Edit3 className="h-3.5 w-3.5" />
                  Edit Project
                </Button>
                <Button variant="outline" size="sm" className="h-8 text-xs border-border gap-1.5">
                  <Send className="h-3.5 w-3.5" />
                  Send RFQ
                </Button>
                <Button size="sm" className="h-8 text-xs gap-1.5">
                  <BarChart3 className="h-3.5 w-3.5" />
                  Compare Quotes
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-8 text-xs text-steel hover:text-graphite gap-1.5"
                >
                  <Archive className="h-3.5 w-3.5" />
                  Archive
                </Button>
              </div>
            </div>

            {/* Pipeline progress */}
            <div className="flex items-center overflow-x-auto pb-1 gap-0">
              {STAGES.map((stage, idx) => (
                <div key={stage} className="flex items-center flex-shrink-0">
                  <StagePill
                    stage={stage}
                    index={idx}
                    currentStage={PROJECT.stage}
                    isActive={activeStage === stage}
                    onClick={() => handleStageClick(stage)}
                  />
                  {idx < STAGES.length - 1 ? (
                    <div className="flex items-center mx-1 flex-shrink-0">
                      <div
                        className={cn(
                          "w-6 h-px",
                          idx < STAGES.indexOf(PROJECT.stage) ? "bg-emerald-300" : "bg-border"
                        )}
                      />
                      <ChevronRight
                        className={cn(
                          "h-3 w-3 -mx-1",
                          idx < STAGES.indexOf(PROJECT.stage) ? "text-emerald-300" : "text-border"
                        )}
                      />
                      <div
                        className={cn(
                          "w-3 h-px",
                          idx < STAGES.indexOf(PROJECT.stage) ? "bg-emerald-300" : "bg-border"
                        )}
                      />
                    </div>
                  ) : null}
                </div>
              ))}
            </div>
          </div>

          {/* ── Body: tabs + content + sidebar ────────────────── */}
          <div className="flex flex-col lg:flex-row gap-5 items-start">
            {/* Vertical tab nav */}
            <div className="w-full lg:w-40 flex-shrink-0">
              {/* Mobile: horizontal scroll */}
              <div className="flex lg:hidden overflow-x-auto pb-1 gap-1 bg-white border border-border rounded-xl p-1.5">
                {TABS.map((tab) => {
                  const Icon = tab.icon;
                  return (
                    <button
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id)}
                      className={cn(
                        "flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold whitespace-nowrap transition-all flex-shrink-0",
                        activeTab === tab.id
                          ? "bg-primary/10 text-primary"
                          : "text-steel hover:text-graphite hover:bg-secondary"
                      )}
                    >
                      <Icon className="h-3.5 w-3.5" />
                      {tab.label}
                      {tab.badge ? (
                        <span className="w-4 h-4 rounded-full bg-primary text-white text-[9px] font-bold flex items-center justify-center">
                          {tab.badge}
                        </span>
                      ) : null}
                    </button>
                  );
                })}
              </div>

              {/* Desktop: vertical */}
              <div className="hidden lg:flex flex-col bg-white border border-border rounded-xl overflow-hidden">
                {TABS.map((tab) => {
                  const Icon = tab.icon;
                  return (
                    <button
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id)}
                      className={cn(
                        "flex items-center gap-2.5 px-4 py-3 text-sm font-medium transition-all border-l-2 text-left hover:bg-secondary/30",
                        activeTab === tab.id
                          ? "border-l-primary bg-primary/5 text-primary font-semibold"
                          : "border-l-transparent text-steel hover:text-graphite"
                      )}
                    >
                      <Icon className="h-4 w-4 flex-shrink-0" />
                      <span className="flex-1 leading-tight">{tab.label}</span>
                      {tab.badge ? (
                        <span className="w-4.5 h-4.5 min-w-[18px] min-h-[18px] rounded-full bg-primary text-white text-[9px] font-bold flex items-center justify-center">
                          {tab.badge}
                        </span>
                      ) : null}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Main content */}
            <div className="flex-1 min-w-0">
              {activeTab === "overview" ? <OverviewTab /> : null}
              {activeTab === "rfq" ? <RFQTab /> : null}
              {activeTab === "suppliers" ? <SuppliersTab /> : null}
              {activeTab === "quotes" ? <QuotesTab /> : null}
              {activeTab === "shortlist" ? <ShortlistTab /> : null}
              {activeTab === "files" ? <FilesTab /> : null}
              {activeTab === "messages" ? <MessagesTab /> : null}
              {activeTab === "activity" ? <ActivityTab /> : null}
            </div>

            {/* Right sidebar — hidden on mobile, visible on lg+ */}
            <div className="hidden lg:block">
              <AISidebar activeStage={activeStage} matchResult={matchResult} />
            </div>
          </div>

          {/* Mobile sidebar below content */}
          <div className="lg:hidden">
            <AISidebar activeStage={activeStage} matchResult={matchResult} />
          </div>
        </div>
      </div>
    </Layout>
  );
}
