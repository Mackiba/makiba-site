import { useState } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  LayoutDashboard,
  FolderOpen,
  Users,
  ShoppingCart,
  FileText,
  DollarSign,
  ShieldCheck,
  Zap,
  MessageSquare,
  Activity,
  Settings,
  ChevronRight,
  Plus,
  Eye,
  Edit3,
  Trash2,
  Flag,
  CheckCircle2,
  AlertCircle,
  Clock,
  Star,
  Send,
  Archive,
  Shield,
  MapPin,
  TrendingUp,
  BarChart3,
  Brain,
  Tag,
  Award,
  Bell,
  Search,
  Filter,
  MoreHorizontal,
  X,
  Check,
  ArrowUpRight,
  Package,
  Layers,
  RefreshCw,
  UserCheck,
  AlertTriangle,
  Inbox,
  SlidersHorizontal,
} from "lucide-react";

// ─── PLATFORM STATS ───────────────────────────────────────────────────────────
const PLATFORM_STATS = {
  activeProjects: 24,
  openRFQs: 18,
  quotesSubmitted: 47,
  verifiedSuppliers: 34,
  pendingVerification: 6,
  aiMatchExceptions: 3,
  openOperatorTasks: 8,
};

// ─── PROJECTS ─────────────────────────────────────────────────────────────────
type ProjectStatus = "active" | "needs_review" | "blocked" | "completed" | "archived";
interface AdminProject {
  id: string;
  name: string;
  buyer: string;
  category: string;
  stage: string;
  suppliers: number;
  quotes: number;
  priority: "high" | "medium" | "low";
  status: ProjectStatus;
  updated: string;
  operator?: string;
  note?: string;
}
const PROJECTS: AdminProject[] = [
  { id: "p1", name: "CNC Aluminum Housing – 500 pcs", buyer: "Meridian Industrial Corp.", category: "Custom Manufacturing", stage: "Quotes", suppliers: 3, quotes: 2, priority: "high", status: "active", updated: "2 hours ago", operator: "Sarah K." },
  { id: "p2", name: "Stainless Steel Brackets – 1,000 pcs", buyer: "Atlas Defense Systems", category: "Sheet Metal", stage: "Shortlist", suppliers: 5, quotes: 4, priority: "high", status: "active", updated: "5 hours ago", operator: "James R." },
  { id: "p3", name: "PCBA Assembly – 200 units", buyer: "NorthTech Electronics", category: "Electronics", stage: "Quotes", suppliers: 4, quotes: 1, priority: "medium", status: "needs_review", updated: "1 day ago", note: "AI routed incorrectly — follow up needed" },
  { id: "p4", name: "Injection Molded ABS Enclosures", buyer: "Pacific Systems Inc.", category: "Plastics", stage: "Order", suppliers: 6, quotes: 4, priority: "low", status: "completed", updated: "2 days ago" },
  { id: "p5", name: "Titanium Fasteners M6×20mm", buyer: "Centennial Motion", category: "Fasteners", stage: "Quotes", suppliers: 4, quotes: 2, priority: "medium", status: "active", updated: "3 days ago" },
  { id: "p6", name: "Heat Exchangers – Process Cooling", buyer: "Gulf Chemical Corp.", category: "Process Equipment", stage: "RFQ", suppliers: 2, quotes: 0, priority: "high", status: "blocked", updated: "4 hours ago", note: "No suppliers available for this category — manual curation needed" },
  { id: "p7", name: "Custom Corrugated Shipping Boxes", buyer: "Meridian Industrial Corp.", category: "Packaging", stage: "RFQ", suppliers: 2, quotes: 0, priority: "low", status: "active", updated: "1 day ago" },
];

// ─── SUPPLIERS ────────────────────────────────────────────────────────────────
type VerificationStatus = "unverified" | "submitted" | "review" | "verified" | "preferred" | "suspended";
interface AdminSupplier {
  id: string;
  name: string;
  location: string;
  categories: string[];
  verification: VerificationStatus;
  profileCompletion: number;
  availability: string;
  responseRate: number;
  lastActivity: string;
  note?: string;
}
const SUPPLIERS: AdminSupplier[] = [
  { id: "s1", name: "Apex CNC Technologies", location: "Cleveland, OH", categories: ["CNC Machining", "Aerospace"], verification: "preferred", profileCompletion: 100, availability: "Available", responseRate: 96, lastActivity: "2 hours ago" },
  { id: "s2", name: "Midwest Metal Fabricators", location: "Indianapolis, IN", categories: ["Sheet Metal", "Fabrication"], verification: "verified", profileCompletion: 95, availability: "Available", responseRate: 88, lastActivity: "1 day ago" },
  { id: "s3", name: "Rocky Mountain Electronics", location: "Denver, CO", categories: ["PCB Assembly", "Electronics"], verification: "verified", profileCompletion: 88, availability: "Limited", responseRate: 84, lastActivity: "2 days ago" },
  { id: "s4", name: "Gulf Coast Packaging", location: "New Orleans, LA", categories: ["Packaging", "Corrugated"], verification: "submitted", profileCompletion: 62, availability: "Unknown", responseRate: 45, lastActivity: "5 days ago", note: "Missing certifications. Sent request." },
  { id: "s5", name: "Desert Tech Assembly", location: "Phoenix, AZ", categories: ["Electronics Assembly"], verification: "review", profileCompletion: 71, availability: "Available", responseRate: 55, lastActivity: "2 weeks ago", note: "Under review since Mar 10." },
  { id: "s6", name: "Buckeye Tool Supply", location: "Columbus, OH", categories: ["MRO Supplies", "Tooling"], verification: "unverified", profileCompletion: 30, availability: "Unknown", responseRate: 0, lastActivity: "Never" },
  { id: "s7", name: "Pacific Weld Tech", location: "Portland, OR", categories: ["Sheet Metal", "Welding"], verification: "verified", profileCompletion: 90, availability: "Limited", responseRate: 73, lastActivity: "1 week ago" },
  { id: "s8", name: "SensorTech USA", location: "Houston, TX", categories: ["Sensors", "Automation"], verification: "preferred", profileCompletion: 98, availability: "Available", responseRate: 91, lastActivity: "3 days ago" },
];

// ─── BUYERS ───────────────────────────────────────────────────────────────────
interface AdminBuyer {
  id: string;
  name: string;
  company: string;
  projects: number;
  rfqs: number;
  quotes: number;
  status: "active" | "inactive" | "flagged";
  lastActivity: string;
  owner?: string;
}
const BUYERS: AdminBuyer[] = [
  { id: "b1", name: "Marcus Chen", company: "Meridian Industrial Corp.", projects: 3, rfqs: 7, quotes: 12, status: "active", lastActivity: "2 hours ago", owner: "Sarah K." },
  { id: "b2", name: "Rachel Torres", company: "Atlas Defense Systems", projects: 2, rfqs: 4, quotes: 8, status: "active", lastActivity: "1 day ago" },
  { id: "b3", name: "Kevin Park", company: "NorthTech Electronics", projects: 2, rfqs: 5, quotes: 6, status: "active", lastActivity: "2 days ago" },
  { id: "b4", name: "Donna Walsh", company: "Pacific Systems Inc.", projects: 1, rfqs: 3, quotes: 5, status: "active", lastActivity: "1 week ago" },
  { id: "b5", name: "Tyler Brooks", company: "Gulf Chemical Corp.", projects: 1, rfqs: 2, quotes: 0, status: "flagged", lastActivity: "4 hours ago", owner: "James R." },
];

// ─── VERIFICATION QUEUE ───────────────────────────────────────────────────────
interface VerificationRecord {
  id: string;
  supplier: string;
  location: string;
  categories: string[];
  submitted: string;
  profileCompletion: number;
  certifications: string[];
  status: "submitted" | "review" | "needs_info" | "approved" | "rejected";
  reviewerNotes?: string;
  reviewer?: string;
}
const VERIFICATION_QUEUE: VerificationRecord[] = [
  { id: "v1", supplier: "Gulf Coast Packaging", location: "New Orleans, LA", categories: ["Packaging", "Corrugated"], submitted: "Mar 9, 2026", profileCompletion: 62, certifications: [], status: "needs_info", reviewerNotes: "Missing ISO certification upload. Requested via email Mar 11.", reviewer: "Sarah K." },
  { id: "v2", supplier: "Desert Tech Assembly", location: "Phoenix, AZ", categories: ["Electronics Assembly"], submitted: "Mar 10, 2026", profileCompletion: 71, certifications: ["ISO 9001"], status: "review", reviewerNotes: "Profile looks solid. Waiting for facility photos.", reviewer: "James R." },
  { id: "v3", supplier: "Buckeye Tool Supply", location: "Columbus, OH", categories: ["MRO Supplies"], submitted: "Mar 12, 2026", profileCompletion: 30, certifications: [], status: "submitted", reviewerNotes: "", reviewer: undefined },
  { id: "v4", supplier: "Lone Star Metal Works", location: "Dallas, TX", categories: ["Sheet Metal", "Laser Cut"], submitted: "Mar 8, 2026", profileCompletion: 88, certifications: ["ISO 9001"], status: "review", reviewerNotes: "All docs in order. Pending final approval.", reviewer: "Sarah K." },
];

