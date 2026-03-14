import { useState } from "react";
import { Link } from "react-router-dom";
import { Layout } from "@/components/layout/Layout";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  FolderOpen,
  Send,
  DollarSign,
  Star,
  CheckCircle2,
  ChevronRight,
  ChevronLeft,
  Plus,
  Sparkles,
  Brain,
  FileText,
  Clock,
  Users,
  Package,
  Shield,
  MapPin,
  Activity,
  ArrowRight,
  Zap,
  AlertCircle,
  X,
  BarChart3,
  MessageSquare,
  Trash2,
} from "lucide-react";

// ─── Types ───────────────────────────────────────────────────────────────────

type StageId = "search" | "rfq" | "quotes" | "shortlist" | "order";

interface Project {
  id: string;
  name: string;
  category: string;
  stage: StageId;
  suppliers: number;
  quotes: number;
  leadTime: string;
  updated: string;
}

// ─── Mock Data ────────────────────────────────────────────────────────────────

const PROJECTS: Project[] = [
  { id: "p1", name: "CNC Aluminum Housing – 500 pcs", category: "Custom Manufacturing", stage: "quotes", suppliers: 3, quotes: 2, leadTime: "2 weeks", updated: "2 hours ago" },
  { id: "p2", name: "Stainless Steel Brackets – 1,000 pcs", category: "Sheet Metal", stage: "shortlist", suppliers: 5, quotes: 4, leadTime: "10 days", updated: "5 hours ago" },
  { id: "p3", name: "PCBA Assembly – 200 units", category: "Electronics", stage: "quotes", suppliers: 4, quotes: 1, leadTime: "3 weeks", updated: "1 day ago" },
  { id: "p4", name: "Injection Molded ABS Enclosures", category: "Plastics", stage: "order", suppliers: 6, quotes: 4, leadTime: "4 weeks", updated: "2 days ago" },
  { id: "p5", name: "Titanium Fasteners M6×20mm", category: "Fasteners", stage: "quotes", suppliers: 4, quotes: 2, leadTime: "2 weeks", updated: "3 days ago" },
  { id: "p6", name: "Custom Corrugated Shipping Boxes", category: "Packaging", stage: "rfq", suppliers: 2, quotes: 0, leadTime: "1 week", updated: "4 hours ago" },
  { id: "p7", name: "Industrial Safety Gloves PPE", category: "MRO Supplies", stage: "rfq", suppliers: 3, quotes: 0, leadTime: "5 days", updated: "1 day ago" },
  { id: "p8", name: "Heat Exchangers – Process Cooling", category: "Process Equipment", stage: "search", suppliers: 0, quotes: 0, leadTime: "6 weeks", updated: "6 hours ago" },
  { id: "p9", name: "Aluminum Extrusion Profiles", category: "Materials", stage: "shortlist", suppliers: 3, quotes: 3, leadTime: "4 weeks", updated: "4 days ago" },
];

const STAGE_ORDER: StageId[] = ["search", "rfq", "quotes", "shortlist", "order"];

const STAGE_CONFIG: Record<StageId, {
  label: string;
  tableBg: string;
  tableText: string;
  activeBg: string;
  activeText: string;
  activeBorder: string;
  dotColor: string;
  count: number;
}> = {
  search:    { label: "Search",    tableBg: "bg-gray-100",    tableText: "text-gray-600",    activeBg: "bg-slate-700",   activeText: "text-white", activeBorder: "border-slate-700",   dotColor: "bg-slate-500",  count: 1 },
  rfq:       { label: "RFQ",       tableBg: "bg-blue-50",     tableText: "text-blue-700",    activeBg: "bg-blue-600",    activeText: "text-white", activeBorder: "border-blue-600",    dotColor: "bg-blue-500",   count: 2 },
  quotes:    { label: "Quotes",    tableBg: "bg-amber-50",    tableText: "text-amber-700",   activeBg: "bg-amber-500",   activeText: "text-white", activeBorder: "border-amber-500",   dotColor: "bg-amber-500",  count: 3 },
  shortlist: { label: "Shortlist", tableBg: "bg-violet-50",   tableText: "text-violet-700",  activeBg: "bg-violet-600",  activeText: "text-white", activeBorder: "border-violet-600",  dotColor: "bg-violet-500", count: 2 },
  order:     { label: "Order",     tableBg: "bg-emerald-50",  tableText: "text-emerald-700", activeBg: "bg-emerald-600", activeText: "text-white", activeBorder: "border-emerald-600", dotColor: "bg-emerald-500",count: 1 },
};

const AI_INSIGHTS: Record<StageId, { text: string; actions: string[] }> = {
  search:    {
    text: "Detected Category: Custom Manufacturing. Suggested path: Create RFQ and send to 3 matched suppliers. Estimated price: $8.20–$10.50/pc based on 500 units.",
    actions: ["Create RFQ", "Send to Copilot", "Save Suppliers"],
  },
  rfq:       {
    text: "Your RFQ is well-structured. Missing: surface finish requirement and packaging specification. Adding these could improve quote accuracy by ~15%.",
    actions: ["Edit RFQ", "Add Suppliers", "Send to Copilot"],
  },
  quotes:    {
    text: "Best value: Apex CNC at $9.20/pc (94% match score). Fastest lead time: Great Lakes Manufacturing at 10 days. Recommend shortlisting Apex CNC.",
    actions: ["Compare Quotes", "Shortlist Supplier", "Request Revision"],
  },
  shortlist: {
    text: "Recommended supplier: Apex CNC Technologies. Reason: highest compatibility (94%), available capacity, ISO 9001 + AS9100. Risk level: Low.",
    actions: ["Select Supplier", "Run Analysis", "Compare Finalists"],
  },
  order:     {
    text: "Order confirmed with Apex CNC Technologies. Next step: confirm PO and share drawing files. Expected delivery: 14 business days.",
    actions: ["Add Notes", "Track Order", "Archive Project"],
  },
};

