import { useState } from "react";
import { Link } from "react-router-dom";
import { Layout } from "@/components/layout/Layout";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  Inbox,
  Send,
  DollarSign,
  Star,
  Clock,
  Users,
  Package,
  MessageSquare,
  Sparkles,
  FileText,
  Activity,
  Shield,
  ShieldCheck,
  MapPin,
  CheckCircle2,
  AlertCircle,
  Zap,
  Brain,
  TrendingUp,
  Plus,
  Eye,
  Upload,
  X,
  Check,
  BarChart3,
  Settings,
  Edit3,
  ChevronRight,
  ChevronDown,
  Briefcase,
  Building2,
  Globe,
  Phone,
  Mail,
  Tag,
  Award,
  Gauge,
  Calendar,
  RefreshCw,
  ArrowUpRight,
  Layers,
  Archive,
} from "lucide-react";

// ─── Mock Data ────────────────────────────────────────────────────────────────

const SUPPLIER = {
  name: "Apex CNC Technologies",
  location: "Cleveland, OH",
  tagline: "Precision CNC machining for aerospace, defense, and industrial applications.",
  website: "apexcnc.com",
  contact: "James Mitchell",
  email: "james@apexcnc.com",
  phone: "(216) 555-0142",
  memberSince: "January 2024",
  verificationStatus: "verified" as const,
  profileCompletion: 92,
};

const METRICS = {
  openRFQs: 4,
  quotesSubmitted: 11,
  pendingBuyerResponses: 3,
  activeOpportunities: 6,
  responseRate: 91,
  acceptedQuotes: 7,
  buyerSaves: 23,
  buyerShortlists: 8,
  avgLeadTime: "11 days",
};

type RFQStatus = "new" | "viewed" | "in_review" | "quote_drafted" | "quote_submitted" | "closed";
type OpportunityLabel = "High Match" | "Urgent" | "Large Volume" | "New Opportunity" | "Preferred Fit" | "Repeat Buyer";

interface SupplierRFQ {
  id: string;
  title: string;
  buyer: string;
  category: string;
  material: string;
  quantity: string;
  leadTime: string;
  dueDate: string;
  status: RFQStatus;
  receivedAt: string;
  labels: OpportunityLabel[];
  matchScore: number;
}

const RFQS: SupplierRFQ[] = [
  { id: "RFQ-2024-001", title: "CNC Aluminum Housing – 500 pcs", buyer: "Meridian Industrial Corp.", category: "Custom Manufacturing", material: "6061-T6 Aluminum", quantity: "500 units", leadTime: "2 weeks", dueDate: "Mar 18, 2026", status: "viewed", receivedAt: "2 hours ago", labels: ["High Match", "Urgent"], matchScore: 94 },
  { id: "RFQ-2024-007", title: "Titanium Aerospace Brackets – 200 pcs", buyer: "Atlas Aerospace Systems", category: "Aerospace CNC", material: "Ti-6Al-4V Titanium", quantity: "200 units", leadTime: "4 weeks", dueDate: "Mar 25, 2026", status: "new", receivedAt: "5 hours ago", labels: ["High Match", "Large Volume"], matchScore: 91 },
  { id: "RFQ-2024-012", title: "Stainless Steel Valve Bodies – 1,000 pcs", buyer: "Pacific Flow Controls", category: "CNC Turning", material: "316L Stainless Steel", quantity: "1,000 units", leadTime: "3 weeks", dueDate: "Mar 22, 2026", status: "quote_drafted", receivedAt: "1 day ago", labels: ["Preferred Fit"], matchScore: 88 },
  { id: "RFQ-2024-015", title: "Precision Shafts – 2,500 pcs", buyer: "Centennial Motion Systems", category: "CNC Turning", material: "4140 Steel", quantity: "2,500 units", leadTime: "2 weeks", dueDate: "Mar 20, 2026", status: "quote_submitted", receivedAt: "3 days ago", labels: ["Repeat Buyer", "Large Volume"], matchScore: 85 },
  { id: "RFQ-2024-018", title: "Medical Implant Components – 50 pcs", buyer: "BioForm Medical Devices", category: "Swiss CNC / Medical", material: "PEEK / 316L SS", quantity: "50 units", leadTime: "6 weeks", dueDate: "Apr 5, 2026", status: "in_review", receivedAt: "4 days ago", labels: ["New Opportunity"], matchScore: 79 },
];

interface SupplierQuote {
  id: string;
  rfqTitle: string;
  buyer: string;
  price: string;
  leadTime: string;
  status: "draft" | "submitted" | "viewed" | "revision_requested" | "accepted" | "rejected";
  submittedAt: string;
  updatedAt: string;
}

const QUOTES: SupplierQuote[] = [
  { id: "Q-001", rfqTitle: "Precision Shafts – 2,500 pcs", buyer: "Centennial Motion Systems", price: "$4.20/pc", leadTime: "14 days", status: "viewed", submittedAt: "3 days ago", updatedAt: "2 days ago" },
  { id: "Q-002", rfqTitle: "Aluminum Enclosures – 800 pcs", buyer: "NorthTech Electronics", price: "$12.50/pc", leadTime: "12 days", status: "accepted", submittedAt: "1 week ago", updatedAt: "5 days ago" },
  { id: "Q-003", rfqTitle: "Stainless Valve Bodies – 1,000 pcs", buyer: "Pacific Flow Controls", price: "Draft", leadTime: "—", status: "draft", submittedAt: "—", updatedAt: "1 day ago" },
  { id: "Q-004", rfqTitle: "5-Axis Aerospace Parts – 50 pcs", buyer: "Atlas Defense Systems", price: "$145/pc", leadTime: "21 days", status: "revision_requested", submittedAt: "5 days ago", updatedAt: "2 days ago" },
  { id: "Q-005", rfqTitle: "Medical Housing Components", buyer: "MedStar Devices", price: "$38/pc", leadTime: "18 days", status: "rejected", submittedAt: "2 weeks ago", updatedAt: "1 week ago" },
];

const MESSAGES = [
  { id: 1, from: "Meridian Industrial Corp.", re: "RFQ-2024-001", text: "Can you confirm tolerance capabilities for the internal bore?", time: "2 hours ago", unread: true },
  { id: 2, from: "Centennial Motion Systems", re: "Q-001", text: "Quote received. We'll review by end of week.", time: "1 day ago", unread: false },
  { id: 3, from: "Pacific Flow Controls", re: "RFQ-2024-012", text: "Additional drawing attached. Please review before quoting.", time: "2 days ago", unread: false },
  { id: 4, from: "Atlas Aerospace Systems", re: "Q-004", text: "Please revise lead time — we need delivery by April 10.", time: "2 days ago", unread: false },
];

const ACTIVITY = [
  { id: 1, color: "bg-blue-400", title: "New RFQ received", desc: "Titanium Aerospace Brackets — Atlas Aerospace Systems", time: "5 hours ago" },
  { id: 2, color: "bg-indigo-400", title: "RFQ-2024-001 viewed", desc: "CNC Aluminum Housing reviewed", time: "2 hours ago" },
  { id: 3, color: "bg-amber-400", title: "Quote drafted", desc: "Stainless Valve Bodies for Pacific Flow Controls", time: "1 day ago" },
  { id: 4, color: "bg-emerald-400", title: "Quote Q-002 accepted", desc: "Buyer accepted quote — Aluminum Enclosures, 800 pcs", time: "5 days ago" },
  { id: 5, color: "bg-violet-400", title: "Shortlisted by buyer", desc: "Added to shortlist for CNC housing project", time: "6 days ago" },
  { id: 6, color: "bg-blue-400", title: "Profile updated", desc: "Added 5-axis CNC capability listing", time: "1 week ago" },
  { id: 7, color: "bg-emerald-400", title: "Availability updated", desc: "Status set to Available Now", time: "1 week ago" },
];

// ─── Status Config ────────────────────────────────────────────────────────────