// ─── AI MATCHING ──────────────────────────────────────────────────────────────
interface AIMatchCase {
  id: string;
  project: string;
  buyer: string;
  detectedCategory: string;
  confidence: number;
  suggestedSuppliers: { name: string; score: number; reason: string }[];
  exception?: string;
  status: "approved" | "exception" | "pending";
}
const AI_MATCHES: AIMatchCase[] = [
  { id: "m1", project: "CNC Aluminum Housing – 500 pcs", buyer: "Meridian Industrial Corp.", detectedCategory: "Custom Manufacturing", confidence: 94, suggestedSuppliers: [{ name: "Apex CNC Technologies", score: 94, reason: "5-axis CNC, AS9100, aluminum specialist" }, { name: "Precision Dynamics LLC", score: 87, reason: "CNC milling, ISO 9001, Midwest region" }, { name: "Great Lakes Manufacturing", score: 81, reason: "High-speed aluminum, 10-day lead time" }], status: "approved" },
  { id: "m2", project: "PCBA Assembly – 200 units", buyer: "NorthTech Electronics", detectedCategory: "Components Marketplace", confidence: 52, suggestedSuppliers: [{ name: "Rocky Mountain Electronics", score: 78, reason: "PCB assembly, IPC Class 2" }, { name: "Northern Integration Systems", score: 71, reason: "Box build, electromechanical" }], exception: "Low confidence. AI routed to Components instead of Custom Manufacturing RFQ. Category overlap detected.", status: "exception" },
  { id: "m3", project: "Heat Exchangers – Process Cooling", buyer: "Gulf Chemical Corp.", detectedCategory: "Process Equipment", confidence: 88, suggestedSuppliers: [], exception: "No verified suppliers available for this category. Manual assignment needed.", status: "exception" },
  { id: "m4", project: "Titanium Fasteners M6×20mm", buyer: "Centennial Motion", detectedCategory: "Industrial Components", confidence: 79, suggestedSuppliers: [{ name: "Nutmeg Aerospace Fasteners", score: 85, reason: "Titanium fasteners, NADCAP, ITAR" }, { name: "Silver State Alloy Fasteners", score: 77, reason: "Specialty alloys, MOQ=100" }], status: "pending" },
];

// ─── ACTIVITY LOG ─────────────────────────────────────────────────────────────
interface ActivityEvent {
  id: number;
  color: string;
  type: string;
  title: string;
  desc: string;
  time: string;
  entity: "project" | "supplier" | "buyer" | "rfq" | "quote" | "verification" | "ai";
}
const ACTIVITY_LOG: ActivityEvent[] = [
  { id: 1, color: "bg-blue-400", type: "Project", title: "New project created", desc: "CNC Aluminum Housing by Meridian Industrial Corp.", time: "2 hours ago", entity: "project" },
  { id: 2, color: "bg-emerald-400", type: "Quote", title: "Quote received", desc: "Apex CNC Technologies submitted $9.20/pc for RFQ-2024-001", time: "2 hours ago", entity: "quote" },
  { id: 3, color: "bg-amber-400", type: "Verification", title: "Verification submitted", desc: "Buckeye Tool Supply submitted profile for review", time: "3 hours ago", entity: "verification" },
  { id: 4, color: "bg-red-400", type: "AI", title: "AI match exception", desc: "PCBA Assembly routing flagged — low confidence (52%)", time: "1 day ago", entity: "ai" },
  { id: 5, color: "bg-violet-400", type: "Buyer", title: "New buyer registered", desc: "Tyler Brooks — Gulf Chemical Corp.", time: "1 day ago", entity: "buyer" },
  { id: 6, color: "bg-indigo-400", type: "RFQ", title: "RFQ sent to 4 suppliers", desc: "Stainless Steel Brackets — Atlas Defense Systems", time: "2 days ago", entity: "rfq" },
  { id: 7, color: "bg-emerald-400", type: "Verification", title: "Supplier verified", desc: "Pacific Weld Tech approved as Verified Supplier", time: "3 days ago", entity: "verification" },
  { id: 8, color: "bg-blue-400", type: "Project", title: "Project moved to Shortlist", desc: "Stainless Steel Brackets — Atlas Defense Systems", time: "4 days ago", entity: "project" },
  { id: 9, color: "bg-teal-400", type: "Supplier", title: "Availability updated", desc: "SensorTech USA set to Available Now", time: "4 days ago", entity: "supplier" },
  { id: 10, color: "bg-amber-400", type: "Quote", title: "Revision requested", desc: "Buyer requested lead time revision from Apex CNC", time: "5 days ago", entity: "quote" },
];

// ─── OPERATOR TASKS ───────────────────────────────────────────────────────────
interface OperatorTask {
  id: string;
  title: string;
  entity: string;
  assignee: string;
  priority: "high" | "medium" | "low";
  status: "open" | "in_progress" | "waiting" | "completed";
  dueDate: string;
}
const OPERATOR_TASKS: OperatorTask[] = [
  { id: "t1", title: "Review Desert Tech Assembly verification", entity: "Supplier Verification", assignee: "James R.", priority: "high", status: "in_progress", dueDate: "Mar 15" },
  { id: "t2", title: "Manually assign suppliers for Heat Exchangers project", entity: "AI Exception", assignee: "Sarah K.", priority: "high", status: "open", dueDate: "Mar 15" },
  { id: "t3", title: "Re-run AI matching for PCBA Assembly", entity: "AI Exception", assignee: "James R.", priority: "medium", status: "open", dueDate: "Mar 16" },
  { id: "t4", title: "Follow up with Gulf Coast Packaging on certifications", entity: "Supplier Verification", assignee: "Sarah K.", priority: "medium", status: "waiting", dueDate: "Mar 18" },
  { id: "t5", title: "Review Tyler Brooks account flag", entity: "Buyer Account", assignee: "Sarah K.", priority: "low", status: "open", dueDate: "Mar 20" },
];

// ─── HELPERS ──────────────────────────────────────────────────────────────────

function PriorityBadge({ priority }: { priority: "high" | "medium" | "low" }) {
  return (
    <span className={cn(
      "inline-flex items-center px-2 py-0.5 rounded text-[11px] font-semibold uppercase tracking-wide",
      priority === "high" && "bg-red-100 text-red-700",
      priority === "medium" && "bg-amber-100 text-amber-700",
      priority === "low" && "bg-gray-100 text-gray-500"
    )}>
      {priority}
    </span>
  );
}

function ProjectStatusBadge({ status }: { status: ProjectStatus }) {
  const map: Record<ProjectStatus, string> = {
    active: "bg-blue-100 text-blue-700",
    needs_review: "bg-amber-100 text-amber-700",
    blocked: "bg-red-100 text-red-700",
    completed: "bg-emerald-100 text-emerald-700",
    archived: "bg-slate-100 text-slate-500",
  };
  const label: Record<ProjectStatus, string> = {
    active: "Active",
    needs_review: "Needs Review",
    blocked: "Blocked",
    completed: "Completed",
    archived: "Archived",
  };
  return (
    <span className={cn("inline-flex items-center px-2 py-0.5 rounded text-[11px] font-semibold", map[status])}>
      {label[status]}
    </span>
  );
}

function VerificationBadge({ status }: { status: VerificationStatus }) {
  const map: Record<VerificationStatus, string> = {
    preferred: "bg-violet-100 text-violet-700",
    verified: "bg-emerald-100 text-emerald-700",
    review: "bg-amber-100 text-amber-700",
    submitted: "bg-blue-100 text-blue-700",
    unverified: "bg-gray-100 text-gray-500",
    suspended: "bg-red-100 text-red-700",
  };
  const label: Record<VerificationStatus, string> = {
    preferred: "Preferred",
    verified: "Verified",
    review: "Under Review",
    submitted: "Submitted",
    unverified: "Unverified",
    suspended: "Suspended",
  };
  return (
    <span className={cn("inline-flex items-center px-2 py-0.5 rounded text-[11px] font-semibold", map[status])}>
      {label[status]}
    </span>
  );
}

function VerifStatusBadge({ status }: { status: VerificationRecord["status"] }) {
  const map: Record<VerificationRecord["status"], string> = {
    submitted: "bg-blue-100 text-blue-700",
    review: "bg-amber-100 text-amber-700",
    needs_info: "bg-orange-100 text-orange-700",
    approved: "bg-emerald-100 text-emerald-700",
    rejected: "bg-red-100 text-red-700",
  };
  const label: Record<VerificationRecord["status"], string> = {
    submitted: "Submitted",
    review: "Under Review",
    needs_info: "Needs Info",
    approved: "Approved",
    rejected: "Rejected",
  };
  return (
    <span className={cn("inline-flex items-center px-2 py-0.5 rounded text-[11px] font-semibold", map[status])}>
      {label[status]}
    </span>
  );
}