const ACTIVITY_EVENTS = [
  { text: "RFQ sent to 3 suppliers", time: "2 days ago" },
  { text: "Quote received from Apex CNC", time: "2 hours ago" },
  { text: "AI analysis updated", time: "just now" },
];

// ─── Stage Badge ──────────────────────────────────────────────────────────────

function StageBadge({ stage }: { stage: StageId }) {
  const c = STAGE_CONFIG[stage];
  return (
    <span className={cn("inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold", c.tableBg, c.tableText)}>
      <span className={cn("w-1.5 h-1.5 rounded-full", c.dotColor)} />
      {c.label}
    </span>
  );
}

// ─── LIST MODE: Stats Bar ─────────────────────────────────────────────────────

function StatsBar() {
  const stats = [
    { label: "Active Projects", value: 4, icon: FolderOpen, bg: "bg-blue-50", iconColor: "text-blue-600", accent: "border-blue-100" },
    { label: "RFQs Sent", value: 7, icon: Send, bg: "bg-indigo-50", iconColor: "text-indigo-600", accent: "border-indigo-100" },
    { label: "Quotes Received", value: 12, icon: DollarSign, bg: "bg-emerald-50", iconColor: "text-emerald-600", accent: "border-emerald-100" },
    { label: "Shortlisted", value: 5, icon: Star, bg: "bg-amber-50", iconColor: "text-amber-600", accent: "border-amber-100" },
    { label: "Orders Placed", value: 2, icon: CheckCircle2, bg: "bg-violet-50", iconColor: "text-violet-600", accent: "border-violet-100" },
  ];

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
      {stats.map((s) => {
        const Icon = s.icon;
        return (
          <div key={s.label} className={cn("bg-white border rounded-xl p-4 hover:shadow-sm transition-all group", s.accent)}>
            <div className={cn("inline-flex p-2 rounded-lg mb-3 transition-transform group-hover:scale-105", s.bg)}>
              <Icon className={cn("h-4 w-4", s.iconColor)} />
            </div>
            <p className="text-2xl font-bold text-graphite tracking-tight">{s.value}</p>
            <p className="text-xs text-steel mt-0.5 leading-snug">{s.label}</p>
          </div>
        );
      })}
    </div>
  );
}

// ─── LIST MODE: Stage Legend ──────────────────────────────────────────────────