const RFQ_STATUS_CONFIG: Record<RFQStatus, { label: string; bg: string; text: string; border: string }> = {
  new: { label: "New", bg: "bg-blue-50", text: "text-blue-700", border: "border-blue-200" },
  viewed: { label: "Viewed", bg: "bg-indigo-50", text: "text-indigo-700", border: "border-indigo-200" },
  in_review: { label: "In Review", bg: "bg-amber-50", text: "text-amber-700", border: "border-amber-200" },
  quote_drafted: { label: "Quote Drafted", bg: "bg-violet-50", text: "text-violet-700", border: "border-violet-200" },
  quote_submitted: { label: "Quote Submitted", bg: "bg-emerald-50", text: "text-emerald-700", border: "border-emerald-200" },
  closed: { label: "Closed", bg: "bg-gray-50", text: "text-gray-600", border: "border-gray-200" },
};

const QUOTE_STATUS_CONFIG: Record<SupplierQuote["status"], { label: string; bg: string; text: string; border: string }> = {
  draft: { label: "Draft", bg: "bg-gray-50", text: "text-gray-600", border: "border-gray-200" },
  submitted: { label: "Submitted", bg: "bg-blue-50", text: "text-blue-700", border: "border-blue-200" },
  viewed: { label: "Viewed by Buyer", bg: "bg-indigo-50", text: "text-indigo-700", border: "border-indigo-200" },
  revision_requested: { label: "Revision Requested", bg: "bg-amber-50", text: "text-amber-700", border: "border-amber-200" },
  accepted: { label: "Accepted", bg: "bg-emerald-50", text: "text-emerald-700", border: "border-emerald-200" },
  rejected: { label: "Rejected", bg: "bg-red-50", text: "text-red-700", border: "border-red-200" },
};

const LABEL_CONFIG: Record<OpportunityLabel, { bg: string; text: string; border: string }> = {
  "High Match": { bg: "bg-emerald-50", text: "text-emerald-700", border: "border-emerald-200" },
  "Urgent": { bg: "bg-red-50", text: "text-red-700", border: "border-red-200" },
  "Large Volume": { bg: "bg-blue-50", text: "text-blue-700", border: "border-blue-200" },
  "New Opportunity": { bg: "bg-amber-50", text: "text-amber-700", border: "border-amber-200" },
  "Preferred Fit": { bg: "bg-violet-50", text: "text-violet-700", border: "border-violet-200" },
  "Repeat Buyer": { bg: "bg-teal-50", text: "text-teal-700", border: "border-teal-200" },
};

// ─── Micro-components ─────────────────────────────────────────────────────────

function RFQStatusBadge({ status }: { status: RFQStatus }) {
  const c = RFQ_STATUS_CONFIG[status];
  return (
    <span className={cn("inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border", c.bg, c.text, c.border)}>
      {c.label}
    </span>
  );
}

function QuoteStatusBadge({ status }: { status: SupplierQuote["status"] }) {
  const c = QUOTE_STATUS_CONFIG[status];
  return (
    <span className={cn("inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium border", c.bg, c.text, c.border)}>
      {status === "revision_requested" ? <AlertCircle className="h-3 w-3" /> : null}
      {c.label}
    </span>
  );
}

function LabelChip({ label }: { label: OpportunityLabel }) {
  const c = LABEL_CONFIG[label];
  return (
    <span className={cn("inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold border", c.bg, c.text, c.border)}>
      {label}
    </span>
  );
}

function MatchScoreBadge({ score }: { score: number }) {
  const colorClass =
    score >= 90
      ? "bg-emerald-50 text-emerald-700 border-emerald-200"
      : score >= 80
      ? "bg-blue-50 text-blue-700 border-blue-200"
      : "bg-amber-50 text-amber-700 border-amber-200";
  return (
    <span className={cn("inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold border", colorClass)}>
      <Gauge className="h-3 w-3" />
      {score}% Match
    </span>
  );
}

// ─── Tab: RFQ Inbox ───────────────────────────────────────────────────────────

type RFQFilter = "all" | "new" | "in_review" | "quote_submitted";

interface RFQInboxTabProps {
  onViewRFQ: (id: string) => void;
}