function TaskStatusBadge({ status }: { status: OperatorTask["status"] }) {
  const map: Record<OperatorTask["status"], string> = {
    open: "bg-gray-100 text-gray-600",
    in_progress: "bg-blue-100 text-blue-700",
    waiting: "bg-amber-100 text-amber-700",
    completed: "bg-emerald-100 text-emerald-700",
  };
  const label: Record<OperatorTask["status"], string> = {
    open: "Open",
    in_progress: "In Progress",
    waiting: "Waiting",
    completed: "Completed",
  };
  return (
    <span className={cn("inline-flex items-center px-2 py-0.5 rounded text-[11px] font-semibold", map[status])}>
      {label[status]}
    </span>
  );
}

function ResponseRateBar({ rate }: { rate: number }) {
  const color = rate >= 80 ? "bg-emerald-500" : rate >= 50 ? "bg-amber-500" : "bg-red-500";
  return (
    <div className="flex items-center gap-2">
      <div className="w-16 h-1.5 bg-gray-200 rounded-full overflow-hidden">
        <div className={cn("h-full rounded-full", color)} style={{ width: `${rate}%` }} />
      </div>
      <span className="text-xs text-gray-600">{rate}%</span>
    </div>
  );
}

function ProfileBar({ pct }: { pct: number }) {
  const color = pct >= 80 ? "bg-emerald-500" : pct >= 60 ? "bg-amber-500" : "bg-red-500";
  return (
    <div className="flex items-center gap-2">
      <div className="w-16 h-1.5 bg-gray-200 rounded-full overflow-hidden">
        <div className={cn("h-full rounded-full", color)} style={{ width: `${pct}%` }} />
      </div>
      <span className="text-xs text-gray-600">{pct}%</span>
    </div>
  );
}

function ConfidenceBadge({ score }: { score: number }) {
  const cls = score >= 80 ? "text-emerald-700 bg-emerald-100" : score >= 60 ? "text-amber-700 bg-amber-100" : "text-red-700 bg-red-100";
  return (
    <span className={cn("inline-flex items-center px-2 py-0.5 rounded text-[11px] font-bold", cls)}>
      {score}% confidence
    </span>
  );
}

function AIStatusBadge({ status }: { status: AIMatchCase["status"] }) {
  const map: Record<AIMatchCase["status"], string> = {
    approved: "bg-emerald-100 text-emerald-700",
    exception: "bg-red-100 text-red-700",
    pending: "bg-amber-100 text-amber-700",
  };
  return (
    <span className={cn("inline-flex items-center px-2 py-0.5 rounded text-[11px] font-semibold", map[status])}>
      {status === "approved" ? "Approved" : status === "exception" ? "Exception" : "Pending"}
    </span>
  );
}