function StageLegend() {
  return (
    <div className="bg-white border border-border rounded-xl p-5">
      <p className="text-xs font-semibold text-steel uppercase tracking-widest mb-4">Pipeline Stages</p>
      <div className="flex items-center overflow-x-auto pb-1">
        {STAGE_ORDER.map((stage, idx) => {
          const c = STAGE_CONFIG[stage];
          return (
            <div key={stage} className="flex items-center flex-shrink-0">
              <div className="flex flex-col items-center gap-2 px-4 first:pl-0">
                <div className={cn("flex items-center gap-2 px-4 py-2 rounded-full border-2 font-semibold text-sm whitespace-nowrap transition-all", c.activeBorder, c.activeBg, c.activeText)}>
                  <span className="w-2 h-2 rounded-full bg-white/60" />
                  {c.label}
                </div>
                <span className="text-xs text-steel font-medium">{c.count} {c.count === 1 ? "project" : "projects"}</span>
              </div>
              {idx < STAGE_ORDER.length - 1 ? (
                <div className="flex items-center flex-shrink-0 mb-5">
                  <div className="w-8 h-px bg-border" />
                  <ChevronRight className="h-3 w-3 text-border -mx-1" />
                  <div className="w-4 h-px bg-border" />
                </div>
              ) : null}
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ─── LIST MODE: Project Table ─────────────────────────────────────────────────

interface ProjectTableProps {
  onSelect: (id: string) => void;
}

function ProjectTable({ onSelect }: ProjectTableProps) {
  return (
    <div className="bg-white border border-border rounded-xl overflow-hidden">
      {/* Desktop Table */}
      <div className="hidden md:block overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-border bg-secondary/40">
              {["Project Name", "Category", "Stage", "Suppliers", "Quotes", "Target Lead Time", "Last Updated", "Actions"].map((h) => (
                <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-steel uppercase tracking-wider whitespace-nowrap">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {PROJECTS.map((proj) => (
              <tr
                key={proj.id}
                className="border-b border-border last:border-0 hover:bg-secondary/20 transition-colors group cursor-pointer"
                onClick={() => onSelect(proj.id)}
              >
                <td className="px-4 py-3.5">
                  <p className="text-sm font-semibold text-graphite leading-tight group-hover:text-primary transition-colors">{proj.name}</p>
                </td>
                <td className="px-4 py-3.5">
                  <span className="text-xs text-steel bg-secondary px-2 py-1 rounded-md border border-border whitespace-nowrap">{proj.category}</span>
                </td>
                <td className="px-4 py-3.5">
                  <StageBadge stage={proj.stage} />
                </td>
                <td className="px-4 py-3.5">
                  <div className="flex items-center gap-1.5 text-sm text-steel">
                    <Users className="h-3.5 w-3.5 text-steel/50" />
                    {proj.suppliers}
                  </div>
                </td>
                <td className="px-4 py-3.5">
                  <div className="flex items-center gap-1.5 text-sm text-steel">
                    <DollarSign className="h-3.5 w-3.5 text-steel/50" />
                    {proj.quotes}
                  </div>
                </td>
                <td className="px-4 py-3.5">
                  <div className="flex items-center gap-1.5 text-xs text-steel whitespace-nowrap">
                    <Clock className="h-3.5 w-3.5 text-steel/50" />
                    {proj.leadTime}
                  </div>
                </td>
                <td className="px-4 py-3.5 text-xs text-steel/60 whitespace-nowrap">{proj.updated}</td>
                <td className="px-4 py-3.5">
                  <Link
                    to={`/projects/${proj.id}`}
                    className="inline-flex items-center gap-1 h-7 text-xs px-2.5 rounded-md border border-border bg-white opacity-0 group-hover:opacity-100 transition-all hover:border-primary/40 hover:text-primary font-medium text-steel"
                    onClick={(e) => e.stopPropagation()}
                  >
                    Open Project
                    <ArrowRight className="h-3 w-3" />
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile Cards */}
      <div className="md:hidden divide-y divide-border">
        {PROJECTS.map((proj) => (
          <button
            key={proj.id}
            onClick={() => onSelect(proj.id)}
            className="w-full text-left px-4 py-4 hover:bg-secondary/30 transition-colors"
          >
            <div className="flex items-start justify-between gap-2 mb-2">
              <p className="text-sm font-semibold text-graphite leading-tight flex-1">{proj.name}</p>
              <StageBadge stage={proj.stage} />
            </div>
            <p className="text-xs text-steel mb-2">{proj.category}</p>
            <div className="flex items-center gap-3 text-xs text-steel/60">
              <span className="flex items-center gap-1"><Users className="h-3 w-3" />{proj.suppliers} suppliers</span>
              <span className="flex items-center gap-1"><DollarSign className="h-3 w-3" />{proj.quotes} quotes</span>
              <span className="flex items-center gap-1"><Clock className="h-3 w-3" />{proj.leadTime}</span>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}

// ─── PROJECT MODE: Stage Progress Bar ─────────────────────────────────────────

interface StageProgressProps {
  currentStage: StageId;
  activeStage: StageId;
  onStageClick: (stage: StageId) => void;
}

function StageProgress({ currentStage, activeStage, onStageClick }: StageProgressProps) {
  const currentIdx = STAGE_ORDER.indexOf(currentStage);

  return (
    <div className="bg-white border border-border rounded-xl p-4">
      <div className="flex items-center overflow-x-auto pb-1">
        {STAGE_ORDER.map((stage, idx) => {
          const c = STAGE_CONFIG[stage];
          const isCompleted = idx < currentIdx;
          const isCurrent = stage === currentStage;
          const isActive = stage === activeStage;
          const isPast = idx <= currentIdx;

          return (
            <div key={stage} className="flex items-center flex-shrink-0">
              <button
                onClick={() => onStageClick(stage)}
                className={cn(
                  "flex items-center gap-2 px-4 py-2 rounded-full border-2 text-sm font-semibold whitespace-nowrap transition-all",
                  isActive
                    ? cn(c.activeBg, c.activeText, c.activeBorder, "shadow-sm")
                    : isPast
                    ? "bg-white border-border text-graphite hover:border-primary/30"
                    : "bg-secondary border-border/50 text-steel/50 cursor-default"
                )}
              >
                {isCompleted ? (
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500 flex-shrink-0" />
                ) : isCurrent ? (
                  <span className={cn("w-2 h-2 rounded-full flex-shrink-0", isActive ? "bg-white/80" : c.dotColor)} />
                ) : (
                  <span className="w-2 h-2 rounded-full bg-border flex-shrink-0" />
                )}
                {c.label}
                {isCurrent ? (
                  <span className={cn("text-[10px] px-1.5 py-0.5 rounded-full font-bold flex-shrink-0", isActive ? "bg-white/20" : "bg-primary/10 text-primary")}>
                    Now
                  </span>
                ) : null}
              </button>
              {idx < STAGE_ORDER.length - 1 ? (
                <div className={cn("w-8 h-0.5 flex-shrink-0 transition-colors", idx < currentIdx ? "bg-emerald-400" : "bg-border")} />
              ) : null}
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ─── PROJECT MODE: AI Copilot Panel ───────────────────────────────────────────

interface AIPanelProps {
  stage: StageId;
}

function AIPanel({ stage }: AIPanelProps) {
  const insight = AI_INSIGHTS[stage];

  return (
    <div className="bg-graphite rounded-xl overflow-hidden flex flex-col h-full">
      {/* Header */}
      <div className="px-5 py-4 border-b border-white/10">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-lg bg-white/10 flex items-center justify-center">
              <Sparkles className="h-4 w-4 text-blue-400" />
            </div>
            <div>
              <p className="text-sm font-bold text-white leading-tight">AI Copilot</p>
            </div>
          </div>
          <div className="flex items-center gap-1.5 bg-emerald-500/20 border border-emerald-500/30 rounded-full px-2.5 py-1">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            <span className="text-[10px] font-semibold text-emerald-400">Live</span>
          </div>
        </div>
      </div>

      {/* Insight */}
      <div className="px-5 py-4 flex-1">
        <div className="flex items-center gap-2 mb-3">
          <Brain className="h-3.5 w-3.5 text-blue-400 flex-shrink-0" />
          <p className="text-[10px] font-semibold text-white/40 uppercase tracking-widest">Stage Insight</p>
        </div>
        <p className="text-sm text-white/80 leading-relaxed">{insight.text}</p>

        {/* Quick Actions */}
        <div className="mt-4 space-y-2">
          {insight.actions.map((action) => (
            <button
              key={action}
              className="w-full flex items-center justify-between px-3 py-2.5 rounded-lg bg-white/8 border border-white/10 text-sm font-medium text-white/80 hover:bg-white/15 hover:text-white transition-all text-left group"
            >
              <div className="flex items-center gap-2">
                <Zap className="h-3.5 w-3.5 text-blue-400 group-hover:text-blue-300 flex-shrink-0" />
                {action}
              </div>
              <ChevronRight className="h-3.5 w-3.5 text-white/30 group-hover:text-white/60 flex-shrink-0 transition-colors" />
            </button>
          ))}
        </div>

        {/* Activity Timeline */}
        <div className="mt-5 pt-4 border-t border-white/10">
          <div className="flex items-center gap-2 mb-3">
            <Activity className="h-3.5 w-3.5 text-white/40" />
            <p className="text-[10px] font-semibold text-white/40 uppercase tracking-widest">Recent Activity</p>
          </div>
          <div className="space-y-3">
            {ACTIVITY_EVENTS.map((ev, idx) => (
              <div key={idx} className="flex items-start gap-2.5">
                <div className="flex flex-col items-center flex-shrink-0 mt-1">
                  <div className="w-1.5 h-1.5 rounded-full bg-blue-400" />
                  {idx < ACTIVITY_EVENTS.length - 1 ? <div className="w-px h-4 bg-white/10 mt-1" /> : null}
                </div>
                <div>
                  <p className="text-xs text-white/70 leading-snug">{ev.text}</p>
                  <p className="text-[10px] text-white/30 mt-0.5">{ev.time}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Footer CTA */}
      <div className="px-5 py-4 border-t border-white/10">
        <Button asChild size="sm" className="w-full bg-white/10 text-white border-white/20 hover:bg-white/20 border">
          <Link to="/copilot">
            <Brain className="h-3.5 w-3.5 mr-2" />
            Open Full Copilot
          </Link>
        </Button>
      </div>
    </div>
  );
}

// ─── PROJECT STAGE CONTENT: Search ───────────────────────────────────────────

function SearchStageContent() {
  const matchedSuppliers = [
    { name: "Apex CNC Technologies", location: "Cleveland, OH", spec: "CNC Machining", match: 94 },
    { name: "Precision Dynamics LLC", location: "Detroit, MI", spec: "CNC Machining", match: 87 },
    { name: "Great Lakes Manufacturing", location: "Indianapolis, IN", spec: "CNC Machining", match: 81 },
  ];

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-lg font-bold text-graphite">Search & Discovery</h2>
        <p className="text-sm text-steel mt-0.5">AI-matched suppliers based on your search query.</p>
      </div>

      {/* Search Result Card */}
      <div className="bg-white border border-border rounded-xl p-5">
        <div className="flex items-start justify-between gap-3 mb-4">
          <div>
            <p className="text-xs font-semibold text-steel uppercase tracking-wider mb-1">Search Query</p>
            <p className="text-sm font-semibold text-graphite">"CNC aluminum housing 500 pcs ±0.02 tolerance"</p>
          </div>
          <div className="flex items-center gap-1.5 bg-emerald-50 border border-emerald-200 rounded-full px-3 py-1 flex-shrink-0">
            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
            <span className="text-xs font-semibold text-emerald-700">94% Confidence</span>
          </div>
        </div>
        <div className="flex flex-wrap gap-3 text-sm">
          <div className="flex items-center gap-2">
            <span className="text-steel text-xs">Detected Category:</span>
            <span className="bg-blue-50 text-blue-700 border border-blue-200 text-xs font-semibold px-2.5 py-1 rounded-full">Custom Manufacturing</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-steel text-xs">Suggested Path:</span>
            <span className="bg-primary/5 text-primary border border-primary/20 text-xs font-semibold px-2.5 py-1 rounded-full">Manufacturing RFQ</span>
          </div>
        </div>
      </div>

      {/* Matched Suppliers */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-semibold text-graphite flex items-center gap-2">
            <Users className="h-4 w-4 text-steel" />
            Matched Suppliers
          </h3>
          <span className="text-xs text-steel bg-secondary px-2.5 py-1 rounded-full border border-border">3 found</span>
        </div>
        <div className="space-y-3">
          {matchedSuppliers.map((s) => (
            <div key={s.name} className="bg-white border border-border rounded-xl px-5 py-4 flex items-center gap-4 hover:shadow-sm hover:border-primary/20 transition-all group">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <p className="text-sm font-bold text-graphite">{s.name}</p>
                  <span className="inline-flex items-center gap-1 text-[10px] px-1.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 font-semibold flex-shrink-0">
                    <CheckCircle2 className="h-2.5 w-2.5" /> Verified
                  </span>
                </div>
                <div className="flex items-center gap-3 text-xs text-steel">
                  <span className="flex items-center gap-1"><MapPin className="h-3 w-3" />{s.location}</span>
                  <span>{s.spec}</span>
                </div>
              </div>
              <div className="flex items-center gap-3 flex-shrink-0">
                <div className="flex flex-col items-end">
                  <span className={cn(
                    "text-sm font-bold",
                    s.match >= 90 ? "text-emerald-600" : s.match >= 85 ? "text-blue-600" : "text-amber-600"
                  )}>{s.match}%</span>
                  <span className="text-[10px] text-steel/60">match</span>
                </div>
                <div className="flex items-center gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
                  <Button size="sm" variant="outline" className="h-7 text-xs border-border">Save</Button>
                  <Button size="sm" className="h-7 text-xs">Add to RFQ</Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Saved Products */}
      <div className="flex items-center gap-2 flex-wrap">
        <span className="text-xs text-steel font-medium">Saved products:</span>
        {["CNC Housing v2.step", "Housing spec sheet.pdf"].map((item) => (
          <span key={item} className="inline-flex items-center gap-1.5 bg-secondary border border-border rounded-lg px-3 py-1.5 text-xs text-graphite font-medium">
            <FileText className="h-3 w-3 text-steel/60" />
            {item}
          </span>
        ))}
      </div>

      {/* CTA */}
      <Button className="w-full h-11 font-semibold">
        Start RFQ with These Suppliers
        <ArrowRight className="h-4 w-4 ml-2" />
      </Button>
    </div>
  );
}

// ─── PROJECT STAGE CONTENT: RFQ ──────────────────────────────────────────────

function RFQStageContent() {
  const rfqFields = [
    { label: "Part Description", value: "CNC Aluminum Housing – 500 pcs", warn: false },
    { label: "Material", value: "6061-T6 Aluminum", warn: false },
    { label: "Quantity", value: "500 units", warn: false },
    { label: "Tolerance", value: "±0.02mm", warn: false },
    { label: "Surface Finish", value: "Not specified", warn: true },
    { label: "Lead Time Target", value: "2 weeks", warn: false },
    { label: "Special Requirements", value: "IP65 rated enclosure", warn: false },
  ];

  const activityLog = [
    { text: "RFQ created", time: "3 days ago", color: "bg-blue-400" },
    { text: "RFQ sent to 3 suppliers", time: "2 days ago", color: "bg-indigo-400" },
    { text: "Quote received from Apex CNC Technologies", time: "2 hours ago", color: "bg-emerald-400" },
  ];

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-lg font-bold text-graphite">RFQ Draft</h2>
        <p className="text-sm text-steel mt-0.5">Review and manage your request for quotation.</p>
      </div>

      {/* RFQ Fields */}
      <div className="bg-white border border-border rounded-xl overflow-hidden">
        <div className="px-5 py-3 border-b border-border bg-secondary/30 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <FileText className="h-4 w-4 text-steel" />
            <p className="text-sm font-semibold text-graphite">RFQ-2024-001</p>
          </div>
          <span className="text-[10px] px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200 font-semibold">Draft</span>
        </div>
        <div className="divide-y divide-border">
          {rfqFields.map((f) => (
            <div key={f.label} className="flex items-center px-5 py-3 gap-4">
              <span className="w-36 flex-shrink-0 text-xs font-medium text-steel">{f.label}</span>
              <span className={cn("text-sm font-medium flex-1", f.warn ? "text-amber-600 flex items-center gap-1.5" : "text-graphite")}>
                {f.warn ? <AlertCircle className="h-3.5 w-3.5 flex-shrink-0" /> : null}
                {f.value}
              </span>
            </div>
          ))}
        </div>
        <div className="flex items-center px-5 py-3 border-t border-border gap-4">
          <span className="w-36 flex-shrink-0 text-xs font-medium text-steel">Drawing</span>
          <span className="inline-flex items-center gap-1.5 bg-blue-50 border border-blue-200 rounded-lg px-3 py-1.5 text-xs text-blue-700 font-medium">
            <FileText className="h-3 w-3" />
            housing_v2.step
          </span>
        </div>
      </div>

      {/* RFQ Status */}
      <div className="bg-white border border-border rounded-xl p-5">
        <h3 className="text-sm font-semibold text-graphite mb-3 flex items-center gap-2">
          <Send className="h-4 w-4 text-steel" />
          RFQ Status
        </h3>
        <div className="space-y-3">
          <div className="flex items-center gap-2 text-sm">
            <span className="text-steel text-xs w-16 flex-shrink-0">Sent to:</span>
            <div className="flex flex-wrap gap-1.5">
              {["Apex CNC Technologies", "Precision Dynamics", "Great Lakes Manufacturing"].map((s) => (
                <span key={s} className="text-xs bg-secondary border border-border text-graphite px-2 py-0.5 rounded-md font-medium">{s}</span>
              ))}
            </div>
          </div>
          <div className="flex items-center gap-2 text-sm">
            <span className="text-steel text-xs w-16 flex-shrink-0">Status:</span>
            <span className="text-xs text-amber-700 bg-amber-50 border border-amber-200 px-2.5 py-1 rounded-full font-semibold">
              Awaiting quotes (1 of 3 received)
            </span>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex-1 h-2 bg-secondary rounded-full overflow-hidden">
              <div className="h-full w-1/3 bg-emerald-500 rounded-full" />
            </div>
            <span className="text-xs text-steel flex-shrink-0">1/3 quotes</span>
          </div>
        </div>
      </div>

      {/* Activity Log */}
      <div className="bg-white border border-border rounded-xl p-5">
        <h3 className="text-sm font-semibold text-graphite mb-4 flex items-center gap-2">
          <Activity className="h-4 w-4 text-steel" />
          Activity Log
        </h3>
        <div className="space-y-0">
          {activityLog.map((ev, idx) => (
            <div key={idx} className="flex gap-3">
              <div className="flex flex-col items-center flex-shrink-0">
                <div className={cn("w-2 h-2 rounded-full mt-1.5", ev.color)} />
                {idx < activityLog.length - 1 ? <div className="w-px flex-1 bg-border mt-1" /> : null}
              </div>
              <div className={cn("pb-4", idx === activityLog.length - 1 ? "pb-0" : "")}>
                <p className="text-sm text-graphite font-medium leading-snug">{ev.text}</p>
                <p className="text-xs text-steel/50 mt-0.5">{ev.time}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* CTAs */}
      <div className="flex gap-3">
        <Button variant="outline" className="flex-1 border-border">
          Edit RFQ
        </Button>
        <Button className="flex-1">
          <Plus className="h-4 w-4 mr-1.5" />
          Add More Suppliers
        </Button>
      </div>
    </div>
  );
}

// ─── PROJECT STAGE CONTENT: Quotes ───────────────────────────────────────────

function QuotesStageContent() {
  const [quoteView, setQuoteView] = useState<"cards" | "compare">("cards");

  const quotes = [
    {
      company: "Apex CNC Technologies", location: "Cleveland, OH",
      price: "$9.20/pc", leadTime: "14 days", moq: "500 units",
      certs: ["ISO 9001", "AS9100"], status: "received" as const, badge: "Best Match",
      aiScore: 94, region: "Midwest",
    },
    {
      company: "Precision Dynamics", location: "Detroit, MI",
      price: "$10.50/pc", leadTime: "18 days", moq: "250 units",
      certs: ["ISO 9001"], status: "received" as const, badge: null,
      aiScore: 78, region: "Midwest",
    },
    {
      company: "Great Lakes Manufacturing", location: "Indianapolis, IN",
      price: null, leadTime: null, moq: null,
      certs: [], status: "awaiting" as const, badge: null,
      aiScore: null, region: "Midwest",
    },
  ];

  const compareRows = [
    { label: "Price",        values: ["$9.20/pc",    "$10.50/pc",  "—"],        bestIdx: 0 },
    { label: "Lead Time",    values: ["14 days",     "18 days",    "—"],        bestIdx: 0 },
    { label: "MOQ",          values: ["500 units",   "250 units",  "—"],        bestIdx: 1 },
    { label: "Region",       values: ["Midwest",     "Midwest",    "Midwest"],  bestIdx: -1 },
    { label: "Certifications", values: ["ISO 9001, AS9100", "ISO 9001", "—"],  bestIdx: 0 },
    { label: "AI Score",     values: ["94%",         "78%",        "—"],        bestIdx: 0 },
  ];

  return (
    <div className="space-y-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-graphite">Quote Comparison</h2>
          <p className="text-sm text-steel mt-0.5">3 quotes requested · 2 received · <span className="font-semibold text-emerald-600">Best price: $9.20/pc</span></p>
        </div>
        {/* View Toggle */}
        <div className="inline-flex items-center bg-secondary rounded-lg p-1 gap-0.5 border border-border flex-shrink-0">
          <button
            onClick={() => setQuoteView("cards")}
            className={cn("px-3 py-1.5 rounded-md text-xs font-semibold transition-all", quoteView === "cards" ? "bg-white text-graphite shadow-sm" : "text-steel hover:text-graphite")}
          >
            Cards
          </button>
          <button
            onClick={() => setQuoteView("compare")}
            className={cn("px-3 py-1.5 rounded-md text-xs font-semibold transition-all flex items-center gap-1", quoteView === "compare" ? "bg-white text-graphite shadow-sm" : "text-steel hover:text-graphite")}
          >
            <BarChart3 className="h-3 w-3" />
            Compare
          </button>
        </div>
      </div>

      {/* Cards View */}
      {quoteView === "cards" ? (
        <div className="space-y-3">
          {quotes.map((q) => (
            <div
              key={q.company}
              className={cn(
                "bg-white border rounded-xl p-5 transition-all hover:shadow-sm",
                q.status === "awaiting" ? "border-dashed border-border opacity-70" : "border-border",
                q.badge ? "border-emerald-200 ring-1 ring-emerald-100" : ""
              )}
            >
              {q.status === "awaiting" ? (
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-bold text-graphite">{q.company}</p>
                    <p className="text-xs text-steel mt-0.5 flex items-center gap-1"><MapPin className="h-3 w-3" />{q.location}</p>
                  </div>
                  <div className="flex flex-col items-end gap-1">
                    <span className="text-xs bg-amber-50 text-amber-700 border border-amber-200 px-2.5 py-1 rounded-full font-semibold">Awaiting Response</span>
                    <p className="text-[11px] text-steel/60">Expected by: tomorrow</p>
                  </div>
                </div>
              ) : (
                <div className="flex flex-col sm:flex-row sm:items-start gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1.5 flex-wrap">
                      <p className="text-sm font-bold text-graphite">{q.company}</p>
                      {q.badge ? (
                        <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 font-bold">{q.badge}</span>
                      ) : null}
                    </div>
                    <p className="text-xs text-steel mb-3 flex items-center gap-1"><MapPin className="h-3 w-3" />{q.location}</p>
                    <div className="grid grid-cols-2 gap-x-6 gap-y-2 text-xs text-steel">
                      <div className="flex items-center gap-1.5"><Clock className="h-3 w-3 text-steel/50" />{q.leadTime}</div>
                      <div className="flex items-center gap-1.5"><Package className="h-3 w-3 text-steel/50" />MOQ: {q.moq}</div>
                    </div>
                    <div className="flex flex-wrap gap-1.5 mt-3">
                      {q.certs.map((cert) => (
                        <span key={cert} className="inline-flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-full bg-secondary border border-border text-steel font-medium">
                          <Shield className="h-2.5 w-2.5" />{cert}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div className="flex sm:flex-col items-center sm:items-end gap-3 sm:gap-2 flex-shrink-0">
                    <div className="text-right">
                      <p className="text-2xl font-bold text-graphite">{q.price}</p>
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 font-semibold">Received</span>
                    </div>
                    <div className="flex gap-1.5 flex-wrap sm:flex-nowrap">
                      <Button size="sm" className="h-7 text-xs">Shortlist</Button>
                      <Button size="sm" variant="ghost" className="h-7 text-xs text-steel">
                        <MessageSquare className="h-3.5 w-3.5" />
                      </Button>
                      <Button size="sm" variant="ghost" className="h-7 text-xs text-red-500 hover:bg-red-50">
                        <X className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      ) : null}

      {/* Compare Table View */}
      {quoteView === "compare" ? (
        <div className="bg-white border border-border rounded-xl overflow-hidden">
          {/* Header */}
          <div className="grid border-b border-border" style={{ gridTemplateColumns: "140px 1fr 1fr 1fr" }}>
            <div className="p-4 bg-secondary/40" />
            {quotes.map((q) => (
              <div key={q.company} className="p-4 border-l border-border">
                <p className="text-sm font-bold text-graphite leading-tight">{q.company}</p>
                <p className="text-xs text-steel mt-0.5">{q.location}</p>
                {q.badge ? (
                  <span className="inline-block mt-1 text-[10px] px-1.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 font-bold">{q.badge}</span>
                ) : null}
              </div>
            ))}
          </div>
          {compareRows.map((row) => (
            <div key={row.label} className="grid border-b border-border last:border-0 hover:bg-secondary/10 transition-colors" style={{ gridTemplateColumns: "140px 1fr 1fr 1fr" }}>
              <div className="px-4 py-3.5 text-xs font-semibold text-steel uppercase tracking-wider bg-secondary/20 flex items-center">{row.label}</div>
              {row.values.map((val, vIdx) => (
                <div key={vIdx} className="px-4 py-3.5 border-l border-border flex items-center gap-2">
                  <span className={cn("text-sm font-medium", val === "—" ? "text-steel/40" : "text-graphite")}>{val}</span>
                  {row.bestIdx === vIdx && val !== "—" ? (
                    <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 font-bold">Best</span>
                  ) : null}
                </div>
              ))}
            </div>
          ))}
        </div>
      ) : null}
    </div>
  );
}

// ─── PROJECT STAGE CONTENT: Shortlist ────────────────────────────────────────

function ShortlistStageContent() {
  const shortlisted = [
    {
      name: "Apex CNC Technologies", badge: "Top Pick",
      compat: 94, quote: "$9.20/pc · 14 days", risk: "Low",
      certs: ["ISO 9001", "AS9100"], isPrimary: true,
    },
    {
      name: "Great Lakes Manufacturing", badge: null,
      compat: 81, quote: "Awaiting", risk: "Low",
      certs: ["ISO 9001"], isPrimary: false,
    },
  ];

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-lg font-bold text-graphite">Supplier Shortlist</h2>
        <p className="text-sm text-steel mt-0.5">Finalists evaluated by AI for capability, price, and risk.</p>
      </div>

      <div className="space-y-4">
        {shortlisted.map((s) => (
          <div
            key={s.name}
            className={cn(
              "bg-white border rounded-xl p-5 transition-all",
              s.isPrimary ? "border-violet-200 ring-1 ring-violet-100 shadow-sm" : "border-border"
            )}
          >
            {s.isPrimary ? <div className="absolute top-0 left-0 right-0 h-0.5 bg-violet-500 rounded-t-xl" style={{ position: "relative", marginBottom: "-4px", height: "3px", background: "linear-gradient(90deg, #7c3aed, #a78bfa)", borderRadius: "8px 8px 0 0", marginLeft: "-20px", marginRight: "-20px", width: "calc(100% + 40px)" }} /> : null}
            <div className="flex items-start justify-between gap-3 mb-4">
              <div>
                <div className="flex items-center gap-2.5 flex-wrap mb-1">
                  <p className="text-base font-bold text-graphite">{s.name}</p>
                  {s.badge ? (
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-violet-50 text-violet-700 border border-violet-200 font-bold">{s.badge}</span>
                  ) : null}
                </div>
                <p className="text-xs text-steel">{s.quote}</p>
              </div>
              <div className="flex flex-col items-end gap-1 flex-shrink-0">
                <span className={cn("text-sm font-bold", s.compat >= 90 ? "text-emerald-600" : "text-amber-600")}>{s.compat}%</span>
                <span className="text-[10px] text-steel/60">compatibility</span>
              </div>
            </div>

            {/* Compat bar */}
            <div className="mb-4">
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-xs text-steel font-medium">Compatibility Score</span>
                <span className="text-xs font-bold text-emerald-600">{s.compat}%</span>
              </div>
              <div className="h-2 bg-secondary rounded-full overflow-hidden">
                <div
                  className={cn("h-full rounded-full transition-all", s.compat >= 90 ? "bg-emerald-500" : "bg-amber-400")}
                  style={{ width: `${s.compat}%` }}
                />
              </div>
            </div>

            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-1.5">
                <Shield className="h-3.5 w-3.5 text-steel/50" />
                <div className="flex flex-wrap gap-1.5">
                  {s.certs.map((c) => (
                    <span key={c} className="text-[10px] px-2 py-0.5 rounded-full bg-secondary border border-border text-steel font-medium">{c}</span>
                  ))}
                </div>
              </div>
              <span className={cn("text-xs font-semibold px-2.5 py-1 rounded-full border", s.risk === "Low" ? "bg-emerald-50 text-emerald-700 border-emerald-200" : "bg-amber-50 text-amber-700 border-amber-200")}>
                {s.risk} Risk
              </span>
            </div>

            <div className="flex gap-2 flex-wrap">
              <Button size="sm" variant={s.isPrimary ? "default" : "outline"} className={cn("h-8 text-xs flex-1", !s.isPrimary && "border-border")}>
                Select as Supplier
              </Button>
              <Button size="sm" variant="outline" className="h-8 text-xs border-border">
                Request Revised Quote
              </Button>
              <Button size="sm" variant="ghost" className="h-8 text-xs text-red-500 hover:bg-red-50">
                <Trash2 className="h-3.5 w-3.5" />
              </Button>
            </div>
          </div>
        ))}
      </div>

      {/* More options */}
      <div className="flex items-center gap-2 text-sm">
        <span className="text-steel">Need more options?</span>
        <Link to="/copilot" className="inline-flex items-center gap-1 text-primary font-medium hover:underline">
          Run AI Copilot analysis
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>
    </div>
  );
}

// ─── PROJECT STAGE CONTENT: Order ─────────────────────────────────────────────

function OrderStageContent() {
  const timelineSteps = [
    { label: "Supplier Selected", done: true },
    { label: "PO Confirmed", done: true },
    { label: "In Production", done: true },
    { label: "First Article Inspection", done: false },
    { label: "Delivery", done: false },
  ];

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-3">
        <div>
          <h2 className="text-lg font-bold text-graphite">Sourcing Decision</h2>
          <p className="text-sm text-steel mt-0.5">Order placed and in production.</p>
        </div>
        <span className="inline-flex items-center gap-1.5 bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-bold px-3 py-1.5 rounded-full ml-auto flex-shrink-0">
          <CheckCircle2 className="h-3.5 w-3.5" />
          Order Placed
        </span>
      </div>

      {/* Summary Card */}
      <div className="bg-white border border-emerald-200 rounded-xl overflow-hidden">
        <div className="px-5 py-3 border-b border-emerald-100 bg-emerald-50/50 flex items-center gap-2">
          <Package className="h-4 w-4 text-emerald-600" />
          <p className="text-sm font-semibold text-emerald-800">Order Summary</p>
        </div>
        <div className="divide-y divide-border">
          {[
            { label: "Selected Supplier", value: "Apex CNC Technologies", highlight: true },
            { label: "Final Price", value: "$9.20/pc (500 units = $4,600 total)", highlight: false },
            { label: "Lead Time", value: "14 business days", highlight: false },
            { label: "Order Date", value: "2 days ago", highlight: false },
            { label: "Status", value: "In Production", badge: true },
            { label: "Notes", value: "Drawing files sent. Awaiting first article.", highlight: false },
          ].map((row) => (
            <div key={row.label} className="flex items-center px-5 py-3 gap-4">
              <span className="w-36 flex-shrink-0 text-xs font-medium text-steel">{row.label}</span>
              {row.badge ? (
                <span className="text-xs bg-blue-50 text-blue-700 border border-blue-200 px-2.5 py-1 rounded-full font-semibold">{row.value}</span>
              ) : (
                <span className={cn("text-sm flex-1", row.highlight ? "font-bold text-graphite" : "text-graphite")}>{row.value}</span>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Timeline */}
      <div className="bg-white border border-border rounded-xl p-5">
        <h3 className="text-sm font-semibold text-graphite mb-4 flex items-center gap-2">
          <Activity className="h-4 w-4 text-steel" />
          Order Timeline
        </h3>
        <div className="space-y-0">
          {timelineSteps.map((step, idx) => (
            <div key={step.label} className="flex items-start gap-3">
              <div className="flex flex-col items-center flex-shrink-0">
                <div className={cn(
                  "w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 border-2 transition-all",
                  step.done
                    ? "bg-emerald-500 border-emerald-500"
                    : "bg-white border-border"
                )}>
                  {step.done ? (
                    <CheckCircle2 className="h-3.5 w-3.5 text-white" />
                  ) : (
                    <span className="w-2 h-2 rounded-full bg-border" />
                  )}
                </div>
                {idx < timelineSteps.length - 1 ? (
                  <div className={cn("w-px flex-1 my-1", step.done ? "bg-emerald-200" : "bg-border")} style={{ minHeight: "20px" }} />
                ) : null}
              </div>
              <div className={cn("pb-4", idx === timelineSteps.length - 1 ? "pb-0" : "")}>
                <p className={cn("text-sm font-semibold leading-tight", step.done ? "text-graphite" : "text-steel/50")}>{step.label}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Actions */}
      <div className="flex gap-2 flex-wrap">
        <Button variant="outline" className="border-border h-9 text-sm">
          Add Notes
        </Button>
        <Button variant="outline" className="border-border h-9 text-sm">
          <CheckCircle2 className="h-4 w-4 mr-1.5" />
          Mark as Delivered
        </Button>
        <Button variant="ghost" className="text-steel h-9 text-sm hover:text-red-600 hover:bg-red-50">
          <Trash2 className="h-4 w-4 mr-1.5" />
          Archive Project
        </Button>
      </div>
    </div>
  );
}

// ─── PROJECT MODE: Full View ──────────────────────────────────────────────────

interface ProjectViewProps {
  project: Project;
  onBack: () => void;
}

function ProjectView({ project, onBack }: ProjectViewProps) {
  const [activeStage, setActiveStage] = useState<StageId>(project.stage);

  return (
    <div className="space-y-5">
      {/* Back + Project Header */}
      <div>
        <button
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-sm text-steel hover:text-graphite font-medium transition-colors mb-4 group"
        >
          <ChevronLeft className="h-4 w-4 transition-transform group-hover:-translate-x-0.5" />
          All Projects
        </button>

        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold text-graphite tracking-tight leading-tight">{project.name}</h1>
            <div className="flex items-center gap-2.5 mt-2 flex-wrap">
              <span className="bg-secondary border border-border text-graphite text-xs font-medium px-2.5 py-1 rounded-full">{project.category}</span>
              <StageBadge stage={project.stage} />
              <span className="text-xs text-steel/60 flex items-center gap-1">
                <Clock className="h-3 w-3" />
                Created 3 days ago · Last updated {project.updated}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Stage Progress Bar */}
      <StageProgress
        currentStage={project.stage}
        activeStage={activeStage}
        onStageClick={setActiveStage}
      />

      {/* Split Layout */}
      <div className="flex flex-col lg:flex-row gap-5 items-start">
        {/* Main Content */}
        <div className="flex-1 min-w-0 bg-secondary/30 border border-border rounded-xl p-5">
          {activeStage === "search" ? <SearchStageContent /> : null}
          {activeStage === "rfq" ? <RFQStageContent /> : null}
          {activeStage === "quotes" ? <QuotesStageContent /> : null}
          {activeStage === "shortlist" ? <ShortlistStageContent /> : null}
          {activeStage === "order" ? <OrderStageContent /> : null}
        </div>

        {/* AI Copilot Panel */}
        <div className="w-full lg:w-[320px] xl:w-[360px] flex-shrink-0">
          <AIPanel stage={activeStage} />
        </div>
      </div>
    </div>
  );
}

// ─── LIST MODE: Full View ─────────────────────────────────────────────────────

interface ListViewProps {
  onSelectProject: (id: string) => void;
}

function ListView({ onSelectProject }: ListViewProps) {
  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-graphite tracking-tight font-display leading-tight">Procurement Pipeline</h1>
          <p className="text-steel mt-1.5 text-sm leading-relaxed max-w-lg">
            Manage every sourcing project from search to order in one place.
          </p>
        </div>
        <div className="flex items-center gap-2.5 flex-shrink-0">
          <Button asChild variant="outline" className="border-border h-9 text-sm">
            <Link to="/buyer-workspace">View Workspace</Link>
          </Button>
          <Button className="h-9 text-sm">
            <Plus className="h-4 w-4 mr-1.5" />
            New Project
          </Button>
        </div>
      </div>

      {/* Stats Bar */}
      <StatsBar />

      {/* Stage Legend */}
      <StageLegend />

      {/* Project Table */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-sm font-semibold text-graphite flex items-center gap-2">
            <FolderOpen className="h-4 w-4 text-steel" />
            All Projects
            <span className="text-xs bg-secondary border border-border text-steel px-2 py-0.5 rounded-full font-medium">{PROJECTS.length}</span>
          </h2>
        </div>
        <ProjectTable onSelect={onSelectProject} />
      </div>
    </div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function ProcurementPipeline() {
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>("p1");

  const selectedProject = selectedProjectId
    ? PROJECTS.find((p) => p.id === selectedProjectId) ?? null
    : null;

  return (
    <Layout hideSearch>
      <div className="min-h-screen bg-[#F8F8F8]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {selectedProject ? (
            <ProjectView
              project={selectedProject}
              onBack={() => setSelectedProjectId(null)}
            />
          ) : (
            <ListView onSelectProject={setSelectedProjectId} />
          )}
        </div>
      </div>
    </Layout>
  );
}