function RFQInboxTab({ onViewRFQ }: RFQInboxTabProps) {
  const [filter, setFilter] = useState<RFQFilter>("all");

  const filterConfig: { id: RFQFilter; label: string; count: number }[] = [
    { id: "all", label: "All", count: RFQS.length },
    { id: "new", label: "New", count: RFQS.filter((r) => r.status === "new").length },
    { id: "in_review", label: "In Review", count: RFQS.filter((r) => r.status === "in_review" || r.status === "viewed" || r.status === "quote_drafted").length },
    { id: "quote_submitted", label: "Quote Submitted", count: RFQS.filter((r) => r.status === "quote_submitted").length },
  ];

  const filtered =
    filter === "all"
      ? RFQS
      : filter === "new"
      ? RFQS.filter((r) => r.status === "new")
      : filter === "in_review"
      ? RFQS.filter((r) => r.status === "in_review" || r.status === "viewed" || r.status === "quote_drafted")
      : RFQS.filter((r) => r.status === "quote_submitted");

  const isDueSoon = (dateStr: string) => {
    const months: Record<string, number> = { Jan: 0, Feb: 1, Mar: 2, Apr: 3, May: 4, Jun: 5, Jul: 6, Aug: 7, Sep: 8, Oct: 9, Nov: 10, Dec: 11 };
    const parts = dateStr.replace(",", "").split(" ");
    if (parts.length < 3) return false;
    const month = months[parts[0]];
    const day = parseInt(parts[1], 10);
    const year = parseInt(parts[2], 10);
    if (isNaN(month) || isNaN(day) || isNaN(year)) return false;
    const due = new Date(year, month, day);
    const now = new Date(2026, 2, 14);
    const diff = (due.getTime() - now.getTime()) / (1000 * 60 * 60 * 24);
    return diff >= 0 && diff <= 5;
  };

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-xl font-bold text-graphite tracking-tight">RFQ Inbox</h2>
        <p className="text-sm text-steel mt-0.5">Sourcing requests matched to your capabilities</p>
      </div>

      {/* Filter chips */}
      <div className="flex gap-2 flex-wrap">
        {filterConfig.map((f) => (
          <button
            key={f.id}
            onClick={() => setFilter(f.id)}
            className={cn(
              "inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-all border",
              filter === f.id
                ? "bg-primary text-white border-primary"
                : "bg-white text-steel border-border hover:border-primary/30 hover:text-graphite"
            )}
          >
            {f.label}
            <span
              className={cn(
                "text-[10px] px-1.5 py-0.5 rounded-full font-semibold",
                filter === f.id ? "bg-white/20 text-white" : "bg-secondary text-steel"
              )}
            >
              {f.count}
            </span>
            {f.id === "new" && f.count > 0 && filter !== "new" ? (
              <span className="w-1.5 h-1.5 rounded-full bg-blue-500 flex-shrink-0" />
            ) : null}
          </button>
        ))}
      </div>

      {/* RFQ Cards */}
      <div className="space-y-3">
        {filtered.map((rfq) => (
          <div
            key={rfq.id}
            className={cn(
              "bg-white border rounded-xl p-5 hover:shadow-md transition-all",
              rfq.status === "new" ? "border-blue-200 ring-1 ring-blue-100" : "border-border"
            )}
          >
            {/* Top row */}
            <div className="flex items-center gap-2 flex-wrap mb-2">
              <span className="text-xs font-mono text-steel/60">{rfq.id}</span>
              <span className="text-[10px] text-steel/40">·</span>
              <span className="text-xs text-steel/60 flex items-center gap-1">
                <Clock className="h-3 w-3" />
                {rfq.receivedAt}
              </span>
              <div className="flex gap-1.5 flex-wrap ml-auto">
                {rfq.labels.map((label) => (
                  <LabelChip key={label} label={label} />
                ))}
              </div>
            </div>

            {/* Title + match score */}
            <div className="flex items-start justify-between gap-3 mb-3">
              <h3 className="text-base font-bold text-graphite leading-tight">{rfq.title}</h3>
              <MatchScoreBadge score={rfq.matchScore} />
            </div>

            {/* Details grid */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-3">
              <div className="flex items-center gap-2 text-xs text-steel">
                <Tag className="h-3.5 w-3.5 text-steel/50 flex-shrink-0" />
                <div>
                  <p className="text-[10px] text-steel/50 uppercase tracking-wider font-medium">Category</p>
                  <p className="text-graphite font-medium">{rfq.category}</p>
                </div>
              </div>
              <div className="flex items-center gap-2 text-xs text-steel">
                <Layers className="h-3.5 w-3.5 text-steel/50 flex-shrink-0" />
                <div>
                  <p className="text-[10px] text-steel/50 uppercase tracking-wider font-medium">Material</p>
                  <p className="text-graphite font-medium">{rfq.material}</p>
                </div>
              </div>
              <div className="flex items-center gap-2 text-xs text-steel">
                <Package className="h-3.5 w-3.5 text-steel/50 flex-shrink-0" />
                <div>
                  <p className="text-[10px] text-steel/50 uppercase tracking-wider font-medium">Quantity</p>
                  <p className="text-graphite font-medium">{rfq.quantity}</p>
                </div>
              </div>
              <div className="flex items-center gap-2 text-xs text-steel">
                <Clock className="h-3.5 w-3.5 text-steel/50 flex-shrink-0" />
                <div>
                  <p className="text-[10px] text-steel/50 uppercase tracking-wider font-medium">Lead Time</p>
                  <p className="text-graphite font-medium">{rfq.leadTime}</p>
                </div>
              </div>
            </div>

            {/* Due date + status */}
            <div className="flex items-center justify-between flex-wrap gap-2 mb-4">
              <div
                className={cn(
                  "flex items-center gap-1.5 text-xs font-medium",
                  isDueSoon(rfq.dueDate) ? "text-red-600" : "text-steel"
                )}
              >
                <Calendar className={cn("h-3.5 w-3.5", isDueSoon(rfq.dueDate) ? "text-red-500" : "text-steel/50")} />
                Response due: {rfq.dueDate}
                {isDueSoon(rfq.dueDate) ? (
                  <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full bg-red-50 text-red-600 text-[10px] font-semibold border border-red-200">
                    <Zap className="h-2.5 w-2.5" />
                    Due soon
                  </span>
                ) : null}
              </div>
              <RFQStatusBadge status={rfq.status} />
            </div>

            {/* Actions */}
            <div className="flex items-center gap-2 flex-wrap pt-3 border-t border-border">
              <Button
                size="sm"
                className="h-8 text-xs"
                onClick={() => onViewRFQ(rfq.id)}
              >
                <Eye className="h-3.5 w-3.5 mr-1.5" />
                View RFQ
              </Button>
              <Button size="sm" variant="outline" className="h-8 text-xs border-border">
                <FileText className="h-3.5 w-3.5 mr-1.5" />
                Prepare Quote
              </Button>
              <Button size="sm" variant="ghost" className="h-8 text-xs text-red-500 hover:bg-red-50 hover:text-red-600">
                <X className="h-3.5 w-3.5 mr-1" />
                Decline
              </Button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── Tab: Quotes ──────────────────────────────────────────────────────────────

type QuoteFilter = "all" | SupplierQuote["status"];

function QuotesTab() {
  const [filter, setFilter] = useState<QuoteFilter>("all");

  const filterOptions: { id: QuoteFilter; label: string }[] = [
    { id: "all", label: "All" },
    { id: "draft", label: "Draft" },
    { id: "submitted", label: "Submitted" },
    { id: "revision_requested", label: "Revision Requested" },
    { id: "accepted", label: "Accepted" },
    { id: "rejected", label: "Rejected" },
  ];

  const filtered = filter === "all" ? QUOTES : QUOTES.filter((q) => q.status === filter);

  return (
    <div className="space-y-5">
      <h2 className="text-xl font-bold text-graphite tracking-tight">My Quotes</h2>

      {/* Filter chips */}
      <div className="flex gap-2 flex-wrap">
        {filterOptions.map((f) => (
          <button
            key={f.id}
            onClick={() => setFilter(f.id)}
            className={cn(
              "px-3 py-1.5 rounded-lg text-sm font-medium transition-all border",
              filter === f.id
                ? "bg-primary text-white border-primary"
                : "bg-white text-steel border-border hover:border-primary/30 hover:text-graphite"
            )}
          >
            {f.label}
          </button>
        ))}
      </div>

      {/* Desktop table */}
      <div className="hidden md:block bg-white border border-border rounded-xl overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="border-b border-border bg-secondary/30">
              {["RFQ Title", "Buyer", "Price", "Lead Time", "Status", "Submitted", "Actions"].map((h) => (
                <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-steel uppercase tracking-wider whitespace-nowrap">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.map((quote) => (
              <tr key={quote.id} className="border-b border-border last:border-0 hover:bg-secondary/20 transition-colors group">
                <td className="px-4 py-3.5">
                  <p className="text-sm font-semibold text-graphite leading-tight">{quote.rfqTitle}</p>
                  <p className="text-xs font-mono text-steel/50 mt-0.5">{quote.id}</p>
                </td>
                <td className="px-4 py-3.5 text-sm text-steel whitespace-nowrap">{quote.buyer}</td>
                <td className="px-4 py-3.5 text-sm font-semibold text-graphite whitespace-nowrap">
                  {quote.status === "draft" ? (
                    <span className="text-steel/50 italic">Draft</span>
                  ) : (
                    quote.price
                  )}
                </td>
                <td className="px-4 py-3.5 text-sm text-steel whitespace-nowrap">{quote.leadTime}</td>
                <td className="px-4 py-3.5">
                  <QuoteStatusBadge status={quote.status} />
                </td>
                <td className="px-4 py-3.5 text-xs text-steel/60 whitespace-nowrap">{quote.submittedAt}</td>
                <td className="px-4 py-3.5">
                  <div className="flex items-center gap-2">
                    {quote.status === "draft" ? (
                      <Button size="sm" className="h-7 text-xs">Complete Quote</Button>
                    ) : quote.status === "revision_requested" ? (
                      <>
                        <Button size="sm" className="h-7 text-xs bg-amber-500 hover:bg-amber-600 text-white border-0">Revise</Button>
                        <Button size="sm" variant="ghost" className="h-7 text-xs text-steel">Message</Button>
                      </>
                    ) : quote.status === "accepted" ? (
                      <Button size="sm" variant="outline" className="h-7 text-xs border-border">View</Button>
                    ) : quote.status === "rejected" ? (
                      <Button size="sm" variant="ghost" className="h-7 text-xs text-steel">View</Button>
                    ) : (
                      <>
                        <Button size="sm" variant="outline" className="h-7 text-xs border-border">View</Button>
                        <Button size="sm" variant="ghost" className="h-7 text-xs text-steel">Message</Button>
                      </>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile cards */}
      <div className="md:hidden space-y-3">
        {filtered.map((quote) => (
          <div key={quote.id} className="bg-white border border-border rounded-xl p-4">
            <div className="flex items-start justify-between gap-2 mb-2">
              <QuoteStatusBadge status={quote.status} />
              <span className="text-xs font-mono text-steel/50">{quote.id}</span>
            </div>
            <p className="text-sm font-bold text-graphite mb-0.5">{quote.rfqTitle}</p>
            <p className="text-xs text-steel mb-3">{quote.buyer}</p>
            <div className="flex items-center justify-between">
              <span className="text-base font-bold text-graphite">
                {quote.status === "draft" ? <span className="text-steel/50 italic text-sm">Draft</span> : quote.price}
              </span>
              <span className="text-xs text-steel/60">{quote.submittedAt}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── Tab: Availability ────────────────────────────────────────────────────────

type AvailabilityStatus = "available_now" | "limited" | "booked" | "custom";

function AvailabilityTab() {
  const [selectedStatus, setSelectedStatus] = useState<AvailabilityStatus>("available_now");

  const statusOptions: {
    id: AvailabilityStatus;
    label: string;
    description: string;
    icon: React.ComponentType<{ className?: string }>;
    selectedBorder: string;
    selectedBg: string;
    selectedDot: string;
  }[] = [
    { id: "available_now", label: "Available Now", description: "Accepting new orders immediately", icon: CheckCircle2, selectedBorder: "border-emerald-400", selectedBg: "bg-emerald-50", selectedDot: "bg-emerald-500" },
    { id: "limited", label: "Limited Capacity", description: "Can take select projects", icon: AlertCircle, selectedBorder: "border-amber-400", selectedBg: "bg-amber-50", selectedDot: "bg-amber-500" },
    { id: "booked", label: "Booked Out", description: "Not accepting orders", icon: X, selectedBorder: "border-red-400", selectedBg: "bg-red-50", selectedDot: "bg-red-500" },
    { id: "custom", label: "Custom Review Required", description: "Case-by-case basis", icon: Brain, selectedBorder: "border-blue-400", selectedBg: "bg-blue-50", selectedDot: "bg-blue-500" },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-graphite tracking-tight">Capacity & Availability</h2>
        <p className="text-sm text-steel mt-0.5">Update your availability to improve buyer matching and sourcing results.</p>
      </div>

      {/* Current Status Card */}
      <div className="bg-white border border-emerald-200 rounded-xl p-5 ring-1 ring-emerald-100">
        <div className="flex items-start justify-between flex-wrap gap-3">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-sm font-bold bg-emerald-100 text-emerald-700 border border-emerald-300">
                <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                Available Now
              </span>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-4">
              <div>
                <p className="text-[10px] text-steel/50 uppercase tracking-wider font-medium mb-0.5">Next Slot</p>
                <p className="text-sm font-semibold text-graphite">Immediate</p>
              </div>
              <div>
                <p className="text-[10px] text-steel/50 uppercase tracking-wider font-medium mb-0.5">Typical Lead Time</p>
                <p className="text-sm font-semibold text-graphite">10–14 days</p>
              </div>
              <div>
                <p className="text-[10px] text-steel/50 uppercase tracking-wider font-medium mb-0.5">Rush Order</p>
                <p className="text-sm font-semibold text-graphite">Available (2-wk min)</p>
              </div>
              <div>
                <p className="text-[10px] text-steel/50 uppercase tracking-wider font-medium mb-0.5">Last Updated</p>
                <p className="text-sm font-semibold text-graphite flex items-center gap-1">
                  <RefreshCw className="h-3 w-3 text-steel/50" />
                  1 week ago
                </p>
              </div>
            </div>
          </div>
          <Button size="sm" className="flex-shrink-0">
            <RefreshCw className="h-3.5 w-3.5 mr-1.5" />
            Update Status
          </Button>
        </div>
      </div>

      {/* Status selector grid */}
      <div>
        <p className="text-sm font-semibold text-graphite mb-3">Change Status</p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {statusOptions.map((opt) => {
            const Icon = opt.icon;
            const isSelected = selectedStatus === opt.id;
            return (
              <button
                key={opt.id}
                onClick={() => setSelectedStatus(opt.id)}
                className={cn(
                  "flex items-start gap-3 p-4 rounded-xl border-2 text-left transition-all hover:shadow-sm",
                  isSelected ? cn(opt.selectedBorder, opt.selectedBg) : "border-border bg-white hover:border-gray-300"
                )}
              >
                <div className="flex-shrink-0 mt-0.5">
                  {isSelected ? (
                    <div className={cn("w-4 h-4 rounded-full border-2 flex items-center justify-center", opt.selectedDot.replace("bg-", "border-"))}>
                      <div className={cn("w-2 h-2 rounded-full", opt.selectedDot)} />
                    </div>
                  ) : (
                    <div className="w-4 h-4 rounded-full border-2 border-border" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p className={cn("text-sm font-semibold", isSelected ? "text-graphite" : "text-steel")}>{opt.label}</p>
                  <p className="text-xs text-steel/70 mt-0.5">{opt.description}</p>
                </div>
                <Icon className={cn("h-4 w-4 flex-shrink-0 mt-0.5", isSelected ? "text-graphite" : "text-steel/40")} />
              </button>
            );
          })}
        </div>
      </div>

      {/* Capacity Details */}
      <div className="bg-white border border-border rounded-xl p-5">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-semibold text-graphite">Capacity Details</h3>
          <Button size="sm" variant="outline" className="h-7 text-xs border-border">
            <Edit3 className="h-3 w-3 mr-1.5" />
            Edit
          </Button>
        </div>
        <div className="space-y-4">
          {/* Capacity level */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <p className="text-xs text-steel">Current Capacity Level</p>
              <p className="text-xs font-semibold text-graphite">65%</p>
            </div>
            <div className="h-2 bg-secondary rounded-full overflow-hidden">
              <div className="h-full bg-blue-500 rounded-full transition-all" style={{ width: "65%" }} />
            </div>
          </div>

          {/* Priority categories */}
          <div>
            <p className="text-xs text-steel mb-2">Priority Categories</p>
            <div className="flex flex-wrap gap-1.5">
              {["CNC Machining", "Aerospace", "Titanium"].map((cat) => (
                <span key={cat} className="px-2.5 py-1 rounded-full text-xs font-medium bg-secondary border border-border text-graphite">
                  {cat}
                </span>
              ))}
            </div>
          </div>

          {/* Other details */}
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4 pt-2 border-t border-border">
            <div>
              <p className="text-[10px] text-steel/50 uppercase tracking-wider font-medium mb-0.5">Typical Lead Time</p>
              <p className="text-sm font-semibold text-graphite">10–14 days</p>
            </div>
            <div>
              <p className="text-[10px] text-steel/50 uppercase tracking-wider font-medium mb-0.5">Rush Capability</p>
              <p className="text-sm font-semibold text-emerald-600 flex items-center gap-1">
                <Check className="h-3.5 w-3.5" />
                Yes
              </p>
            </div>
            <div>
              <p className="text-[10px] text-steel/50 uppercase tracking-wider font-medium mb-0.5">Preferred Order Size</p>
              <p className="text-sm font-semibold text-graphite">50 – 2,000 units</p>
            </div>
          </div>
        </div>
      </div>

      {/* Impact note */}
      <div className="flex items-start gap-3 p-4 rounded-xl bg-blue-50 border border-blue-200">
        <Sparkles className="h-4 w-4 text-blue-600 flex-shrink-0 mt-0.5" />
        <p className="text-sm text-blue-700 leading-relaxed">
          Your availability status is shown to buyers in search results and AI supplier matching. Keeping it updated improves match accuracy.
        </p>
      </div>
    </div>
  );
}

// ─── Tab: Profile ─────────────────────────────────────────────────────────────

function ProfileTab() {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between flex-wrap gap-3">
        <div>
          <h2 className="text-xl font-bold text-graphite tracking-tight">Company Profile</h2>
          <p className="text-sm text-steel mt-0.5">How buyers see your company on Makiba</p>
        </div>
        <div className="flex items-center gap-2">
          <Button size="sm" variant="outline" className="h-8 text-xs border-border">
            <ArrowUpRight className="h-3.5 w-3.5 mr-1.5" />
            Preview Public Profile
          </Button>
          <Button size="sm" className="h-8 text-xs" disabled>
            Save Changes
          </Button>
        </div>
      </div>

      {/* Verification Status */}
      <div className="bg-white border border-emerald-200 rounded-xl p-5 ring-1 ring-emerald-50">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 rounded-xl bg-emerald-100 flex items-center justify-center flex-shrink-0">
            <ShieldCheck className="h-6 w-6 text-emerald-600" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <p className="text-base font-bold text-graphite">Verified Supplier</p>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-700 border border-emerald-300">
                <ShieldCheck className="h-3 w-3" />
                Verified
              </span>
            </div>
            <p className="text-sm text-steel leading-relaxed mb-3">
              Your profile has been reviewed and verified by Makiba. Verified suppliers receive priority placement in buyer search results.
            </p>
            <div className="flex flex-wrap gap-1.5">
              {["ISO 9001", "AS9100", "ITAR", "NADCAP"].map((cert) => (
                <span key={cert} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-white border border-emerald-300 text-emerald-700">
                  <Award className="h-3 w-3" />
                  {cert}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Company Info */}
      <div className="bg-white border border-border rounded-xl overflow-hidden">
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-border bg-secondary/20">
          <p className="text-sm font-semibold text-graphite">Company Information</p>
          <Button size="sm" variant="outline" className="h-7 text-xs border-border">
            <Edit3 className="h-3 w-3 mr-1.5" />
            Edit
          </Button>
        </div>
        <div className="p-5 grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <p className="text-[10px] text-steel/50 uppercase tracking-wider font-medium mb-0.5">Company Name</p>
            <p className="text-sm font-semibold text-graphite flex items-center gap-1.5">
              <Building2 className="h-3.5 w-3.5 text-steel/50" />
              {SUPPLIER.name}
            </p>
          </div>
          <div>
            <p className="text-[10px] text-steel/50 uppercase tracking-wider font-medium mb-0.5">Location</p>
            <p className="text-sm font-semibold text-graphite flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5 text-steel/50" />
              {SUPPLIER.location}
            </p>
          </div>
          <div>
            <p className="text-[10px] text-steel/50 uppercase tracking-wider font-medium mb-0.5">Website</p>
            <p className="text-sm font-semibold text-graphite flex items-center gap-1.5">
              <Globe className="h-3.5 w-3.5 text-steel/50" />
              {SUPPLIER.website}
            </p>
          </div>
          <div>
            <p className="text-[10px] text-steel/50 uppercase tracking-wider font-medium mb-0.5">Contact</p>
            <p className="text-sm font-semibold text-graphite flex items-center gap-1.5">
              <Users className="h-3.5 w-3.5 text-steel/50" />
              {SUPPLIER.contact}
            </p>
          </div>
          <div>
            <p className="text-[10px] text-steel/50 uppercase tracking-wider font-medium mb-0.5">Email</p>
            <p className="text-sm font-semibold text-graphite flex items-center gap-1.5">
              <Mail className="h-3.5 w-3.5 text-steel/50" />
              {SUPPLIER.email}
            </p>
          </div>
          <div>
            <p className="text-[10px] text-steel/50 uppercase tracking-wider font-medium mb-0.5">Phone</p>
            <p className="text-sm font-semibold text-graphite flex items-center gap-1.5">
              <Phone className="h-3.5 w-3.5 text-steel/50" />
              {SUPPLIER.phone}
            </p>
          </div>
          <div className="md:col-span-2">
            <p className="text-[10px] text-steel/50 uppercase tracking-wider font-medium mb-0.5">About</p>
            <p className="text-sm text-graphite leading-relaxed">
              Full-service precision CNC machining for aerospace, defense, medical, and industrial applications. 5-axis, Swiss CNC, and specialty alloy capabilities.
            </p>
          </div>
        </div>
      </div>

      {/* Capabilities */}
      <div className="bg-white border border-border rounded-xl overflow-hidden">
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-border bg-secondary/20">
          <p className="text-sm font-semibold text-graphite">Capabilities & Categories</p>
          <Button size="sm" variant="outline" className="h-7 text-xs border-border">
            <Edit3 className="h-3 w-3 mr-1.5" />
            Edit
          </Button>
        </div>
        <div className="p-5 space-y-4">
          <div>
            <p className="text-xs font-semibold text-steel mb-2">Categories</p>
            <div className="flex flex-wrap gap-1.5">
              {["CNC Machining", "Aerospace Parts", "Swiss CNC", "Medical Components"].map((cat) => (
                <span key={cat} className="px-2.5 py-1 rounded-full text-xs font-medium bg-primary/8 text-primary border border-primary/20">{cat}</span>
              ))}
            </div>
          </div>
          <div>
            <p className="text-xs font-semibold text-steel mb-2">Capabilities</p>
            <div className="flex flex-wrap gap-1.5">
              {["5-Axis CNC Milling", "CNC Turning", "Swiss CNC", "Titanium Machining", "Inconel Machining", "±0.0002\" Tolerances", "First Article Inspection (FAI)", "PPAP"].map((cap) => (
                <span key={cap} className="px-2.5 py-1 rounded-full text-xs font-medium bg-secondary border border-border text-graphite">{cap}</span>
              ))}
            </div>
          </div>
          <div>
            <p className="text-xs font-semibold text-steel mb-2">Materials</p>
            <div className="flex flex-wrap gap-1.5">
              {["6061 Aluminum", "7075 Aluminum", "316L SS", "Titanium Ti-6Al-4V", "Inconel 718", "PEEK"].map((mat) => (
                <span key={mat} className="px-2.5 py-1 rounded-full text-xs font-medium bg-secondary border border-border text-graphite">{mat}</span>
              ))}
            </div>
          </div>
          <div>
            <p className="text-xs font-semibold text-steel mb-2">Industries</p>
            <div className="flex flex-wrap gap-1.5">
              {["Aerospace & Defense", "Medical Devices", "Defense", "Industrial"].map((ind) => (
                <span key={ind} className="px-2.5 py-1 rounded-full text-xs font-medium bg-secondary border border-border text-graphite">{ind}</span>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Order Parameters */}
      <div className="bg-white border border-border rounded-xl overflow-hidden">
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-border bg-secondary/20">
          <p className="text-sm font-semibold text-graphite">Order Parameters</p>
          <Button size="sm" variant="outline" className="h-7 text-xs border-border">
            <Edit3 className="h-3 w-3 mr-1.5" />
            Edit
          </Button>
        </div>
        <div className="p-5 grid grid-cols-2 md:grid-cols-4 gap-4">
          <div>
            <p className="text-[10px] text-steel/50 uppercase tracking-wider font-medium mb-0.5">MOQ</p>
            <p className="text-sm font-semibold text-graphite">5 units</p>
          </div>
          <div>
            <p className="text-[10px] text-steel/50 uppercase tracking-wider font-medium mb-0.5">Max Order Size</p>
            <p className="text-sm font-semibold text-graphite">5,000 units</p>
          </div>
          <div>
            <p className="text-[10px] text-steel/50 uppercase tracking-wider font-medium mb-0.5">Typical Lead Time</p>
            <p className="text-sm font-semibold text-graphite">2–4 weeks</p>
          </div>
          <div>
            <p className="text-[10px] text-steel/50 uppercase tracking-wider font-medium mb-0.5">Rush Lead Time</p>
            <p className="text-sm font-semibold text-graphite">1 week <span className="text-steel/50 font-normal">(surcharge)</span></p>
          </div>
        </div>
      </div>

      {/* Certifications */}
      <div className="bg-white border border-border rounded-xl overflow-hidden">
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-border bg-secondary/20">
          <p className="text-sm font-semibold text-graphite">Certifications</p>
          <Button size="sm" variant="outline" className="h-7 text-xs border-border">
            <Plus className="h-3 w-3 mr-1.5" />
            Add Cert
          </Button>
        </div>
        <div className="p-5 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
          {[
            { name: "ISO 9001", detail: "Since 2019" },
            { name: "AS9100 Rev D", detail: "Since 2021" },
            { name: "ITAR Registered", detail: "Active" },
            { name: "NADCAP Accredited", detail: "Active" },
          ].map((cert) => (
            <div key={cert.name} className="flex items-start gap-3 p-3.5 rounded-xl bg-emerald-50 border border-emerald-200">
              <ShieldCheck className="h-5 w-5 text-emerald-600 flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-bold text-graphite">{cert.name}</p>
                <p className="text-xs text-emerald-600 font-medium mt-0.5">{cert.detail}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ─── Tab: Messages ────────────────────────────────────────────────────────────

function MessagesTab() {
  const [activeConvo, setActiveConvo] = useState<number>(1);
  const [replyText, setReplyText] = useState<string>("");

  const chatThread = [
    { type: "system" as const, text: "RFQ-2024-001 sent to Apex CNC Technologies" },
    { type: "buyer" as const, text: "Your capabilities match our requirements. Can you confirm tolerance capabilities for the internal bore and confirm 500-unit MOQ?" },
    { type: "system" as const, text: "You viewed RFQ-2024-001" },
    { type: "supplier_unread" as const, text: "Can you confirm tolerance capabilities for the internal bore?" },
  ];

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-bold text-graphite tracking-tight">Messages</h2>

      <div
        className="bg-white border border-border rounded-xl overflow-hidden flex flex-col md:flex-row"
        style={{ minHeight: "520px" }}
      >
        {/* Conversation list */}
        <div className="w-full md:w-[260px] border-b md:border-b-0 md:border-r border-border flex-shrink-0">
          <div className="px-4 py-3 border-b border-border bg-secondary/20">
            <p className="text-xs font-semibold text-steel uppercase tracking-wider">Conversations</p>
          </div>
          <div className="divide-y divide-border">
            {MESSAGES.map((msg) => (
              <button
                key={msg.id}
                onClick={() => setActiveConvo(msg.id)}
                className={cn(
                  "w-full flex items-start gap-3 px-4 py-3.5 text-left transition-colors hover:bg-secondary/40",
                  activeConvo === msg.id ? "bg-primary/5 border-r-2 border-r-primary" : ""
                )}
              >
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <p className={cn("text-sm truncate", msg.unread ? "font-bold text-graphite" : "font-semibold text-graphite")}>{msg.from}</p>
                    <span className="text-[10px] text-steel/60 flex-shrink-0">{msg.time}</span>
                  </div>
                  <p className="text-[11px] text-steel/70 truncate mt-0.5">
                    Re: {msg.re}
                  </p>
                  <p className="text-xs text-steel truncate mt-0.5">{msg.text}</p>
                </div>
                {msg.unread ? (
                  <span className="flex-shrink-0 w-2 h-2 rounded-full bg-blue-500 mt-1.5" />
                ) : null}
              </button>
            ))}
          </div>
        </div>

        {/* Chat panel */}
        <div className="flex-1 flex flex-col min-w-0">
          {/* Header */}
          <div className="px-5 py-3.5 border-b border-border flex items-center gap-3 bg-secondary/10">
            <div className="w-8 h-8 rounded-full bg-blue-500 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
              MI
            </div>
            <div>
              <p className="text-sm font-bold text-graphite">Meridian Industrial Corp.</p>
              <p className="text-[11px] text-steel">Active · Re: RFQ-2024-001</p>
            </div>
          </div>

          {/* Thread */}
          <div className="flex-1 p-5 space-y-4 overflow-y-auto">
            {chatThread.map((msg, idx) => {
              if (msg.type === "system") {
                return (
                  <div key={idx} className="flex items-center justify-center">
                    <span className="text-xs text-steel/60 bg-secondary px-3 py-1 rounded-full border border-border">
                      {msg.text}
                    </span>
                  </div>
                );
              }
              if (msg.type === "buyer") {
                return (
                  <div key={idx} className="flex justify-start gap-2">
                    <div className="w-7 h-7 rounded-full flex-shrink-0 bg-blue-500 flex items-center justify-center text-white text-[10px] font-bold mt-0.5">
                      MI
                    </div>
                    <div className="max-w-[80%]">
                      <div className="bg-white border border-border rounded-2xl rounded-bl-sm px-4 py-2.5">
                        <p className="text-sm text-graphite leading-relaxed">{msg.text}</p>
                      </div>
                    </div>
                  </div>
                );
              }
              return (
                <div key={idx} className="flex justify-start gap-2">
                  <div className="w-7 h-7 rounded-full flex-shrink-0 bg-blue-500 flex items-center justify-center text-white text-[10px] font-bold mt-0.5">
                    MI
                  </div>
                  <div className="max-w-[80%]">
                    <div className="bg-blue-50 border border-blue-200 rounded-2xl rounded-bl-sm px-4 py-2.5">
                      <p className="text-sm text-graphite leading-relaxed">{msg.text}</p>
                    </div>
                    <span className="inline-block mt-1 text-[10px] px-2 py-0.5 bg-blue-100 text-blue-700 rounded-full font-semibold">New</span>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Reply area */}
          <div className="p-4 border-t border-border">
            <div className="flex gap-2 items-end mb-2">
              <textarea
                value={replyText}
                onChange={(e) => setReplyText(e.target.value)}
                placeholder="Reply to Meridian Industrial Corp..."
                rows={2}
                className="flex-1 resize-none rounded-xl border border-border bg-secondary/30 px-4 py-2.5 text-sm text-graphite placeholder:text-steel/50 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary/30 transition-all"
              />
              <Button size="sm" className="h-10 px-4 flex-shrink-0">
                <Send className="h-4 w-4 mr-1.5" />
                Send
              </Button>
            </div>
            <div className="flex gap-1.5 flex-wrap">
              {["Confirming tolerance", "Requesting clarification", "On it, preparing quote"].map((quick) => (
                <button
                  key={quick}
                  onClick={() => setReplyText(quick)}
                  className="px-2.5 py-1 rounded-full text-xs font-medium bg-secondary border border-border text-steel hover:border-primary/30 hover:text-primary transition-colors"
                >
                  {quick}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Tab: Activity ────────────────────────────────────────────────────────────

function ActivityTab() {
  return (
    <div className="space-y-5">
      <h2 className="text-xl font-bold text-graphite tracking-tight">Activity Log</h2>

      <div className="bg-white border border-border rounded-xl p-5">
        <div className="space-y-0">
          {ACTIVITY.map((item, idx) => (
            <div key={item.id} className="flex gap-4 pb-5 last:pb-0">
              <div className="flex flex-col items-center flex-shrink-0">
                <div className={cn("w-3 h-3 rounded-full mt-1 flex-shrink-0 ring-2 ring-white ring-offset-1", item.color)} />
                {idx < ACTIVITY.length - 1 ? <div className="w-px flex-1 bg-border mt-2" /> : null}
              </div>
              <div className="flex-1 min-w-0 pb-1">
                <div className="flex items-start justify-between gap-2">
                  <p className="text-sm font-semibold text-graphite leading-tight">{item.title}</p>
                  <span className="text-xs text-steel/50 flex-shrink-0 whitespace-nowrap">{item.time}</span>
                </div>
                <p className="text-xs text-steel mt-0.5 leading-relaxed">{item.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ─── RFQ Detail View ──────────────────────────────────────────────────────────

interface RFQDetailViewProps {
  onBack: () => void;
}

function RFQDetailView({ onBack }: RFQDetailViewProps) {
  const rfq = RFQS[0]; // Always RFQ-2024-001

  return (
    <div className="space-y-6">
      {/* Back */}
      <button
        onClick={onBack}
        className="inline-flex items-center gap-2 text-sm text-steel hover:text-graphite transition-colors font-medium"
      >
        <ChevronRight className="h-4 w-4 rotate-180" />
        Back to Inbox
      </button>

      {/* Header */}
      <div className="bg-white border border-border rounded-xl p-5">
        <div className="flex items-center gap-2 flex-wrap mb-2">
          <span className="text-xs font-mono text-steel/60">{rfq.id}</span>
          <span className="text-[10px] text-steel/40">·</span>
          <span className="text-xs text-steel/60 flex items-center gap-1">
            <Clock className="h-3 w-3" />
            {rfq.receivedAt}
          </span>
        </div>
        <h1 className="text-2xl font-bold text-graphite tracking-tight mb-3">{rfq.title}</h1>
        <div className="flex items-center gap-2 flex-wrap">
          {rfq.labels.map((label) => (
            <LabelChip key={label} label={label} />
          ))}
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-base font-bold bg-emerald-100 text-emerald-700 border border-emerald-300">
            <Gauge className="h-4 w-4" />
            {rfq.matchScore}% Match
          </span>
        </div>
      </div>

      {/* Split layout */}
      <div className="flex flex-col lg:flex-row gap-5 items-start">
        {/* Left: RFQ Details (60%) */}
        <div className="flex-1 min-w-0 space-y-5">
          {/* Structured Details */}
          <div className="bg-white border border-border rounded-xl overflow-hidden">
            <div className="px-5 py-3.5 border-b border-border bg-secondary/20">
              <p className="text-sm font-semibold text-graphite">RFQ Details</p>
            </div>
            <div className="p-5 grid grid-cols-1 md:grid-cols-2 gap-4">
              {[
                { label: "Part Description", value: "CNC Aluminum Housing – 500 pcs" },
                { label: "Category", value: "Custom Manufacturing" },
                { label: "Material", value: "6061-T6 Aluminum" },
                { label: "Quantity", value: "500 units" },
                { label: "Tolerance", value: "±0.02mm" },
                { label: "Surface Finish", value: "Anodized (Type II)" },
                { label: "Lead Time Required", value: "2 weeks from PO" },
                { label: "Region Preference", value: "Midwest / Northeast U.S." },
              ].map((field) => (
                <div key={field.label}>
                  <p className="text-[10px] text-steel/50 uppercase tracking-wider font-medium mb-0.5">{field.label}</p>
                  <p className="text-sm font-semibold text-graphite">{field.value}</p>
                </div>
              ))}
              <div className="md:col-span-2">
                <p className="text-[10px] text-steel/50 uppercase tracking-wider font-medium mb-0.5">Special Requirements</p>
                <p className="text-sm font-semibold text-graphite">IP65 rated, military-grade anodizing preferred</p>
              </div>
              <div>
                <p className="text-[10px] text-steel/50 uppercase tracking-wider font-medium mb-0.5">Response Due</p>
                <p className="text-sm font-semibold text-red-600 flex items-center gap-1.5">
                  <Calendar className="h-3.5 w-3.5" />
                  March 18, 2026
                  <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full bg-red-50 text-[10px] font-semibold border border-red-200">
                    <Zap className="h-2.5 w-2.5" />
                    Due soon
                  </span>
                </p>
              </div>
            </div>
          </div>

          {/* Attachments */}
          <div className="bg-white border border-border rounded-xl overflow-hidden">
            <div className="px-5 py-3.5 border-b border-border bg-secondary/20">
              <p className="text-sm font-semibold text-graphite">Attachments</p>
            </div>
            <div className="p-5 flex flex-wrap gap-3">
              {[
                { name: "housing_v2.step", size: "4.2 MB" },
                { name: "housing_spec_v1.pdf", size: "1.1 MB" },
              ].map((file) => (
                <div key={file.name} className="flex items-center gap-3 px-4 py-3 rounded-lg bg-secondary border border-border">
                  <FileText className="h-4 w-4 text-steel/60 flex-shrink-0" />
                  <div>
                    <p className="text-xs font-semibold text-graphite">{file.name}</p>
                    <p className="text-[10px] text-steel/60">{file.size}</p>
                  </div>
                  <Button size="sm" variant="outline" className="h-6 text-[10px] border-border px-2 ml-2">
                    Download
                  </Button>
                </div>
              ))}
            </div>
          </div>

          {/* Buyer Summary */}
          <div className="bg-blue-50 border border-blue-200 rounded-xl p-5">
            <div className="flex items-center gap-2 mb-3">
              <Building2 className="h-4 w-4 text-blue-600" />
              <p className="text-sm font-semibold text-blue-800">Buyer Summary</p>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              <div>
                <p className="text-[10px] text-blue-600/70 uppercase tracking-wider font-medium mb-0.5">Buyer</p>
                <p className="text-sm font-semibold text-blue-900">Meridian Industrial Corp.</p>
              </div>
              <div>
                <p className="text-[10px] text-blue-600/70 uppercase tracking-wider font-medium mb-0.5">Request</p>
                <p className="text-sm font-semibold text-blue-900">500 precision CNC parts</p>
              </div>
              <div>
                <p className="text-[10px] text-blue-600/70 uppercase tracking-wider font-medium mb-0.5">Delivery Target</p>
                <p className="text-sm font-semibold text-blue-900">2 weeks from PO</p>
              </div>
              <div>
                <p className="text-[10px] text-blue-600/70 uppercase tracking-wider font-medium mb-0.5">Est. Value</p>
                <p className="text-sm font-bold text-blue-900">$4,600 – $5,250</p>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Action Panel (40%) */}
        <div className="w-full lg:w-[340px] flex-shrink-0 lg:sticky lg:top-6">
          <div className="bg-white border border-border rounded-xl p-5 shadow-sm space-y-5">
            {/* Match Analysis */}
            <div>
              <p className="text-xs font-semibold text-steel uppercase tracking-wider mb-3">Match Analysis</p>
              <div className="flex items-center gap-4 mb-3">
                {/* Progress circle (CSS trick) */}
                <div className="relative w-16 h-16 flex-shrink-0">
                  <svg className="w-16 h-16 -rotate-90" viewBox="0 0 64 64">
                    <circle cx="32" cy="32" r="26" fill="none" stroke="#e5e7eb" strokeWidth="6" />
                    <circle
                      cx="32"
                      cy="32"
                      r="26"
                      fill="none"
                      stroke="#10b981"
                      strokeWidth="6"
                      strokeDasharray={`${2 * Math.PI * 26}`}
                      strokeDashoffset={`${2 * Math.PI * 26 * (1 - 0.94)}`}
                      strokeLinecap="round"
                    />
                  </svg>
                  <div className="absolute inset-0 flex items-center justify-center">
                    <span className="text-sm font-bold text-emerald-700">94%</span>
                  </div>
                </div>
                <div>
                  <p className="text-sm font-bold text-graphite">94% Capability Match</p>
                  <p className="text-xs text-steel leading-relaxed mt-1">
                    Your 5-axis CNC, aluminum capabilities, and ISO 9001/AS9100 certifications strongly match this RFQ.
                  </p>
                </div>
              </div>
            </div>

            {/* CTAs */}
            <div className="space-y-2">
              <Button className="w-full h-10 text-sm font-semibold">
                <FileText className="h-4 w-4 mr-2" />
                Prepare Quote
              </Button>
              <Button variant="outline" className="w-full h-10 text-sm border-border">
                <MessageSquare className="h-4 w-4 mr-2" />
                Ask Buyer a Question
              </Button>
              <Button variant="ghost" className="w-full h-10 text-sm text-red-600 hover:bg-red-50 hover:text-red-700">
                <X className="h-4 w-4 mr-2" />
                Decline Opportunity
              </Button>
            </div>

            {/* Quick estimate */}
            <div className="pt-4 border-t border-border">
              <div className="flex items-start gap-2">
                <Sparkles className="h-3.5 w-3.5 text-steel/60 flex-shrink-0 mt-0.5" />
                <p className="text-xs text-steel leading-relaxed">
                  <span className="font-semibold text-graphite">Quick estimate range:</span> $8.80 – $10.50/pc based on similar CNC aluminum orders in our network.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Horizontal Tab Bar ───────────────────────────────────────────────────────

type PortalTab = "rfqs" | "quotes" | "availability" | "profile" | "messages" | "activity";

interface TabBarProps {
  activeTab: PortalTab;
  onTabChange: (tab: PortalTab) => void;
}

const PORTAL_TABS: { id: PortalTab; label: string; count?: string; dot?: boolean }[] = [
  { id: "rfqs", label: "RFQ Inbox", count: "4", dot: true },
  { id: "quotes", label: "Quotes", count: "5" },
  { id: "availability", label: "Availability" },
  { id: "profile", label: "Profile" },
  { id: "messages", label: "Messages", count: "1", dot: true },
  { id: "activity", label: "Activity" },
];

function TabBar({ activeTab, onTabChange }: TabBarProps) {
  return (
    <div className="border-b border-border bg-white">
      <div className="overflow-x-auto">
        <div className="flex gap-0 px-1 min-w-max">
          {PORTAL_TABS.map((tab) => (
            <button
              key={tab.id}
              onClick={() => onTabChange(tab.id)}
              className={cn(
                "flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 transition-all whitespace-nowrap",
                activeTab === tab.id
                  ? "border-primary text-primary"
                  : "border-transparent text-steel hover:text-graphite hover:border-border"
              )}
            >
              {tab.label}
              {tab.count ? (
                <span
                  className={cn(
                    "inline-flex items-center justify-center text-[10px] px-1.5 py-0.5 rounded-full font-semibold",
                    tab.dot
                      ? "bg-blue-500 text-white"
                      : activeTab === tab.id
                      ? "bg-primary/10 text-primary"
                      : "bg-secondary text-steel"
                  )}
                >
                  {tab.count}
                </span>
              ) : null}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

// ─── Portal View Header ───────────────────────────────────────────────────────

function PortalHeader() {
  return (
    <div className="bg-white border-b border-border px-4 sm:px-6 lg:px-8 py-5">
      <div className="max-w-6xl mx-auto flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
        {/* Left */}
        <div>
          <div className="flex items-center gap-3 flex-wrap">
            <h1 className="text-2xl font-bold text-graphite tracking-tight" style={{ fontFamily: "Georgia, serif" }}>
              Supplier Portal
            </h1>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-700 border border-emerald-300">
              <ShieldCheck className="h-3.5 w-3.5" />
              Verified Supplier
            </span>
          </div>
          <p className="text-base text-steel font-medium mt-0.5">{SUPPLIER.name}</p>
          <p className="text-sm text-steel/60 mt-0.5 flex items-center gap-1.5">
            <MapPin className="h-3.5 w-3.5" />
            {SUPPLIER.location}
          </p>
        </div>

        {/* Right */}
        <div className="flex flex-col items-start sm:items-end gap-3">
          {/* Profile completion */}
          <div className="flex items-center gap-3 bg-secondary border border-border rounded-lg px-3 py-2">
            <div className="text-right">
              <p className="text-xs font-semibold text-graphite">Profile {SUPPLIER.profileCompletion}% complete</p>
            </div>
            <div className="w-24 h-1.5 bg-border rounded-full overflow-hidden">
              <div
                className="h-full bg-blue-500 rounded-full transition-all"
                style={{ width: `${SUPPLIER.profileCompletion}%` }}
              />
            </div>
          </div>
          {/* Action buttons */}
          <div className="flex items-center gap-2">
            <Button size="sm" variant="outline" className="h-8 text-xs border-border">
              <RefreshCw className="h-3.5 w-3.5 mr-1.5" />
              Update Availability
            </Button>
            <Button size="sm" variant="outline" className="h-8 text-xs border-border">
              <Edit3 className="h-3.5 w-3.5 mr-1.5" />
              Edit Profile
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Stats Bar ────────────────────────────────────────────────────────────────

interface StatsBarProps {
  onTabChange: (tab: PortalTab) => void;
}

function StatsBar({ onTabChange }: StatsBarProps) {
  const stats = [
    { label: "Open RFQs", value: METRICS.openRFQs, icon: Inbox, color: "text-blue-600", bg: "bg-blue-50", clickTab: "rfqs" as PortalTab },
    { label: "Quotes Submitted", value: METRICS.quotesSubmitted, icon: Send, color: "text-indigo-600", bg: "bg-indigo-50", clickTab: null },
    { label: "Pending Responses", value: METRICS.pendingBuyerResponses, icon: Clock, color: "text-amber-600", bg: "bg-amber-50", clickTab: null },
    { label: "Response Rate", value: `${METRICS.responseRate}%`, icon: TrendingUp, color: "text-emerald-600", bg: "bg-emerald-50", clickTab: null },
    { label: "Buyer Saves", value: METRICS.buyerSaves, icon: Star, color: "text-violet-600", bg: "bg-violet-50", clickTab: null },
    { label: "Accepted Quotes", value: METRICS.acceptedQuotes, icon: CheckCircle2, color: "text-green-600", bg: "bg-green-50", clickTab: null },
  ];

  return (
    <div className="px-4 sm:px-6 lg:px-8 py-4 bg-white border-b border-border">
      <div className="max-w-6xl mx-auto space-y-3">
        {/* Stat cards */}
        <div className="grid grid-cols-3 md:grid-cols-6 gap-3">
          {stats.map((stat) => {
            const Icon = stat.icon;
            const card = (
              <div
                className={cn(
                  "bg-white border border-border rounded-xl p-3 transition-all",
                  stat.clickTab ? "cursor-pointer hover:border-primary/30 hover:shadow-sm" : ""
                )}
                onClick={stat.clickTab ? () => onTabChange(stat.clickTab!) : undefined}
              >
                <div className={cn("inline-flex p-1.5 rounded-lg mb-2", stat.bg)}>
                  <Icon className={cn("h-3.5 w-3.5", stat.color)} />
                </div>
                <p className="text-xl font-bold text-graphite tracking-tight">{stat.value}</p>
                <p className="text-[11px] text-steel mt-0.5 leading-tight">{stat.label}</p>
              </div>
            );
            return <div key={stat.label}>{card}</div>;
          })}
        </div>

        {/* 30-Day Performance row */}
        <div className="bg-secondary/50 border border-border rounded-xl px-5 py-3.5 flex flex-wrap items-center gap-6">
          <div className="flex items-center gap-2">
            <BarChart3 className="h-4 w-4 text-steel/60" />
            <p className="text-xs font-semibold text-steel uppercase tracking-wider">30-Day Performance</p>
          </div>
          <div className="flex flex-wrap gap-6">
            {[
              { label: "Avg Lead Time", value: METRICS.avgLeadTime },
              { label: "Shortlists", value: METRICS.buyerShortlists },
              { label: "Active Opportunities", value: METRICS.activeOpportunities },
              { label: "Profile Views", value: 47 },
            ].map((m) => (
              <div key={m.label} className="flex items-center gap-2">
                <p className="text-sm font-bold text-graphite">{m.value}</p>
                <p className="text-xs text-steel">{m.label}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function SupplierPortal() {
  const [activeTab, setActiveTab] = useState<PortalTab>("rfqs");
  const [rfqDetail, setRfqDetail] = useState<string | null>(null);

  return (
    <Layout hideSearch>
      <div className="min-h-screen bg-[#F8F9FB] flex flex-col">
        {rfqDetail ? (
          /* ─── RFQ Detail View ─── */
          <div className="flex-1">
            <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
              <RFQDetailView onBack={() => setRfqDetail(null)} />
            </div>
          </div>
        ) : (
          /* ─── Portal View ─── */
          <>
            <PortalHeader />
            <StatsBar onTabChange={setActiveTab} />
            <TabBar activeTab={activeTab} onTabChange={setActiveTab} />

            <main className="flex-1">
              <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                {activeTab === "rfqs" ? <RFQInboxTab onViewRFQ={(id) => setRfqDetail(id)} /> : null}
                {activeTab === "quotes" ? <QuotesTab /> : null}
                {activeTab === "availability" ? <AvailabilityTab /> : null}
                {activeTab === "profile" ? <ProfileTab /> : null}
                {activeTab === "messages" ? <MessagesTab /> : null}
                {activeTab === "activity" ? <ActivityTab /> : null}
              </div>
            </main>
          </>
        )}
      </div>
    </Layout>
  );
}