// ─── DETAIL DRAWER ────────────────────────────────────────────────────────────
function ProjectDetailDrawer({ project, onClose }: { project: AdminProject; onClose: () => void }) {
  const [note, setNote] = useState<string>(project.note ?? "");
  return (
    <div className="fixed inset-0 z-50 flex">
      <div className="flex-1 bg-black/40" onClick={onClose} />
      <div className="w-[480px] bg-white h-full overflow-y-auto shadow-2xl flex flex-col animate-slide-in-right">
        {/* Header */}
        <div className="flex items-start justify-between p-6 border-b border-gray-100">
          <div className="flex-1 pr-4">
            <h2 className="font-semibold text-gray-900 text-base leading-snug">{project.name}</h2>
            <p className="text-sm text-gray-500 mt-1">{project.buyer}</p>
          </div>
          <button onClick={onClose} className="p-1.5 rounded hover:bg-gray-100 text-gray-400 hover:text-gray-700 transition-colors">
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Status row */}
        <div className="px-6 py-4 flex flex-wrap gap-2 border-b border-gray-100">
          <ProjectStatusBadge status={project.status} />
          <PriorityBadge priority={project.priority} />
          <span className="inline-flex items-center px-2 py-0.5 rounded bg-gray-100 text-[11px] font-semibold text-gray-600">
            Stage: {project.stage}
          </span>
        </div>

        {/* Details */}
        <div className="px-6 py-5 space-y-4 flex-1">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wide text-gray-400 mb-1">Category</p>
              <p className="text-sm text-gray-800">{project.category}</p>
            </div>
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wide text-gray-400 mb-1">Stage</p>
              <p className="text-sm text-gray-800">{project.stage}</p>
            </div>
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wide text-gray-400 mb-1">Suppliers Contacted</p>
              <p className="text-sm text-gray-800 font-semibold">{project.suppliers}</p>
            </div>
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wide text-gray-400 mb-1">Quotes Received</p>
              <p className="text-sm text-gray-800 font-semibold">{project.quotes}</p>
            </div>
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wide text-gray-400 mb-1">Priority</p>
              <PriorityBadge priority={project.priority} />
            </div>
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wide text-gray-400 mb-1">Assigned Operator</p>
              <p className="text-sm text-gray-800">{project.operator ?? "Unassigned"}</p>
            </div>
          </div>

          {/* Internal Note */}
          <div className="pt-2">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-gray-400 mb-2">Internal Note</p>
            <textarea
              value={note}
              onChange={(e) => setNote(e.target.value)}
              rows={3}
              placeholder="Add an internal note..."
              className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2 text-gray-800 placeholder-gray-400 resize-none focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <button className="mt-2 px-3 py-1.5 text-xs font-semibold bg-gray-900 text-white rounded-lg hover:bg-gray-800 transition-colors">
              Save Note
            </button>
          </div>
        </div>

        {/* Action buttons */}
        <div className="p-6 border-t border-gray-100 flex flex-wrap gap-2">
          <Link to={`/projects/${project.id}`}>
            <button className="px-3 py-1.5 text-xs font-semibold bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-1.5">
              <ArrowUpRight className="h-3.5 w-3.5" />
              View Full Project
            </button>
          </Link>
          <button className="px-3 py-1.5 text-xs font-semibold border border-gray-200 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors flex items-center gap-1.5">
            <RefreshCw className="h-3.5 w-3.5" />
            Re-run Matching
          </button>
          <button className="px-3 py-1.5 text-xs font-semibold border border-gray-200 text-gray-500 rounded-lg hover:bg-gray-50 transition-colors flex items-center gap-1.5">
            <Archive className="h-3.5 w-3.5" />
            Archive
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── NAV ITEM TYPES ───────────────────────────────────────────────────────────
type NavSection =
  | "overview"
  | "projects"
  | "suppliers"
  | "buyers"
  | "rfqs"
  | "quotes"
  | "verification"
  | "ai_matching"
  | "messages"
  | "activity"
  | "settings";

// ─── OVERVIEW SECTION ─────────────────────────────────────────────────────────
function OverviewSection({ onOpenDrawer }: { onOpenDrawer: (p: AdminProject) => void }) {
  const attentionProjects = PROJECTS.filter(p => p.status === "needs_review" || p.status === "blocked");
  const recentActivity = ACTIVITY_LOG.slice(0, 5);
  const exceptions = AI_MATCHES.filter(m => m.status === "exception");

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Admin Console</h1>
          <p className="text-sm text-gray-500 mt-1">Platform operations overview — Makiba Industrial Sourcing Network</p>
        </div>
        <button className="flex items-center gap-2 px-3 py-2 text-sm border border-gray-200 rounded-lg text-gray-600 hover:bg-gray-50 transition-colors">
          <RefreshCw className="h-3.5 w-3.5" />
          Refresh Data
          <span className="text-xs text-gray-400 ml-1">Last updated: just now</span>
        </button>
      </div>

      {/* Stats Bar */}
      <div className="grid grid-cols-4 gap-3">
        {[
          { label: "Active Projects", value: PLATFORM_STATS.activeProjects, icon: FolderOpen, color: "text-blue-600", bg: "bg-blue-50", pulse: false },
          { label: "Open RFQs", value: PLATFORM_STATS.openRFQs, icon: FileText, color: "text-indigo-600", bg: "bg-indigo-50", pulse: false },
          { label: "Quotes Submitted", value: PLATFORM_STATS.quotesSubmitted, icon: DollarSign, color: "text-emerald-600", bg: "bg-emerald-50", pulse: false },
          { label: "Verified Suppliers", value: PLATFORM_STATS.verifiedSuppliers, icon: ShieldCheck, color: "text-emerald-600", bg: "bg-emerald-50", pulse: false },
        ].map((stat) => (
          <div key={stat.label} className="bg-white border border-gray-100 rounded-xl p-4 shadow-sm">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-semibold text-gray-500 uppercase tracking-wide">{stat.label}</span>
              <div className={cn("p-1.5 rounded-lg", stat.bg)}>
                <stat.icon className={cn("h-3.5 w-3.5", stat.color)} />
              </div>
            </div>
            <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
          </div>
        ))}
      </div>
      <div className="grid grid-cols-3 gap-3">
        {[
          { label: "Pending Verification", value: PLATFORM_STATS.pendingVerification, icon: Shield, color: "text-amber-600", bg: "bg-amber-50", pulse: true },
          { label: "AI Match Exceptions", value: PLATFORM_STATS.aiMatchExceptions, icon: AlertTriangle, color: "text-red-600", bg: "bg-red-50", pulse: true },
          { label: "Open Tasks", value: PLATFORM_STATS.openOperatorTasks, icon: CheckCircle2, color: "text-violet-600", bg: "bg-violet-50", pulse: false },
        ].map((stat) => (
          <div key={stat.label} className="bg-white border border-gray-100 rounded-xl p-4 shadow-sm">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-semibold text-gray-500 uppercase tracking-wide">{stat.label}</span>
              <div className={cn("p-1.5 rounded-lg relative", stat.bg)}>
                <stat.icon className={cn("h-3.5 w-3.5", stat.color)} />
                {stat.pulse && <span className="absolute -top-0.5 -right-0.5 h-2 w-2 rounded-full bg-red-400 animate-pulse" />}
              </div>
            </div>
            <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
          </div>
        ))}
      </div>

      {/* Two-column operational panels */}
      <div className="grid grid-cols-5 gap-4">
        {/* Left 60% */}
        <div className="col-span-3 space-y-4">
          {/* Projects needing attention */}
          <div className="bg-white border border-gray-100 rounded-xl shadow-sm">
            <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
              <h2 className="font-semibold text-gray-900 text-sm">Sourcing Projects Needing Attention</h2>
              <span className="text-[11px] bg-amber-100 text-amber-700 px-2 py-0.5 rounded font-semibold">{attentionProjects.length} items</span>
            </div>
            <div className="divide-y divide-gray-50">
              {attentionProjects.map(p => (
                <div key={p.id} className="px-5 py-4 flex items-start gap-4 hover:bg-gray-50 transition-colors">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-semibold text-gray-900 text-sm truncate">{p.name}</span>
                      <PriorityBadge priority={p.priority} />
                      <ProjectStatusBadge status={p.status} />
                    </div>
                    <p className="text-xs text-gray-500 mt-0.5">{p.buyer} · {p.stage}</p>
                    {p.note && (
                      <p className="text-xs text-amber-700 mt-1 flex items-center gap-1">
                        <AlertCircle className="h-3 w-3 flex-shrink-0" />
                        {p.note}
                      </p>
                    )}
                    <p className="text-xs text-gray-400 mt-1">Updated {p.updated}</p>
                  </div>
                  <button
                    onClick={() => onOpenDrawer(p)}
                    className="px-3 py-1.5 text-xs font-semibold border border-gray-200 rounded-lg text-gray-700 hover:bg-gray-100 transition-colors whitespace-nowrap flex-shrink-0"
                  >
                    Review
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Recent Activity */}
          <div className="bg-white border border-gray-100 rounded-xl shadow-sm">
            <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
              <h2 className="font-semibold text-gray-900 text-sm">Recent Activity</h2>
            </div>
            <div className="px-5 py-3 space-y-3">
              {recentActivity.map(ev => (
                <div key={ev.id} className="flex items-start gap-3">
                  <div className={cn("h-2 w-2 rounded-full mt-2 flex-shrink-0", ev.color)} />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <ActivityTypeBadge type={ev.type} color={ev.color} />
                      <span className="text-sm font-medium text-gray-900">{ev.title}</span>
                    </div>
                    <p className="text-xs text-gray-500 mt-0.5">{ev.desc}</p>
                  </div>
                  <span className="text-xs text-gray-400 whitespace-nowrap flex-shrink-0">{ev.time}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right 40% */}
        <div className="col-span-2 space-y-4">
          {/* Operator Tasks */}
          <div className="bg-white border border-gray-100 rounded-xl shadow-sm">
            <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
              <h2 className="font-semibold text-gray-900 text-sm">Operator Tasks</h2>
              <span className="text-[11px] bg-violet-100 text-violet-700 px-2 py-0.5 rounded font-semibold">{OPERATOR_TASKS.length} open</span>
            </div>
            <div className="divide-y divide-gray-50">
              {OPERATOR_TASKS.map(task => (
                <div key={task.id} className="px-4 py-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-semibold text-gray-900 leading-snug">{task.title}</p>
                      <div className="flex items-center gap-1.5 mt-1 flex-wrap">
                        <span className="text-[10px] bg-gray-100 text-gray-500 px-1.5 py-0.5 rounded font-medium">{task.entity}</span>
                        <PriorityBadge priority={task.priority} />
                        <TaskStatusBadge status={task.status} />
                      </div>
                      <div className="flex items-center gap-2 mt-1.5">
                        <div className="h-5 w-5 rounded-full bg-gray-700 text-white text-[9px] font-bold flex items-center justify-center flex-shrink-0">
                          {task.assignee.split(" ")[0][0]}{task.assignee.split(" ")[1]?.[0] ?? ""}
                        </div>
                        <span className="text-[11px] text-gray-500">{task.assignee}</span>
                        <span className="text-[11px] text-gray-400">· Due {task.dueDate}</span>
                      </div>
                    </div>
                    <button className="text-xs text-blue-600 hover:text-blue-800 font-semibold whitespace-nowrap mt-0.5">Open</button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Verification Queue */}
          <div className="bg-white border border-gray-100 rounded-xl shadow-sm">
            <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
              <h2 className="font-semibold text-gray-900 text-sm">Verification Queue</h2>
              <span className="text-[11px] bg-amber-100 text-amber-700 px-2 py-0.5 rounded font-semibold animate-pulse">{VERIFICATION_QUEUE.length} pending</span>
            </div>
            <div className="divide-y divide-gray-50">
              {VERIFICATION_QUEUE.map(v => (
                <div key={v.id} className="px-4 py-3 flex items-center gap-3">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-semibold text-gray-900">{v.supplier}</span>
                      <VerifStatusBadge status={v.status} />
                    </div>
                    <ProfileBar pct={v.profileCompletion} />
                    {v.reviewer && <p className="text-[11px] text-gray-400 mt-0.5">Reviewer: {v.reviewer}</p>}
                  </div>
                  <button className="px-2.5 py-1 text-[11px] font-semibold border border-gray-200 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors flex-shrink-0">
                    Review
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* AI Exceptions Alert */}
          <div className="bg-white border border-red-100 rounded-xl shadow-sm">
            <div className="flex items-center justify-between px-5 py-4 border-b border-red-100">
              <div className="flex items-center gap-2">
                <AlertTriangle className="h-4 w-4 text-red-500" />
                <h2 className="font-semibold text-gray-900 text-sm">AI Exceptions Alert</h2>
              </div>
              <span className="text-[11px] bg-red-100 text-red-700 px-2 py-0.5 rounded font-semibold animate-pulse">{exceptions.length} exceptions</span>
            </div>
            <div className="divide-y divide-red-50">
              {exceptions.map(ex => (
                <div key={ex.id} className="px-4 py-3">
                  <p className="text-xs font-semibold text-gray-900">{ex.project}</p>
                  {ex.exception && <p className="text-xs text-red-600 mt-1">{ex.exception}</p>}
                  <button className="mt-2 px-2.5 py-1 text-[11px] font-semibold bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors">
                    Resolve
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function ActivityTypeBadge({ type, color }: { type: string; color: string }) {
  const textColor = color.replace("bg-", "text-").replace("-400", "-700");
  const bgColor = color.replace("bg-", "bg-").replace("-400", "-100");
  return (
    <span className={cn("inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-semibold", bgColor, textColor)}>
      {type}
    </span>
  );
}

// ─── PROJECTS SECTION ─────────────────────────────────────────────────────────
function ProjectsSection({ onOpenDrawer }: { onOpenDrawer: (p: AdminProject) => void }) {
  const [activeFilter, setActiveFilter] = useState<string>("all");
  const [search, setSearch] = useState<string>("");

  const filters: { label: string; key: string; count: number }[] = [
    { label: "All", key: "all", count: PROJECTS.length },
    { label: "Active", key: "active", count: PROJECTS.filter(p => p.status === "active").length },
    { label: "Needs Review", key: "needs_review", count: PROJECTS.filter(p => p.status === "needs_review").length },
    { label: "Blocked", key: "blocked", count: PROJECTS.filter(p => p.status === "blocked").length },
    { label: "Completed", key: "completed", count: PROJECTS.filter(p => p.status === "completed").length },
  ];

  const filtered = PROJECTS.filter(p => {
    const matchStatus = activeFilter === "all" || p.status === activeFilter;
    const matchSearch = search === "" || p.name.toLowerCase().includes(search.toLowerCase()) || p.buyer.toLowerCase().includes(search.toLowerCase());
    return matchStatus && matchSearch;
  });

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Sourcing Projects</h1>
          <p className="text-sm text-gray-500 mt-0.5">All active and historical sourcing projects across the platform.</p>
        </div>
        <button className="flex items-center gap-2 px-3 py-2 text-sm bg-gray-900 text-white rounded-lg hover:bg-gray-800 transition-colors font-semibold">
          <Plus className="h-3.5 w-3.5" />
          New Project
        </button>
      </div>

      {/* Filter bar */}
      <div className="flex items-center gap-3 flex-wrap">
        <div className="flex items-center gap-1">
          {filters.map(f => (
            <button
              key={f.key}
              onClick={() => setActiveFilter(f.key)}
              className={cn(
                "px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors",
                activeFilter === f.key
                  ? "bg-gray-900 text-white"
                  : "bg-white border border-gray-200 text-gray-600 hover:bg-gray-50"
              )}
            >
              {f.label} <span className={cn("ml-1", activeFilter === f.key ? "text-white/70" : "text-gray-400")}>{f.count}</span>
            </button>
          ))}
        </div>
        <div className="relative ml-auto">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-gray-400" />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search projects..."
            className="pl-8 pr-3 py-1.5 text-sm border border-gray-200 rounded-lg w-52 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <button className="flex items-center gap-1.5 px-3 py-1.5 text-xs border border-gray-200 rounded-lg text-gray-600 hover:bg-gray-50 font-semibold">
          <Filter className="h-3.5 w-3.5" />
          Filter
        </button>
      </div>

      {/* Table */}
      <div className="bg-white border border-gray-100 rounded-xl shadow-sm overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-gray-100 bg-gray-50">
              {["Project / Buyer", "Category", "Stage", "Suppliers", "Quotes", "Priority", "Status", "Operator", "Updated", "Actions"].map(col => (
                <th key={col} className="px-4 py-3 text-left text-[11px] font-semibold text-gray-500 uppercase tracking-wide whitespace-nowrap">{col}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {filtered.map(p => (
              <tr key={p.id} className="hover:bg-gray-50 transition-colors">
                <td className="px-4 py-3">
                  <div className="flex items-start gap-1.5">
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="font-semibold text-gray-900 text-xs leading-snug">{p.name}</span>
                        {p.note && <AlertCircle className="h-3 w-3 text-amber-500 flex-shrink-0" />}
                      </div>
                      <p className="text-[11px] text-gray-500 mt-0.5">{p.buyer}</p>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3 text-xs text-gray-600 whitespace-nowrap">{p.category}</td>
                <td className="px-4 py-3">
                  <span className="text-[11px] bg-gray-100 text-gray-700 px-2 py-0.5 rounded font-medium">{p.stage}</span>
                </td>
                <td className="px-4 py-3 text-xs text-gray-700 text-center font-semibold">{p.suppliers}</td>
                <td className="px-4 py-3 text-xs text-gray-700 text-center font-semibold">{p.quotes}</td>
                <td className="px-4 py-3"><PriorityBadge priority={p.priority} /></td>
                <td className="px-4 py-3"><ProjectStatusBadge status={p.status} /></td>
                <td className="px-4 py-3 text-xs text-gray-600">{p.operator ?? <span className="text-gray-400">—</span>}</td>
                <td className="px-4 py-3 text-xs text-gray-400 whitespace-nowrap">{p.updated}</td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => onOpenDrawer(p)}
                      className="px-2 py-1 text-[11px] font-semibold border border-gray-200 rounded text-gray-700 hover:bg-gray-100 transition-colors flex items-center gap-1"
                    >
                      <Eye className="h-3 w-3" />
                      View
                    </button>
                    <button className="p-1 rounded text-gray-400 hover:bg-gray-100 hover:text-gray-700 transition-colors">
                      <Edit3 className="h-3.5 w-3.5" />
                    </button>
                    <button className="p-1 rounded text-gray-400 hover:bg-gray-100 hover:text-gray-700 transition-colors">
                      <MoreHorizontal className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ─── SUPPLIERS SECTION ────────────────────────────────────────────────────────
function SuppliersSection() {
  const [activeFilter, setActiveFilter] = useState<string>("all");

  const filterOptions = ["all", "preferred", "verified", "review", "submitted", "unverified", "suspended"];
  const filterLabels: Record<string, string> = {
    all: "All",
    preferred: "Preferred",
    verified: "Verified",
    review: "Under Review",
    submitted: "Submitted",
    unverified: "Unverified",
    suspended: "Suspended",
  };

  const filtered = activeFilter === "all" ? SUPPLIERS : SUPPLIERS.filter(s => s.verification === activeFilter);

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Supplier Registry</h1>
          <p className="text-sm text-gray-500 mt-0.5">{SUPPLIERS.length} suppliers registered on the platform.</p>
        </div>
        <button className="flex items-center gap-2 px-3 py-2 text-sm bg-gray-900 text-white rounded-lg hover:bg-gray-800 transition-colors font-semibold">
          <Plus className="h-3.5 w-3.5" />
          Add Supplier
        </button>
      </div>

      <div className="flex items-center gap-1 flex-wrap">
        {filterOptions.map(f => (
          <button
            key={f}
            onClick={() => setActiveFilter(f)}
            className={cn(
              "px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors",
              activeFilter === f ? "bg-gray-900 text-white" : "bg-white border border-gray-200 text-gray-600 hover:bg-gray-50"
            )}
          >
            {filterLabels[f]}
          </button>
        ))}
      </div>

      <div className="bg-white border border-gray-100 rounded-xl shadow-sm overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-gray-100 bg-gray-50">
              {["Supplier / Location", "Categories", "Verification", "Profile %", "Availability", "Response Rate", "Last Activity", "Actions"].map(col => (
                <th key={col} className="px-4 py-3 text-left text-[11px] font-semibold text-gray-500 uppercase tracking-wide whitespace-nowrap">{col}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {filtered.map(s => (
              <tr key={s.id} className="hover:bg-gray-50 transition-colors">
                <td className="px-4 py-3">
                  <p className="font-semibold text-gray-900 text-xs">{s.name}</p>
                  <p className="text-[11px] text-gray-500 flex items-center gap-1 mt-0.5">
                    <MapPin className="h-3 w-3" /> {s.location}
                  </p>
                </td>
                <td className="px-4 py-3">
                  <div className="flex flex-wrap gap-1">
                    {s.categories.map(c => (
                      <span key={c} className="text-[10px] bg-gray-100 text-gray-600 px-1.5 py-0.5 rounded font-medium">{c}</span>
                    ))}
                  </div>
                </td>
                <td className="px-4 py-3"><VerificationBadge status={s.verification} /></td>
                <td className="px-4 py-3"><ProfileBar pct={s.profileCompletion} /></td>
                <td className="px-4 py-3">
                  <span className={cn("text-xs font-medium",
                    s.availability === "Available" ? "text-emerald-700" :
                    s.availability === "Limited" ? "text-amber-700" : "text-gray-400"
                  )}>{s.availability}</span>
                </td>
                <td className="px-4 py-3"><ResponseRateBar rate={s.responseRate} /></td>
                <td className="px-4 py-3 text-xs text-gray-400">{s.lastActivity}</td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-1">
                    <button className="px-2 py-1 text-[11px] font-semibold border border-gray-200 rounded text-gray-700 hover:bg-gray-100 transition-colors flex items-center gap-1">
                      <Eye className="h-3 w-3" />
                      View
                    </button>
                    {(s.verification === "submitted" || s.verification === "review") && (
                      <button className="px-2 py-1 text-[11px] font-semibold bg-emerald-600 text-white rounded hover:bg-emerald-700 transition-colors flex items-center gap-1">
                        <UserCheck className="h-3 w-3" />
                        Verify
                      </button>
                    )}
                    <button className="p-1 rounded text-gray-400 hover:bg-gray-100 hover:text-gray-700 transition-colors">
                      <MoreHorizontal className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ─── BUYERS SECTION ───────────────────────────────────────────────────────────
function BuyersSection() {
  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Buyer Accounts</h1>
          <p className="text-sm text-gray-500 mt-0.5">{BUYERS.length} registered buyers on the platform.</p>
        </div>
        <button className="flex items-center gap-2 px-3 py-2 text-sm bg-gray-900 text-white rounded-lg hover:bg-gray-800 transition-colors font-semibold">
          <Plus className="h-3.5 w-3.5" />
          Add Buyer
        </button>
      </div>

      <div className="bg-white border border-gray-100 rounded-xl shadow-sm overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-gray-100 bg-gray-50">
              {["Name / Company", "Projects", "RFQs", "Quotes", "Status", "Last Activity", "Owner", "Actions"].map(col => (
                <th key={col} className="px-4 py-3 text-left text-[11px] font-semibold text-gray-500 uppercase tracking-wide whitespace-nowrap">{col}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {BUYERS.map(b => (
              <tr key={b.id} className="hover:bg-gray-50 transition-colors">
                <td className="px-4 py-3">
                  <p className="font-semibold text-gray-900 text-xs">{b.name}</p>
                  <p className="text-[11px] text-gray-500 mt-0.5">{b.company}</p>
                </td>
                <td className="px-4 py-3 text-xs font-semibold text-gray-700 text-center">{b.projects}</td>
                <td className="px-4 py-3 text-xs font-semibold text-gray-700 text-center">{b.rfqs}</td>
                <td className="px-4 py-3 text-xs font-semibold text-gray-700 text-center">{b.quotes}</td>
                <td className="px-4 py-3">
                  <span className={cn(
                    "inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-semibold",
                    b.status === "active" && "bg-emerald-100 text-emerald-700",
                    b.status === "inactive" && "bg-gray-100 text-gray-500",
                    b.status === "flagged" && "bg-red-100 text-red-700"
                  )}>
                    {b.status === "flagged" && <AlertTriangle className="h-3 w-3" />}
                    {b.status === "active" ? "Active" : b.status === "inactive" ? "Inactive" : "Flagged"}
                  </span>
                </td>
                <td className="px-4 py-3 text-xs text-gray-400">{b.lastActivity}</td>
                <td className="px-4 py-3 text-xs text-gray-600">{b.owner ?? <span className="text-gray-400">—</span>}</td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-1">
                    <button className="px-2 py-1 text-[11px] font-semibold border border-gray-200 rounded text-gray-700 hover:bg-gray-100 transition-colors flex items-center gap-1">
                      <Eye className="h-3 w-3" />
                      View
                    </button>
                    <button className="p-1 rounded text-gray-400 hover:bg-gray-100 hover:text-gray-700 transition-colors">
                      <Edit3 className="h-3.5 w-3.5" />
                    </button>
                    <button className="p-1 rounded text-gray-400 hover:bg-gray-100 hover:text-gray-700 transition-colors">
                      <MoreHorizontal className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ─── VERIFICATION SECTION ─────────────────────────────────────────────────────
function VerificationSection() {
  const [activeFilter, setActiveFilter] = useState<string>("all");

  const filterOptions = [
    { key: "all", label: "All", count: VERIFICATION_QUEUE.length },
    { key: "submitted", label: "Submitted", count: VERIFICATION_QUEUE.filter(v => v.status === "submitted").length },
    { key: "review", label: "Under Review", count: VERIFICATION_QUEUE.filter(v => v.status === "review").length },
    { key: "needs_info", label: "Needs Info", count: VERIFICATION_QUEUE.filter(v => v.status === "needs_info").length },
    { key: "approved", label: "Approved", count: 0 },
    { key: "rejected", label: "Rejected", count: 0 },
  ];

  const filtered = activeFilter === "all" ? VERIFICATION_QUEUE : VERIFICATION_QUEUE.filter(v => v.status === activeFilter);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Supplier Verification Queue</h1>
        <p className="text-sm text-gray-500 mt-0.5">Review and approve supplier profiles before they appear in buyer matching.</p>
      </div>

      <div className="flex items-center gap-1 flex-wrap">
        {filterOptions.map(f => (
          <button
            key={f.key}
            onClick={() => setActiveFilter(f.key)}
            className={cn(
              "px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors",
              activeFilter === f.key ? "bg-gray-900 text-white" : "bg-white border border-gray-200 text-gray-600 hover:bg-gray-50"
            )}
          >
            {f.label} {f.count > 0 && <span className={cn("ml-1", activeFilter === f.key ? "text-white/70" : "text-gray-400")}>{f.count}</span>}
          </button>
        ))}
      </div>

      <div className="space-y-4">
        {filtered.map(v => (
          <div key={v.id} className="bg-white border border-gray-100 rounded-xl shadow-sm overflow-hidden">
            {/* Header */}
            <div className="px-6 py-4 border-b border-gray-100 flex items-start justify-between gap-4">
              <div>
                <div className="flex items-center gap-3 flex-wrap">
                  <h3 className="font-bold text-gray-900 text-base">{v.supplier}</h3>
                  <VerifStatusBadge status={v.status} />
                </div>
                <div className="flex items-center gap-4 mt-1">
                  <span className="text-xs text-gray-500 flex items-center gap-1"><MapPin className="h-3 w-3" />{v.location}</span>
                  <span className="text-xs text-gray-500">Submitted {v.submitted}</span>
                </div>
              </div>
            </div>

            {/* Profile completion */}
            <div className="px-6 py-4 border-b border-gray-100">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold text-gray-600">Profile Completion</span>
                <span className={cn("text-xs font-bold",
                  v.profileCompletion >= 80 ? "text-emerald-700" :
                  v.profileCompletion >= 60 ? "text-amber-700" : "text-red-700"
                )}>{v.profileCompletion}%</span>
              </div>
              <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
                <div
                  className={cn("h-full rounded-full transition-all",
                    v.profileCompletion >= 80 ? "bg-emerald-500" :
                    v.profileCompletion >= 60 ? "bg-amber-500" : "bg-red-500"
                  )}
                  style={{ width: `${v.profileCompletion}%` }}
                />
              </div>
            </div>

            {/* Details */}
            <div className="px-6 py-4 grid grid-cols-2 gap-6 border-b border-gray-100">
              <div className="space-y-3">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-gray-400 mb-1.5">Categories</p>
                  <div className="flex flex-wrap gap-1">
                    {v.categories.map(c => (
                      <span key={c} className="text-[11px] bg-blue-50 text-blue-700 px-2 py-0.5 rounded font-medium">{c}</span>
                    ))}
                  </div>
                </div>
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-gray-400 mb-1.5">Certifications</p>
                  {v.certifications.length > 0 ? (
                    <div className="flex flex-wrap gap-1">
                      {v.certifications.map(c => (
                        <span key={c} className="text-[11px] bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded font-medium">{c}</span>
                      ))}
                    </div>
                  ) : (
                    <span className="text-xs text-red-600 font-medium">None uploaded</span>
                  )}
                </div>
                {v.reviewer && (
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-wide text-gray-400 mb-1">Assigned Reviewer</p>
                    <div className="flex items-center gap-2">
                      <div className="h-6 w-6 rounded-full bg-gray-700 text-white text-[10px] font-bold flex items-center justify-center">
                        {v.reviewer[0]}
                      </div>
                      <span className="text-xs text-gray-700 font-medium">{v.reviewer}</span>
                    </div>
                  </div>
                )}
              </div>
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wide text-gray-400 mb-2">Reviewer Notes</p>
                {v.reviewerNotes ? (
                  <p className="text-sm text-gray-600 italic leading-relaxed">{v.reviewerNotes}</p>
                ) : (
                  <p className="text-sm text-gray-400 italic">No notes yet.</p>
                )}
              </div>
            </div>

            {/* Actions */}
            <div className="px-6 py-4 flex items-center gap-2 flex-wrap bg-gray-50">
              {(v.status === "review" || v.status === "submitted") && (
                <button className="px-4 py-2 text-xs font-semibold bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors flex items-center gap-1.5">
                  <Check className="h-3.5 w-3.5" />
                  Approve
                </button>
              )}
              <button className="px-4 py-2 text-xs font-semibold border border-amber-300 text-amber-700 bg-amber-50 rounded-lg hover:bg-amber-100 transition-colors flex items-center gap-1.5">
                <Send className="h-3.5 w-3.5" />
                Request Documents
              </button>
              <button className="px-4 py-2 text-xs font-semibold border border-gray-200 text-gray-700 rounded-lg hover:bg-gray-100 transition-colors flex items-center gap-1.5">
                <Edit3 className="h-3.5 w-3.5" />
                Add Notes
              </button>
              <button className="px-4 py-2 text-xs font-semibold text-red-600 hover:bg-red-50 rounded-lg transition-colors flex items-center gap-1.5">
                <X className="h-3.5 w-3.5" />
                Reject
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── AI MATCHING SECTION ──────────────────────────────────────────────────────
function AIMatchingSection() {
  const [activeFilter, setActiveFilter] = useState<string>("all");

  const filterOptions = [
    { key: "all", label: "All", count: AI_MATCHES.length },
    { key: "approved", label: "Approved", count: AI_MATCHES.filter(m => m.status === "approved").length },
    { key: "exception", label: "Exceptions", count: AI_MATCHES.filter(m => m.status === "exception").length },
    { key: "pending", label: "Pending", count: AI_MATCHES.filter(m => m.status === "pending").length },
  ];

  const filtered = activeFilter === "all" ? AI_MATCHES : AI_MATCHES.filter(m => m.status === activeFilter);
  const exceptionCount = AI_MATCHES.filter(m => m.status === "exception").length;

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 tracking-tight">AI Matching Quality Console</h1>
        <p className="text-sm text-gray-500 mt-0.5">Review and correct AI supplier matching results. Resolve exceptions to maintain sourcing quality.</p>
      </div>

      <div className="flex items-center gap-2 flex-wrap">
        {filterOptions.map(f => (
          <button
            key={f.key}
            onClick={() => setActiveFilter(f.key)}
            className={cn(
              "px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors",
              activeFilter === f.key ? "bg-gray-900 text-white" : "bg-white border border-gray-200 text-gray-600 hover:bg-gray-50"
            )}
          >
            {f.label} <span className={cn("ml-1", activeFilter === f.key ? "text-white/70" : "text-gray-400")}>{f.count}</span>
          </button>
        ))}
        {exceptionCount > 0 && (
          <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-red-100 text-red-700 text-xs font-semibold border border-red-200 animate-pulse">
            <AlertTriangle className="h-3.5 w-3.5" />
            {exceptionCount} Matching Exceptions
          </span>
        )}
      </div>

      <div className="space-y-4">
        {filtered.map(m => (
          <div key={m.id} className={cn(
            "bg-white border rounded-xl shadow-sm overflow-hidden",
            m.status === "exception" ? "border-red-200" : "border-gray-100"
          )}>
            {/* Header */}
            <div className="px-6 py-4 border-b border-gray-100 flex items-start justify-between gap-4">
              <div className="flex-1">
                <div className="flex items-center gap-3 flex-wrap">
                  <h3 className="font-bold text-gray-900 text-sm">{m.project}</h3>
                  <AIStatusBadge status={m.status} />
                </div>
                <div className="flex items-center gap-3 mt-1.5 flex-wrap">
                  <span className="text-xs text-gray-500">{m.buyer}</span>
                  <span className="text-[11px] bg-indigo-50 text-indigo-700 px-2 py-0.5 rounded font-medium">{m.detectedCategory}</span>
                  <ConfidenceBadge score={m.confidence} />
                </div>
              </div>
              {m.status === "exception" && (
                <button className="px-3 py-2 text-xs font-semibold bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors whitespace-nowrap flex items-center gap-1.5 flex-shrink-0">
                  <Zap className="h-3.5 w-3.5" />
                  Resolve Exception
                </button>
              )}
            </div>

            {/* Exception alert */}
            {m.exception && (
              <div className="px-6 py-3 bg-red-50 border-b border-red-100 flex items-start gap-2">
                <AlertTriangle className="h-4 w-4 text-red-500 flex-shrink-0 mt-0.5" />
                <p className="text-xs text-red-700 leading-relaxed">{m.exception}</p>
              </div>
            )}

            {/* Suggested Suppliers */}
            {m.suggestedSuppliers.length > 0 && (
              <div className="px-6 py-4 border-b border-gray-100">
                <p className="text-[11px] font-semibold uppercase tracking-wide text-gray-400 mb-3">Suggested Suppliers</p>
                <div className="space-y-2">
                  {m.suggestedSuppliers.map(s => (
                    <div key={s.name} className="flex items-center gap-4">
                      <div className="w-36 flex-shrink-0">
                        <p className="text-xs font-semibold text-gray-900">{s.name}</p>
                      </div>
                      <div className="flex items-center gap-2 flex-shrink-0">
                        <div className="w-20 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                          <div
                            className={cn("h-full rounded-full",
                              s.score >= 80 ? "bg-emerald-500" : s.score >= 60 ? "bg-amber-500" : "bg-red-500"
                            )}
                            style={{ width: `${s.score}%` }}
                          />
                        </div>
                        <span className="text-xs font-bold text-gray-700">{s.score}</span>
                      </div>
                      <p className="text-xs text-gray-500 flex-1">{s.reason}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Actions */}
            <div className="px-6 py-3 bg-gray-50 flex items-center gap-2 flex-wrap">
              {(m.status === "pending" || m.status === "approved") && (
                <button className="px-3 py-1.5 text-xs font-semibold bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors flex items-center gap-1.5">
                  <Check className="h-3.5 w-3.5" />
                  Approve Matches
                </button>
              )}
              <button className="px-3 py-1.5 text-xs font-semibold border border-gray-200 text-gray-700 rounded-lg hover:bg-gray-100 transition-colors flex items-center gap-1.5">
                <Plus className="h-3.5 w-3.5" />
                Add Supplier
              </button>
              <button className="px-3 py-1.5 text-xs font-semibold border border-gray-200 text-gray-700 rounded-lg hover:bg-gray-100 transition-colors flex items-center gap-1.5">
                <RefreshCw className="h-3.5 w-3.5" />
                Re-run Matching
              </button>
              <button className="px-3 py-1.5 text-xs font-semibold text-gray-500 hover:bg-gray-100 rounded-lg transition-colors flex items-center gap-1.5">
                <Flag className="h-3.5 w-3.5" />
                Flag Issue
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── ACTIVITY LOG SECTION ─────────────────────────────────────────────────────
function ActivityLogSection() {
  const [activeFilter, setActiveFilter] = useState<string>("all");

  type EntityType = ActivityEvent["entity"];
  const filterOptions: { key: string; label: string }[] = [
    { key: "all", label: "All" },
    { key: "project", label: "Projects" },
    { key: "supplier", label: "Suppliers" },
    { key: "buyer", label: "Buyers" },
    { key: "rfq", label: "RFQs" },
    { key: "quote", label: "Quotes" },
    { key: "verification", label: "Verification" },
    { key: "ai", label: "AI" },
  ];

  const filtered = activeFilter === "all"
    ? ACTIVITY_LOG
    : ACTIVITY_LOG.filter(e => e.entity === (activeFilter as EntityType));

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Platform Activity Log</h1>
        <p className="text-sm text-gray-500 mt-0.5">Real-time activity across all platform entities.</p>
      </div>

      <div className="flex items-center gap-1 flex-wrap">
        {filterOptions.map(f => (
          <button
            key={f.key}
            onClick={() => setActiveFilter(f.key)}
            className={cn(
              "px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors",
              activeFilter === f.key ? "bg-gray-900 text-white" : "bg-white border border-gray-200 text-gray-600 hover:bg-gray-50"
            )}
          >
            {f.label}
          </button>
        ))}
      </div>

      <div className="bg-white border border-gray-100 rounded-xl shadow-sm overflow-hidden">
        <div className="px-6 py-4 space-y-0 divide-y divide-gray-50">
          {filtered.map((ev, idx) => (
            <div key={ev.id} className="flex items-start gap-4 py-4 relative">
              {idx < filtered.length - 1 && (
                <div className="absolute left-[11px] top-8 bottom-0 w-px bg-gray-100" />
              )}
              <div className={cn("h-5 w-5 rounded-full flex-shrink-0 mt-0.5 flex items-center justify-center", ev.color)}>
                <div className="h-2 w-2 rounded-full bg-white" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <ActivityTypeBadge type={ev.type} color={ev.color} />
                  <span className="text-sm font-semibold text-gray-900">{ev.title}</span>
                </div>
                <p className="text-xs text-gray-500 mt-0.5">{ev.desc}</p>
              </div>
              <span className="text-xs text-gray-400 whitespace-nowrap flex-shrink-0">{ev.time}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ─── SETTINGS SECTION ─────────────────────────────────────────────────────────
function SettingsSection() {
  const categories = ["Custom Manufacturing", "Sheet Metal Fabrication", "PCB & Electronics Assembly", "Industrial Packaging", "MRO & Supplies"];
  const operators = [
    { name: "Sarah K.", role: "Senior Operator", activeTasks: 3, lastLogin: "2 hours ago" },
    { name: "James R.", role: "Operator", activeTasks: 2, lastLogin: "5 hours ago" },
  ];

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Platform Settings</h1>
        <p className="text-sm text-gray-500 mt-0.5">Configure Makiba platform governance and operational controls.</p>
      </div>

      <div className="grid grid-cols-2 gap-4">
        {/* Category Management */}
        <div className="bg-white border border-gray-100 rounded-xl shadow-sm overflow-hidden">
          <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
            <h2 className="font-semibold text-gray-900 text-sm flex items-center gap-2">
              <Tag className="h-4 w-4 text-gray-500" />
              Category Management
            </h2>
            <button className="text-xs text-blue-600 hover:text-blue-800 font-semibold">Edit</button>
          </div>
          <div className="px-5 py-4">
            <div className="flex flex-wrap gap-2 mb-4">
              {categories.map(c => (
                <span key={c} className="text-xs bg-blue-50 text-blue-700 px-2.5 py-1 rounded-lg font-medium border border-blue-100">{c}</span>
              ))}
            </div>
            <button className="flex items-center gap-1.5 text-xs text-gray-500 hover:text-gray-700 font-semibold border border-dashed border-gray-300 px-3 py-1.5 rounded-lg hover:border-gray-400 transition-colors">
              <Plus className="h-3.5 w-3.5" />
              Add Category
            </button>
          </div>
        </div>

        {/* Verification Workflow */}
        <div className="bg-white border border-gray-100 rounded-xl shadow-sm overflow-hidden">
          <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
            <h2 className="font-semibold text-gray-900 text-sm flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-gray-500" />
              Verification Workflow
            </h2>
            <button className="text-xs text-blue-600 hover:text-blue-800 font-semibold">Edit</button>
          </div>
          <div className="px-5 py-4 space-y-3">
            {[
              { label: "Min Profile Completion", value: "70%" },
              { label: "Required Documents", value: "ISO 9001, Contact Info, Capabilities List" },
              { label: "Auto-approval", value: "Disabled" },
              { label: "Review SLA", value: "5 business days" },
            ].map(item => (
              <div key={item.label} className="flex items-start justify-between gap-4">
                <span className="text-xs text-gray-500 font-medium">{item.label}</span>
                <span className="text-xs text-gray-900 font-semibold text-right">{item.value}</span>
              </div>
            ))}
          </div>
        </div>

        {/* AI Matching Thresholds */}
        <div className="bg-white border border-gray-100 rounded-xl shadow-sm overflow-hidden">
          <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
            <h2 className="font-semibold text-gray-900 text-sm flex items-center gap-2">
              <Brain className="h-4 w-4 text-gray-500" />
              AI Matching Thresholds
            </h2>
            <button className="text-xs text-blue-600 hover:text-blue-800 font-semibold">Edit</button>
          </div>
          <div className="px-5 py-4 space-y-3">
            {[
              { label: "Minimum Confidence Score", value: "60%" },
              { label: "Max Suppliers per Match", value: "6" },
              { label: "Exception Alert Threshold", value: "<65%" },
              { label: "Category Routing Accuracy Target", value: "90%" },
            ].map(item => (
              <div key={item.label} className="flex items-start justify-between gap-4">
                <span className="text-xs text-gray-500 font-medium">{item.label}</span>
                <span className="text-xs text-gray-900 font-semibold text-right">{item.value}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Operator Roles */}
        <div className="bg-white border border-gray-100 rounded-xl shadow-sm overflow-hidden">
          <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
            <h2 className="font-semibold text-gray-900 text-sm flex items-center gap-2">
              <Users className="h-4 w-4 text-gray-500" />
              Operator Roles
            </h2>
            <button className="text-xs text-blue-600 hover:text-blue-800 font-semibold">Edit</button>
          </div>
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100 bg-gray-50">
                {["Name", "Role", "Active Tasks", "Last Login"].map(col => (
                  <th key={col} className="px-4 py-2.5 text-left text-[11px] font-semibold text-gray-500 uppercase tracking-wide">{col}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {operators.map(op => (
                <tr key={op.name}>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <div className="h-6 w-6 rounded-full bg-gray-700 text-white text-[10px] font-bold flex items-center justify-center">
                        {op.name[0]}
                      </div>
                      <span className="text-xs font-semibold text-gray-900">{op.name}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-xs text-gray-600">{op.role}</td>
                  <td className="px-4 py-3 text-xs font-semibold text-gray-700 text-center">{op.activeTasks}</td>
                  <td className="px-4 py-3 text-xs text-gray-400">{op.lastLogin}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

// ─── PLACEHOLDER SECTIONS ─────────────────────────────────────────────────────
function PlaceholderSection({ title, icon: Icon }: { title: string; icon: React.ComponentType<{ className?: string }> }) {
  return (
    <div className="flex flex-col items-center justify-center py-24 text-center">
      <div className="p-4 rounded-2xl bg-gray-100 mb-4">
        <Icon className="h-8 w-8 text-gray-400" />
      </div>
      <h2 className="text-lg font-semibold text-gray-700">{title}</h2>
      <p className="text-sm text-gray-400 mt-1">This section is under construction.</p>
    </div>
  );
}

// ─── MAIN PAGE ────────────────────────────────────────────────────────────────
export default function AdminConsole() {
  const [activeSection, setActiveSection] = useState<NavSection>("overview");
  const [detailDrawerItem, setDetailDrawerItem] = useState<AdminProject | null>(null);

  type NavItem = {
    key: NavSection;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    badge?: number;
    badgeColor?: string;
    pulse?: boolean;
  };

  const navItems: NavItem[] = [
    { key: "overview", label: "Overview", icon: LayoutDashboard },
    { key: "projects", label: "Projects", icon: FolderOpen, badge: 7 },
    { key: "suppliers", label: "Suppliers", icon: Users, badge: 8 },
    { key: "buyers", label: "Buyers", icon: ShoppingCart, badge: 5 },
    { key: "rfqs", label: "RFQs", icon: FileText, badge: 18 },
    { key: "quotes", label: "Quotes", icon: DollarSign, badge: 47 },
    { key: "verification", label: "Verification", icon: ShieldCheck, badge: 4, badgeColor: "bg-amber-400", pulse: true },
    { key: "ai_matching", label: "AI Matching", icon: Brain, badge: 3, badgeColor: "bg-red-500", pulse: false },
    { key: "messages", label: "Messages", icon: MessageSquare },
    { key: "activity", label: "Activity Log", icon: Activity },
  ];

  const renderSection = () => {
    switch (activeSection) {
      case "overview":
        return <OverviewSection onOpenDrawer={(p) => setDetailDrawerItem(p)} />;
      case "projects":
        return <ProjectsSection onOpenDrawer={(p) => setDetailDrawerItem(p)} />;
      case "suppliers":
        return <SuppliersSection />;
      case "buyers":
        return <BuyersSection />;
      case "verification":
        return <VerificationSection />;
      case "ai_matching":
        return <AIMatchingSection />;
      case "activity":
        return <ActivityLogSection />;
      case "settings":
        return <SettingsSection />;
      case "rfqs":
        return <PlaceholderSection title="RFQs" icon={FileText} />;
      case "quotes":
        return <PlaceholderSection title="Quotes" icon={DollarSign} />;
      case "messages":
        return <PlaceholderSection title="Messages" icon={MessageSquare} />;
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-[#F4F5F7]">
      <div className="flex">
        {/* Dark Sidebar */}
        <div
          className="w-[220px] flex-shrink-0 sticky top-0 h-screen overflow-y-auto flex flex-col"
          style={{ backgroundColor: "#1A1F24" }}
        >
          {/* Logo / Title */}
          <div className="px-4 py-5 border-b border-white/10">
            <div className="flex items-center gap-2.5 mb-1">
              <div className="h-7 w-7 rounded-lg bg-blue-600 flex items-center justify-center flex-shrink-0">
                <Layers className="h-4 w-4 text-white" />
              </div>
              <span className="font-bold text-white text-sm tracking-tight">Admin Console</span>
            </div>
            <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold bg-amber-400/20 text-amber-300 uppercase tracking-wider mt-1">
              Internal
            </span>
          </div>

          {/* Navigation */}
          <nav className="flex-1 px-3 py-3 space-y-0.5">
            {navItems.map(item => {
              const isActive = activeSection === item.key;
              return (
                <button
                  key={item.key}
                  onClick={() => setActiveSection(item.key)}
                  className={cn(
                    "w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm transition-all duration-150",
                    isActive
                      ? "bg-white/8 text-white border-l-2 border-blue-500 pl-[10px]"
                      : "text-white/50 hover:text-white/80 hover:bg-white/5"
                  )}
                  style={isActive ? {} : {}}
                >
                  <div className="flex items-center gap-2.5">
                    <item.icon className={cn("h-4 w-4 flex-shrink-0", isActive ? "text-white" : "")} />
                    <span className={cn("font-medium text-[13px]", isActive ? "text-white" : "")}>{item.label}</span>
                  </div>
                  {item.badge !== undefined && (
                    <span className={cn(
                      "text-[10px] font-bold px-1.5 py-0.5 rounded-full min-w-[18px] text-center",
                      item.badgeColor ? `${item.badgeColor} text-white` : "bg-white/15 text-white/70",
                      item.pulse && "animate-pulse"
                    )}>
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Divider + Settings */}
          <div className="px-3 pb-2 border-t border-white/10 pt-3">
            <button
              onClick={() => setActiveSection("settings")}
              className={cn(
                "w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm transition-all duration-150",
                activeSection === "settings"
                  ? "bg-white/8 text-white border-l-2 border-blue-500 pl-[10px]"
                  : "text-white/50 hover:text-white/80 hover:bg-white/5"
              )}
            >
              <Settings className="h-4 w-4 flex-shrink-0" />
              <span className="font-medium text-[13px]">Settings</span>
            </button>
          </div>

          {/* Back to Site */}
          <div className="px-4 pb-5">
            <Link
              to="/"
              className="flex items-center gap-1.5 text-[11px] text-white/40 hover:text-white/60 transition-colors"
            >
              <ChevronRight className="h-3 w-3 rotate-180" />
              Back to Site
            </Link>
          </div>
        </div>

        {/* Main Content */}
        <div className="flex-1 overflow-y-auto min-h-screen">
          <div className="max-w-[1200px] mx-auto px-8 py-8">
            {renderSection()}
          </div>
        </div>
      </div>

      {/* Detail Drawer */}
      {detailDrawerItem !== null && (
        <ProjectDetailDrawer
          project={detailDrawerItem}
          onClose={() => setDetailDrawerItem(null)}
        />
      )}
    </div>
  );
}
