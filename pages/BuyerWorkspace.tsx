import { useState } from "react";
import { Link } from "react-router-dom";
import { Layout } from "@/components/layout/Layout";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  FileText,
  DollarSign,
  Star,
  Clock,
  CheckCircle2,
  Users,
  Package,
  MessageSquare,
  Sparkles,
  Settings,
  ChevronRight,
  Plus,
  Brain,
  Trash2,
  Send,
  AlertCircle,
  TrendingUp,
  Activity,
  Shield,
  MapPin,
  ArrowRight,
  Filter,
  LayoutGrid,
  List,
  X,
} from "lucide-react";

// ─── Types ───────────────────────────────────────────────────────────────────

type TabId =
  | "overview"
  | "rfq"
  | "quotes"
  | "suppliers"
  | "products"
  | "messages"
  | "recommendations";

type RFQStatus = "matching" | "sent" | "incoming" | "received" | "placed";
type QuoteStatus = "Received" | "Shortlisted" | "Rejected";

interface RFQRow {
  id: string;
  title: string;
  category: string;
  status: RFQStatus;
  suppliersContacted: number;
  quotesTotal: number;
  quotesReceived: number;
  leadTime: string;
  lastUpdated: string;
}

interface Quote {
  id: string;
  supplier: string;
  rfqName: string;
  price: string;
  leadTime: string;
  moq: string;
  region: string;
  certifications: string[];
  status: QuoteStatus;
  receivedDate: string;
  aiScore: number;
}

interface Supplier {
  id: string;
  name: string;
  location: string;
  categories: string[];
  score: number;
  verified: boolean;
  lastContacted: string;
  shortlisted: boolean;
}

interface Product {
  id: string;
  name: string;
  supplier: string;
  category: string;
  leadTime: string;
  location: string;
  priceRange: string;
  savedAt: string;
}

interface Message {
  id: string;
  supplier: string;
  initials: string;
  avatarColor: string;
  preview: string;
  timestamp: string;
  unread: number;
}

interface ChatMessage {
  id: string;
  type: "system" | "supplier" | "buyer";
  text: string;
  isUnread?: boolean;
}

// ─── Mock Data ────────────────────────────────────────────────────────────────

const RFQ_DATA: RFQRow[] = [
  { id: "RFQ-2024-001", title: "CNC aluminum housing 500 pcs", category: "Custom Manufacturing", status: "matching", suppliersContacted: 3, quotesTotal: 3, quotesReceived: 0, leadTime: "2 weeks", lastUpdated: "2 hours ago" },
  { id: "RFQ-2024-002", title: "Stainless steel brackets 1,000 pcs", category: "Sheet Metal", status: "received", suppliersContacted: 5, quotesTotal: 5, quotesReceived: 3, leadTime: "10 days", lastUpdated: "1 day ago" },
  { id: "RFQ-2024-003", title: "PCBA assembly 200 units IPC Class 2", category: "Electronics", status: "sent", suppliersContacted: 4, quotesTotal: 4, quotesReceived: 1, leadTime: "3 weeks", lastUpdated: "2 days ago" },
  { id: "RFQ-2024-004", title: "Injection molded enclosures 2,000 pcs ABS", category: "Plastics", status: "placed", suppliersContacted: 6, quotesTotal: 6, quotesReceived: 4, leadTime: "4 weeks", lastUpdated: "5 days ago" },
  { id: "RFQ-2024-005", title: "Titanium fasteners M6×20mm 5,000 pcs", category: "Fasteners", status: "incoming", suppliersContacted: 4, quotesTotal: 4, quotesReceived: 2, leadTime: "2 weeks", lastUpdated: "3 days ago" },
  { id: "RFQ-2024-006", title: "Custom corrugated shipping boxes", category: "Packaging", status: "matching", suppliersContacted: 2, quotesTotal: 2, quotesReceived: 0, leadTime: "1 week", lastUpdated: "4 hours ago" },
  { id: "RFQ-2024-007", title: "Industrial safety gloves PPE 200 units", category: "Industrial Supplies", status: "sent", suppliersContacted: 3, quotesTotal: 3, quotesReceived: 0, leadTime: "5 days", lastUpdated: "1 day ago" },
];

const QUOTE_DATA: Quote[] = [
  { id: "q1", supplier: "Apex CNC Technologies", rfqName: "CNC aluminum housing", price: "$9.20/pc", leadTime: "2 weeks", moq: "500 pcs", region: "Ohio", certifications: ["ISO 9001", "AS9100"], status: "Shortlisted", receivedDate: "2 hours ago", aiScore: 94 },
  { id: "q2", supplier: "Precision Dynamics LLC", rfqName: "CNC aluminum housing", price: "$10.50/pc", leadTime: "3 weeks", moq: "250 pcs", region: "Michigan", certifications: ["ISO 9001"], status: "Received", receivedDate: "5 hours ago", aiScore: 78 },
  { id: "q3", supplier: "Great Lakes Manufacturing", rfqName: "Stainless steel brackets", price: "$3.80/pc", leadTime: "10 days", moq: "500 pcs", region: "Indiana", certifications: ["ISO 9001", "ISO 14001"], status: "Shortlisted", receivedDate: "1 day ago", aiScore: 91 },
  { id: "q4", supplier: "Midwest Metal Fabricators", rfqName: "Stainless steel brackets", price: "$4.20/pc", leadTime: "12 days", moq: "1,000 pcs", region: "Wisconsin", certifications: ["ISO 9001"], status: "Received", receivedDate: "2 days ago", aiScore: 83 },
  { id: "q5", supplier: "Rocky Mountain Electronics", rfqName: "PCBA assembly", price: "$52/unit", leadTime: "3 weeks", moq: "10 pcs", region: "Colorado", certifications: ["ISO 9001", "UL", "RoHS"], status: "Received", receivedDate: "3 days ago", aiScore: 87 },
];

const SUPPLIER_DATA: Supplier[] = [
  { id: "s1", name: "Apex CNC Technologies", location: "Cleveland, OH", categories: ["CNC Machining", "Aerospace"], score: 94, verified: true, lastContacted: "2 hours ago", shortlisted: true },
  { id: "s2", name: "Midwest Metal Fabricators", location: "Indianapolis, IN", categories: ["Sheet Metal", "Fabrication"], score: 88, verified: true, lastContacted: "1 day ago", shortlisted: true },
  { id: "s3", name: "Rocky Mountain Electronics", location: "Denver, CO", categories: ["PCB Assembly", "Electronics"], score: 82, verified: true, lastContacted: "3 days ago", shortlisted: true },
  { id: "s4", name: "Heartland Plastics", location: "Cincinnati, OH", categories: ["Injection Molding", "Plastics"], score: 76, verified: true, lastContacted: "5 days ago", shortlisted: false },
  { id: "s5", name: "SensorTech USA", location: "Houston, TX", categories: ["Sensors", "Automation"], score: 71, verified: true, lastContacted: "1 week ago", shortlisted: false },
  { id: "s6", name: "Gulf Coast Packaging", location: "New Orleans, LA", categories: ["Packaging", "Corrugated"], score: 65, verified: false, lastContacted: "2 weeks ago", shortlisted: false },
];

const PRODUCT_DATA: Product[] = [
  { id: "p1", name: "HVC-FL Cable Fault Locator", supplier: "Advanced Test Systems", category: "Equipment", leadTime: "4-6 weeks", location: "Houston TX", priceRange: "$28K–$45K", savedAt: "2 days ago" },
  { id: "p2", name: "Industrial Pressure Sensors", supplier: "SensorTech USA", category: "Component", leadTime: "2-4 weeks", location: "Houston TX", priceRange: "$185–$650/unit", savedAt: "3 days ago" },
  { id: "p3", name: "HX-500 Heat Exchanger", supplier: "Thermal Process Solutions", category: "Equipment", leadTime: "6-10 weeks", location: "Houston TX", priceRange: "$15K–$80K", savedAt: "5 days ago" },
  { id: "p4", name: "DMR-3000 Industrial Robot", supplier: "Precision Automation Systems", category: "Equipment", leadTime: "8-12 weeks", location: "Detroit MI", priceRange: "$35K–$55K", savedAt: "1 week ago" },
  { id: "p5", name: "Precision Ball Bearings", supplier: "Great Lakes Bearing Co.", category: "Component", leadTime: "1-3 weeks", location: "Cleveland OH", priceRange: "$12–$480/unit", savedAt: "1 week ago" },
];

const MESSAGE_DATA: Message[] = [
  { id: "m1", supplier: "Apex CNC Technologies", initials: "AC", avatarColor: "bg-blue-500", preview: "Quote updated: $9.20/pc for 500 units...", timestamp: "2h", unread: 1 },
  { id: "m2", supplier: "Rocky Mountain Electronics", initials: "RM", avatarColor: "bg-emerald-500", preview: "We can meet the IPC Class 2 requirements...", timestamp: "1d", unread: 0 },
  { id: "m3", supplier: "Midwest Metal Fabricators", initials: "MM", avatarColor: "bg-amber-500", preview: "Lead time confirmed: 10 business days", timestamp: "2d", unread: 0 },
  { id: "m4", supplier: "Advanced Test Systems", initials: "AT", avatarColor: "bg-violet-500", preview: "Spec sheet attached, let us know if...", timestamp: "3d", unread: 1 },
];

const CHAT_MESSAGES: ChatMessage[] = [
  { id: "c1", type: "system", text: "RFQ-2024-001 sent to Apex CNC Technologies" },
  { id: "c2", type: "supplier", text: "Received your RFQ. We can accommodate the 500-unit order at $9.20/pc with ±0.02 tolerance." },
  { id: "c3", type: "buyer", text: "Thank you. Can you confirm the 2-week lead time?" },
  { id: "c4", type: "supplier", text: "Confirmed. Lead time is 14 business days from PO receipt. Quote valid for 30 days." },
  { id: "c5", type: "supplier", text: "Updated quote attached: $9.20/pc for 500 units, $8.80/pc for 1,000+ units.", isUnread: true },
];

const ACTIVITY_ITEMS = [
  { color: "bg-blue-400", title: "Quote received from Apex CNC Technologies", description: "CNC aluminum housing — $9.20/pc, 2-week lead time", time: "2 hours ago" },
  { color: "bg-emerald-400", title: "Supplier shortlisted", description: "Midwest Metal Fabricators added to shortlist for RFQ-2024-002", time: "5 hours ago" },
  { color: "bg-amber-400", title: "RFQ sent to 4 suppliers", description: "PCBA assembly, 200 units, IPC Class 2", time: "1 day ago" },
  { color: "bg-blue-400", title: "AI recommendation ready", description: "3 alternative suppliers identified for your CNC housing RFQ", time: "1 day ago" },
  { color: "bg-violet-400", title: "Order placed", description: "Injection molded ABS enclosures — Heartland Plastics, $1.45/pc", time: "3 days ago" },
];

// ─── Status Config ────────────────────────────────────────────────────────────

const RFQ_STATUS_CONFIG: Record<RFQStatus, { label: string; bg: string; text: string; border: string }> = {
  matching: { label: "Matching", bg: "bg-blue-50", text: "text-blue-700", border: "border-blue-200" },
  sent: { label: "Sent", bg: "bg-indigo-50", text: "text-indigo-700", border: "border-indigo-200" },
  incoming: { label: "Quotes Incoming", bg: "bg-amber-50", text: "text-amber-700", border: "border-amber-200" },
  received: { label: "Quote Received", bg: "bg-emerald-50", text: "text-emerald-700", border: "border-emerald-200" },
  placed: { label: "Order Placed", bg: "bg-violet-50", text: "text-violet-700", border: "border-violet-200" },
};

const QUOTE_STATUS_CONFIG: Record<QuoteStatus, { bg: string; text: string; border: string }> = {
  Received: { bg: "bg-blue-50", text: "text-blue-700", border: "border-blue-200" },
  Shortlisted: { bg: "bg-emerald-50", text: "text-emerald-700", border: "border-emerald-200" },
  Rejected: { bg: "bg-red-50", text: "text-red-700", border: "border-red-200" },
};

// ─── Shared Micro-components ──────────────────────────────────────────────────

function RFQStatusBadge({ status }: { status: RFQStatus }) {
  const c = RFQ_STATUS_CONFIG[status];
  return (
    <span className={cn("inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border", c.bg, c.text, c.border)}>
      {c.label}
    </span>
  );
}

function QuoteStatusBadge({ status }: { status: QuoteStatus }) {
  const c = QUOTE_STATUS_CONFIG[status];
  return (
    <span className={cn("inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border", c.bg, c.text, c.border)}>
      {status}
    </span>
  );
}

function ScoreBadge({ score }: { score: number }) {
  const color = score >= 90 ? "bg-emerald-50 text-emerald-700 border-emerald-200" : score >= 75 ? "bg-blue-50 text-blue-700 border-blue-200" : "bg-amber-50 text-amber-700 border-amber-200";
  return (
    <span className={cn("inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold border", color)}>
      {score}%
    </span>
  );
}

function QuotesProgress({ received, total }: { received: number; total: number }) {
  const pct = total > 0 ? Math.round((received / total) * 100) : 0;
  return (
    <div className="flex items-center gap-2 min-w-[80px]">
      <div className="flex-1 h-1.5 bg-secondary rounded-full overflow-hidden">
        <div
          className={cn("h-full rounded-full transition-all", pct === 0 ? "bg-border" : pct < 50 ? "bg-amber-400" : "bg-emerald-500")}
          style={{ width: `${pct}%` }}
        />
      </div>
      <span className="text-xs text-steel whitespace-nowrap">{received}/{total}</span>
    </div>
  );
}

// ─── Sidebar ──────────────────────────────────────────────────────────────────

interface SidebarProps {
  activeTab: TabId;
  onTabChange: (tab: TabId) => void;
}

const NAV_ITEMS: { id: TabId; label: string; icon: React.ComponentType<{ className?: string }>; badge?: string; badgeColor?: string }[] = [
  { id: "overview", label: "Overview", icon: Activity },
  { id: "rfq", label: "RFQ Management", icon: FileText },
  { id: "quotes", label: "Quotes", icon: DollarSign, badge: "8" },
  { id: "suppliers", label: "Suppliers", icon: Users, badge: "12" },
  { id: "products", label: "Products", icon: Package, badge: "3" },
  { id: "messages", label: "Messages", icon: MessageSquare, badge: "2 new", badgeColor: "bg-red-500 text-white" },
  { id: "recommendations", label: "Recommendations", icon: Sparkles, badge: "3 new", badgeColor: "bg-blue-500 text-white" },
];

function Sidebar({ activeTab, onTabChange }: SidebarProps) {
  return (
    <aside className="hidden lg:flex flex-col w-[220px] min-h-full border-r border-border bg-white flex-shrink-0">
      <div className="p-4 border-b border-border">
        <p className="text-xs font-semibold text-steel uppercase tracking-widest">Buyer Workspace</p>
      </div>
      <nav className="flex-1 py-3 px-2 space-y-0.5">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onTabChange(item.id)}
              className={cn(
                "w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-all border-l-2 text-left",
                isActive
                  ? "border-l-primary bg-primary/5 text-primary"
                  : "border-l-transparent text-steel hover:bg-secondary hover:text-graphite"
              )}
            >
              <Icon className="h-4 w-4 flex-shrink-0" />
              <span className="flex-1 truncate">{item.label}</span>
              {item.badge ? (
                <span className={cn("text-[10px] px-1.5 py-0.5 rounded-full font-semibold flex-shrink-0", item.badgeColor ?? "bg-secondary text-steel")}>
                  {item.badge}
                </span>
              ) : null}
            </button>
          );
        })}
      </nav>
      <div className="px-2 pb-3 pt-2 border-t border-border">
        <button
          onClick={() => onTabChange("overview")}
          className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium text-steel hover:bg-secondary hover:text-graphite transition-all border-l-2 border-l-transparent text-left"
        >
          <Settings className="h-4 w-4" />
          <span>Settings</span>
        </button>
      </div>
    </aside>
  );
}

function MobileTabs({ activeTab, onTabChange }: SidebarProps) {
  return (
    <div className="lg:hidden border-b border-border bg-white sticky top-0 z-10 overflow-x-auto">
      <div className="flex gap-0.5 px-3 py-2 min-w-max">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onTabChange(item.id)}
              className={cn(
                "flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium transition-all whitespace-nowrap",
                isActive ? "bg-primary text-white" : "text-steel hover:bg-secondary hover:text-graphite"
              )}
            >
              <Icon className="h-3.5 w-3.5" />
              {item.label}
              {item.badge ? (
                <span className={cn("text-[10px] px-1.5 py-0.5 rounded-full font-semibold", isActive ? "bg-white/20 text-white" : item.badgeColor ?? "bg-secondary text-steel")}>
                  {item.badge}
                </span>
              ) : null}
            </button>
          );
        })}
      </div>
    </div>
  );
}

// ─── Tab: Overview ────────────────────────────────────────────────────────────

function OverviewTab() {
  const summaryCards = [
    { label: "Active RFQs", value: 3, icon: FileText, bg: "bg-blue-50", iconColor: "text-blue-600" },
    { label: "Quotes Received", value: 8, icon: DollarSign, bg: "bg-emerald-50", iconColor: "text-emerald-600" },
    { label: "Suppliers Shortlisted", value: 5, icon: Star, bg: "bg-amber-50", iconColor: "text-amber-600" },
    { label: "Pending Responses", value: 4, icon: Clock, bg: "bg-orange-50", iconColor: "text-orange-600" },
    { label: "Orders Placed", value: 2, icon: CheckCircle2, bg: "bg-violet-50", iconColor: "text-violet-600" },
  ];

  const recommendations = [
    { type: "Best Match", typeBg: "bg-emerald-50 text-emerald-700 border-emerald-200", title: "Apex CNC for RFQ-2024-001", description: "Highest compatibility score (94%). Available capacity confirmed. Recommend requesting formal quote.", action: "Request Quote" },
    { type: "Alert", typeBg: "bg-red-50 text-red-700 border-red-200", title: "RFQ-2024-003 needs follow-up", description: "2 suppliers haven't responded in 48hrs. Send a follow-up to maintain timeline.", action: "Send Follow-Up" },
    { type: "Suggestion", typeBg: "bg-blue-50 text-blue-700 border-blue-200", title: "Alternative for PCBA sourcing", description: "Rocky Mountain Electronics has 3-week lead time vs. current 4-week average.", action: "View Details" },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-graphite tracking-tight">Buyer Workspace</h1>
        <p className="text-sm text-steel mt-1">Manage your full sourcing lifecycle in one place.</p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        {summaryCards.map((card) => {
          const Icon = card.icon;
          return (
            <div key={card.label} className="bg-white border border-border rounded-xl p-4 hover:shadow-sm transition-shadow">
              <div className={cn("inline-flex p-2 rounded-lg mb-3", card.bg)}>
                <Icon className={cn("h-4 w-4", card.iconColor)} />
              </div>
              <p className="text-2xl font-bold text-graphite tracking-tight">{card.value}</p>
              <p className="text-xs text-steel mt-0.5 leading-tight">{card.label}</p>
            </div>
          );
        })}
      </div>

      {/* Two-column grid */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-5">
        {/* Recent Activity */}
        <div className="lg:col-span-3 bg-white border border-border rounded-xl p-5">
          <h2 className="text-sm font-semibold text-graphite mb-4">Recent Activity</h2>
          <div className="space-y-0">
            {ACTIVITY_ITEMS.map((item, idx) => (
              <div key={idx} className="flex gap-3 pb-4 last:pb-0">
                <div className="flex flex-col items-center flex-shrink-0">
                  <div className={cn("w-2.5 h-2.5 rounded-full mt-1 flex-shrink-0", item.color)} />
                  {idx < ACTIVITY_ITEMS.length - 1 ? <div className="w-px flex-1 bg-border mt-1.5" /> : null}
                </div>
                <div className="pb-4 last:pb-0 min-w-0">
                  <p className="text-sm font-semibold text-graphite leading-tight">{item.title}</p>
                  <p className="text-xs text-steel mt-0.5 leading-relaxed">{item.description}</p>
                  <p className="text-xs text-steel/50 mt-1">{item.time}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* AI Copilot Recommendations */}
        <div className="lg:col-span-2 bg-graphite rounded-xl p-5">
          <div className="flex items-center gap-2 mb-4">
            <Sparkles className="h-4 w-4 text-blue-400" />
            <h2 className="text-sm font-semibold text-white">AI Recommendations</h2>
          </div>
          <div className="space-y-3">
            {recommendations.map((rec, idx) => (
              <div key={idx} className="bg-white/10 rounded-lg p-3.5 border border-white/10">
                <span className={cn("inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold border mb-2", rec.typeBg)}>
                  {rec.type}
                </span>
                <p className="text-sm font-semibold text-white leading-tight mb-1">{rec.title}</p>
                <p className="text-xs text-white/60 leading-relaxed mb-3">{rec.description}</p>
                <Button size="sm" variant="secondary" className="h-7 text-xs bg-white/15 text-white border-0 hover:bg-white/25 w-full justify-center">
                  {rec.action}
                </Button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Tab: RFQ Management ──────────────────────────────────────────────────────

function RFQTab() {
  const [filter, setFilter] = useState<"all" | RFQStatus>("all");

  const filters: { id: "all" | RFQStatus; label: string; count: number }[] = [
    { id: "all", label: "All", count: RFQ_DATA.length },
    { id: "matching", label: "Active", count: RFQ_DATA.filter(r => r.status === "matching" || r.status === "sent" || r.status === "incoming").length },
    { id: "received", label: "Quotes Received", count: RFQ_DATA.filter(r => r.status === "received").length },
    { id: "placed", label: "Closed", count: RFQ_DATA.filter(r => r.status === "placed").length },
  ];

  const filtered = filter === "all" ? RFQ_DATA : RFQ_DATA.filter(r => r.status === filter);

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <h1 className="text-2xl font-bold text-graphite tracking-tight">RFQ Management</h1>
        <Button asChild size="sm" className="self-start">
          <Link to="/">
            <Plus className="h-4 w-4 mr-2" />
            New RFQ
          </Link>
        </Button>
      </div>

      {/* Filter Bar */}
      <div className="flex gap-2 flex-wrap">
        {filters.map((f) => (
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
            <Filter className="h-3 w-3" />
            {f.label}
            <span className={cn("text-[10px] px-1.5 py-0.5 rounded-full font-semibold", filter === f.id ? "bg-white/20 text-white" : "bg-secondary text-steel")}>
              {f.count}
            </span>
          </button>
        ))}
      </div>

      {/* Desktop Table */}
      <div className="hidden md:block bg-white border border-border rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border bg-secondary/30">
                {["RFQ / Description", "Category", "Status", "Suppliers", "Quotes", "Lead Time", "Updated", "Actions"].map((h) => (
                  <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-steel uppercase tracking-wider whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map((rfq) => (
                <tr key={rfq.id} className="border-b border-border last:border-0 hover:bg-secondary/30 transition-colors group">
                  <td className="px-4 py-3.5">
                    <p className="text-sm font-semibold text-graphite leading-tight">{rfq.title}</p>
                    <p className="text-xs text-steel/50 font-mono mt-0.5">{rfq.id}</p>
                  </td>
                  <td className="px-4 py-3.5 text-xs text-steel whitespace-nowrap">{rfq.category}</td>
                  <td className="px-4 py-3.5"><RFQStatusBadge status={rfq.status} /></td>
                  <td className="px-4 py-3.5 text-sm text-steel">{rfq.suppliersContacted}</td>
                  <td className="px-4 py-3.5"><QuotesProgress received={rfq.quotesReceived} total={rfq.quotesTotal} /></td>
                  <td className="px-4 py-3.5 text-xs text-steel whitespace-nowrap">{rfq.leadTime}</td>
                  <td className="px-4 py-3.5 text-xs text-steel/60 whitespace-nowrap">{rfq.lastUpdated}</td>
                  <td className="px-4 py-3.5">
                    <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button className="text-xs text-steel hover:text-primary font-medium transition-colors">View</button>
                      <span className="text-border">·</span>
                      <button className="text-xs text-steel hover:text-primary font-medium transition-colors">Compare</button>
                      <span className="text-border">·</span>
                      <button className="text-xs text-steel hover:text-primary font-medium transition-colors">Follow-Up</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Mobile Cards */}
      <div className="md:hidden space-y-3">
        {filtered.map((rfq) => (
          <div key={rfq.id} className="bg-white border border-border rounded-xl p-4">
            <div className="flex items-start justify-between gap-2 mb-2">
              <RFQStatusBadge status={rfq.status} />
              <span className="text-xs text-steel/50 font-mono">{rfq.id}</span>
            </div>
            <p className="text-sm font-semibold text-graphite mb-1">{rfq.title}</p>
            <p className="text-xs text-steel mb-3">{rfq.category}</p>
            <div className="flex items-center justify-between gap-3">
              <QuotesProgress received={rfq.quotesReceived} total={rfq.quotesTotal} />
              <span className="text-xs text-steel/60">{rfq.lastUpdated}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── Tab: Quotes ──────────────────────────────────────────────────────────────

function QuotesTab() {
  const [view, setView] = useState<"list" | "compare">("list");

  const summaryItems = [
    { label: "Total Quotes", value: 8 },
    { label: "Pending Review", value: 3 },
    { label: "Shortlisted", value: 2 },
    { label: "Rejected", value: 1 },
  ];

  const compareQuotes = QUOTE_DATA.slice(0, 3);
  const compareRows: { label: string; key: keyof Quote }[] = [
    { label: "Price", key: "price" },
    { label: "Lead Time", key: "leadTime" },
    { label: "MOQ", key: "moq" },
    { label: "Region", key: "region" },
  ];

  const bestValues: Record<string, string> = {
    price: "$9.20/pc",
    leadTime: "2 weeks",
    moq: "10 pcs",
    region: "",
  };

  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-bold text-graphite tracking-tight">Quote Tracker</h1>

      {/* Summary Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {summaryItems.map((s) => (
          <div key={s.label} className="bg-white border border-border rounded-xl p-4 text-center">
            <p className="text-2xl font-bold text-graphite">{s.value}</p>
            <p className="text-xs text-steel mt-0.5">{s.label}</p>
          </div>
        ))}
      </div>

      {/* View Toggle */}
      <div className="flex items-center gap-2">
        <div className="inline-flex items-center bg-secondary rounded-lg p-1 gap-1">
          <button
            onClick={() => setView("list")}
            className={cn("flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm font-medium transition-all", view === "list" ? "bg-white text-graphite shadow-sm" : "text-steel hover:text-graphite")}
          >
            <List className="h-3.5 w-3.5" />
            List View
          </button>
          <button
            onClick={() => setView("compare")}
            className={cn("flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm font-medium transition-all", view === "compare" ? "bg-white text-graphite shadow-sm" : "text-steel hover:text-graphite")}
          >
            <LayoutGrid className="h-3.5 w-3.5" />
            Compare View
          </button>
        </div>
      </div>

      {/* List View */}
      {view === "list" ? (
        <div className="space-y-3">
          {QUOTE_DATA.map((quote) => (
            <div key={quote.id} className="bg-white border border-border rounded-xl p-5 hover:shadow-sm transition-shadow">
              <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap mb-1">
                    <p className="text-base font-bold text-graphite">{quote.supplier}</p>
                    <QuoteStatusBadge status={quote.status} />
                  </div>
                  <p className="text-sm text-steel mb-3">{quote.rfqName}</p>
                  <div className="flex flex-wrap items-center gap-4 text-xs text-steel">
                    <span className="flex items-center gap-1"><Clock className="h-3.5 w-3.5" />{quote.leadTime}</span>
                    <span className="flex items-center gap-1"><Package className="h-3.5 w-3.5" />MOQ: {quote.moq}</span>
                    <span className="flex items-center gap-1"><MapPin className="h-3.5 w-3.5" />{quote.region}</span>
                  </div>
                  <div className="flex flex-wrap gap-1.5 mt-3">
                    {quote.certifications.map((cert) => (
                      <span key={cert} className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium bg-secondary text-steel border border-border">
                        <Shield className="h-2.5 w-2.5" />{cert}
                      </span>
                    ))}
                  </div>
                </div>
                <div className="flex flex-row sm:flex-col items-center sm:items-end gap-3">
                  <p className="text-xl font-bold text-graphite">{quote.price}</p>
                  <p className="text-xs text-steel/60">Received {quote.receivedDate}</p>
                  <div className="flex gap-1.5 flex-wrap mt-1">
                    <Button size="sm" variant="outline" className="h-7 text-xs border-border">Compare</Button>
                    <Button size="sm" variant="outline" className="h-7 text-xs border-border text-emerald-700 border-emerald-200 hover:bg-emerald-50">Shortlist</Button>
                    <Button size="sm" variant="ghost" className="h-7 text-xs text-steel">Message</Button>
                    <Button size="sm" variant="ghost" className="h-7 text-xs text-red-500 hover:bg-red-50">Reject</Button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : null}

      {/* Compare View */}
      {view === "compare" ? (
        <div className="bg-white border border-border rounded-xl overflow-hidden">
          <div className="grid grid-cols-4 border-b border-border">
            <div className="p-4 bg-secondary/30" />
            {compareQuotes.map((q) => (
              <div key={q.id} className="p-4 border-l border-border">
                <p className="text-sm font-bold text-graphite leading-tight">{q.supplier}</p>
                <p className="text-xs text-steel mt-0.5">{q.rfqName}</p>
                <QuoteStatusBadge status={q.status} />
              </div>
            ))}
          </div>
          {compareRows.map((row) => (
            <div key={row.key} className="grid grid-cols-4 border-b border-border last:border-0 hover:bg-secondary/20 transition-colors">
              <div className="px-4 py-3.5 text-xs font-semibold text-steel uppercase tracking-wider bg-secondary/20">{row.label}</div>
              {compareQuotes.map((q) => {
                const val = String(q[row.key]);
                const isBest = bestValues[row.key] === val;
                return (
                  <div key={q.id} className="px-4 py-3.5 border-l border-border flex items-center gap-2">
                    <span className="text-sm text-graphite font-medium">{val}</span>
                    {isBest ? <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 font-semibold">Best</span> : null}
                  </div>
                );
              })}
            </div>
          ))}
          <div className="grid grid-cols-4 border-b border-border last:border-0">
            <div className="px-4 py-3.5 text-xs font-semibold text-steel uppercase tracking-wider bg-secondary/20">Certifications</div>
            {compareQuotes.map((q) => (
              <div key={q.id} className="px-4 py-3.5 border-l border-border flex flex-wrap gap-1">
                {q.certifications.map((c) => (
                  <span key={c} className="text-[10px] px-1.5 py-0.5 rounded-full bg-secondary text-steel border border-border">{c}</span>
                ))}
              </div>
            ))}
          </div>
          <div className="grid grid-cols-4">
            <div className="px-4 py-3.5 text-xs font-semibold text-steel uppercase tracking-wider bg-secondary/20">AI Score</div>
            {compareQuotes.map((q) => {
              const isBest = q.aiScore === Math.max(...compareQuotes.map(x => x.aiScore));
              return (
                <div key={q.id} className="px-4 py-3.5 border-l border-border flex items-center gap-2">
                  <ScoreBadge score={q.aiScore} />
                  {isBest ? <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 font-semibold">Best</span> : null}
                </div>
              );
            })}
          </div>
        </div>
      ) : null}
    </div>
  );
}

// ─── Tab: Suppliers ───────────────────────────────────────────────────────────

function SuppliersTab() {
  const [subTab, setSubTab] = useState<"saved" | "shortlisted">("saved");
  const saved = SUPPLIER_DATA;
  const shortlisted = SUPPLIER_DATA.filter((s) => s.shortlisted);
  const displayed = subTab === "saved" ? saved : shortlisted;

  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-bold text-graphite tracking-tight">Saved Suppliers & Shortlists</h1>

      {/* Sub-tabs */}
      <div className="flex gap-1 border-b border-border">
        {[
          { id: "saved" as const, label: "Saved", count: saved.length },
          { id: "shortlisted" as const, label: "Shortlisted", count: shortlisted.length },
        ].map((t) => (
          <button
            key={t.id}
            onClick={() => setSubTab(t.id)}
            className={cn(
              "px-4 py-2.5 text-sm font-medium border-b-2 -mb-px transition-colors",
              subTab === t.id ? "border-primary text-primary" : "border-transparent text-steel hover:text-graphite"
            )}
          >
            {t.label}
            <span className={cn("ml-2 text-xs px-1.5 py-0.5 rounded-full", subTab === t.id ? "bg-primary/10 text-primary" : "bg-secondary text-steel")}>
              {t.count}
            </span>
          </button>
        ))}
      </div>

      {/* Supplier Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {displayed.map((supplier) => (
          <div key={supplier.id} className={cn("bg-white border rounded-xl p-5 hover:shadow-sm transition-shadow relative", supplier.shortlisted && subTab === "shortlisted" ? "border-emerald-200" : "border-border")}>
            {supplier.shortlisted && subTab === "shortlisted" ? (
              <div className="absolute top-0 left-0 right-0 h-1 bg-emerald-500 rounded-t-xl" />
            ) : null}
            <div className="flex items-start justify-between gap-3 mb-3">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <p className="text-sm font-bold text-graphite">{supplier.name}</p>
                  {supplier.verified ? (
                    <span className="inline-flex items-center gap-1 text-[10px] px-1.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 font-semibold">
                      <CheckCircle2 className="h-2.5 w-2.5" />Verified
                    </span>
                  ) : (
                    <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-secondary text-steel border border-border font-medium">Unverified</span>
                  )}
                </div>
                <div className="flex items-center gap-1 mt-0.5 text-xs text-steel">
                  <MapPin className="h-3 w-3" />{supplier.location}
                </div>
              </div>
              <ScoreBadge score={supplier.score} />
            </div>
            <div className="flex flex-wrap gap-1.5 mb-3">
              {supplier.categories.map((cat) => (
                <span key={cat} className="text-[11px] px-2 py-0.5 rounded-full bg-secondary text-steel border border-border">{cat}</span>
              ))}
            </div>
            <p className="text-[11px] text-steel/60 mb-3">Last contacted: {supplier.lastContacted}</p>
            <div className="flex gap-2 flex-wrap">
              {subTab === "shortlisted" ? (
                <Button size="sm" variant="outline" className="h-7 text-xs border-red-200 text-red-600 hover:bg-red-50 flex-1">
                  <X className="h-3 w-3 mr-1" />Remove from Shortlist
                </Button>
              ) : (
                <Button size="sm" variant="outline" className="h-7 text-xs border-border flex-1">
                  <Star className="h-3 w-3 mr-1" />Add to Shortlist
                </Button>
              )}
              <Button size="sm" variant="ghost" className="h-7 text-xs text-steel">
                <MessageSquare className="h-3 w-3 mr-1" />Message
              </Button>
              <Button size="sm" variant="ghost" className="h-7 text-xs text-steel">
                <FileText className="h-3 w-3 mr-1" />Request Quote
              </Button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── Tab: Products ────────────────────────────────────────────────────────────

function ProductsTab() {
  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-bold text-graphite tracking-tight">Saved Products & Equipment</h1>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {PRODUCT_DATA.map((product) => (
          <div key={product.id} className="bg-white border border-border rounded-xl p-5 hover:shadow-sm transition-shadow flex flex-col">
            <div className="flex items-start justify-between gap-2 mb-3">
              <div className="flex-1 min-w-0">
                <p className="text-sm font-bold text-graphite leading-tight">{product.name}</p>
                <p className="text-xs text-steel mt-0.5">{product.supplier}</p>
              </div>
              <span className={cn(
                "flex-shrink-0 text-[10px] px-2 py-0.5 rounded-full font-semibold border",
                product.category === "Equipment"
                  ? "bg-violet-50 text-violet-700 border-violet-200"
                  : "bg-blue-50 text-blue-700 border-blue-200"
              )}>
                {product.category}
              </span>
            </div>

            <div className="space-y-1.5 mb-4 flex-1">
              <div className="flex items-center gap-2 text-xs text-steel">
                <Clock className="h-3.5 w-3.5 flex-shrink-0 text-steel/60" />
                Lead time: {product.leadTime}
              </div>
              <div className="flex items-center gap-2 text-xs text-steel">
                <MapPin className="h-3.5 w-3.5 flex-shrink-0 text-steel/60" />
                {product.location}
              </div>
              <div className="flex items-center gap-2 text-xs">
                <DollarSign className="h-3.5 w-3.5 flex-shrink-0 text-steel/60" />
                <span className="font-semibold text-graphite">{product.priceRange}</span>
              </div>
            </div>

            <p className="text-[11px] text-steel/50 mb-3">Saved {product.savedAt}</p>

            <div className="flex gap-1.5 flex-wrap">
              <Button size="sm" className="h-7 text-xs flex-1">
                <FileText className="h-3 w-3 mr-1" />Request Quote
              </Button>
              <Button size="sm" variant="outline" className="h-7 text-xs border-border">
                <LayoutGrid className="h-3 w-3" />
              </Button>
              <Button size="sm" variant="outline" className="h-7 text-xs border-border">
                <MessageSquare className="h-3 w-3" />
              </Button>
              <Button size="sm" variant="ghost" className="h-7 text-xs text-red-500 hover:bg-red-50 px-2">
                <Trash2 className="h-3.5 w-3.5" />
              </Button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── Tab: Messages ────────────────────────────────────────────────────────────

function MessagesTab() {
  const [activeConvo, setActiveConvo] = useState<string>("m1");
  const [messageText, setMessageText] = useState<string>("");
  const active = MESSAGE_DATA.find((m) => m.id === activeConvo);

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold text-graphite tracking-tight">Supplier Communication</h1>

      <div className="bg-white border border-border rounded-xl overflow-hidden flex flex-col md:flex-row" style={{ minHeight: "520px" }}>
        {/* Conversation list */}
        <div className="w-full md:w-[280px] border-b md:border-b-0 md:border-r border-border flex-shrink-0">
          <div className="px-4 py-3 border-b border-border bg-secondary/20">
            <p className="text-xs font-semibold text-steel uppercase tracking-wider">Conversations</p>
          </div>
          <div className="divide-y divide-border">
            {MESSAGE_DATA.map((msg) => (
              <button
                key={msg.id}
                onClick={() => setActiveConvo(msg.id)}
                className={cn(
                  "w-full flex items-start gap-3 px-4 py-3.5 text-left transition-colors hover:bg-secondary/40",
                  activeConvo === msg.id ? "bg-primary/5 border-r-2 border-r-primary" : ""
                )}
              >
                <div className={cn("flex-shrink-0 w-9 h-9 rounded-full flex items-center justify-center text-white text-xs font-bold", msg.avatarColor)}>
                  {msg.initials}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-semibold text-graphite truncate">{msg.supplier}</p>
                    <span className="text-[10px] text-steel/60 flex-shrink-0">{msg.timestamp}</span>
                  </div>
                  <p className="text-xs text-steel truncate mt-0.5">{msg.preview}</p>
                </div>
                {msg.unread > 0 ? (
                  <span className="flex-shrink-0 w-4 h-4 rounded-full bg-red-500 text-white text-[9px] font-bold flex items-center justify-center mt-0.5">
                    {msg.unread}
                  </span>
                ) : null}
              </button>
            ))}
          </div>
        </div>

        {/* Chat panel */}
        <div className="flex-1 flex flex-col min-w-0">
          {active ? (
            <>
              <div className="px-5 py-3.5 border-b border-border flex items-center gap-3 bg-secondary/10">
                <div className={cn("w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold flex-shrink-0", active.avatarColor)}>
                  {active.initials}
                </div>
                <div>
                  <p className="text-sm font-bold text-graphite">{active.supplier}</p>
                  <p className="text-[11px] text-steel">Active conversation · RE: RFQ-2024-001</p>
                </div>
              </div>

              <div className="flex-1 p-5 space-y-4 overflow-y-auto">
                {CHAT_MESSAGES.map((msg) => {
                  if (msg.type === "system") {
                    return (
                      <div key={msg.id} className="flex items-center justify-center">
                        <span className="text-xs text-steel/60 bg-secondary px-3 py-1 rounded-full border border-border">{msg.text}</span>
                      </div>
                    );
                  }
                  if (msg.type === "buyer") {
                    return (
                      <div key={msg.id} className="flex justify-end">
                        <div className="max-w-[80%] bg-primary text-white rounded-2xl rounded-br-sm px-4 py-2.5">
                          <p className="text-sm leading-relaxed">{msg.text}</p>
                        </div>
                      </div>
                    );
                  }
                  return (
                    <div key={msg.id} className="flex justify-start gap-2">
                      <div className={cn("w-7 h-7 rounded-full flex-shrink-0 flex items-center justify-center text-white text-[10px] font-bold mt-0.5", active.avatarColor)}>
                        {active.initials}
                      </div>
                      <div className="max-w-[80%]">
                        <div className={cn("bg-secondary border border-border rounded-2xl rounded-bl-sm px-4 py-2.5", msg.isUnread ? "border-blue-200 bg-blue-50" : "")}>
                          <p className="text-sm text-graphite leading-relaxed">{msg.text}</p>
                        </div>
                        {msg.isUnread ? (
                          <span className="inline-block mt-1 text-[10px] px-2 py-0.5 bg-blue-100 text-blue-700 rounded-full font-semibold">New</span>
                        ) : null}
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="p-4 border-t border-border">
                <div className="flex gap-2 items-end">
                  <textarea
                    value={messageText}
                    onChange={(e) => setMessageText(e.target.value)}
                    placeholder="Type your message..."
                    rows={2}
                    className="flex-1 resize-none rounded-xl border border-border bg-secondary/30 px-4 py-2.5 text-sm text-graphite placeholder:text-steel/50 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary/30 transition-all"
                  />
                  <Button size="sm" className="h-10 px-4 flex-shrink-0">
                    <Send className="h-4 w-4 mr-1.5" />
                    Send
                  </Button>
                </div>
              </div>
            </>
          ) : null}
        </div>
      </div>
    </div>
  );
}

// ─── Tab: Recommendations ─────────────────────────────────────────────────────

function RecommendationsTab() {
  const recs = [
    {
      type: "Best Match",
      typeBg: "bg-emerald-50 text-emerald-700 border-emerald-200",
      typeIcon: Star,
      title: "Apex CNC for RFQ-2024-001",
      reason: "94% compatibility score. Available capacity. ISO 9001 + AS9100 certified. Recommend immediate quote request.",
      action: "Request Quote",
    },
    {
      type: "Alert",
      typeBg: "bg-red-50 text-red-700 border-red-200",
      typeIcon: AlertCircle,
      title: "RFQ-2024-003 follow-up needed",
      reason: "2 of 4 suppliers haven't responded in 48 hours. Risk of delay. Send follow-up to maintain timeline.",
      action: "Send Follow-Up",
    },
    {
      type: "Cost Saving",
      typeBg: "bg-amber-50 text-amber-700 border-amber-200",
      typeIcon: TrendingUp,
      title: "Bulk order opportunity",
      reason: "Combining RFQ-2024-001 and RFQ-2024-002 with Midwest Metal could save ~12% on total cost.",
      action: "View Analysis",
    },
  ];

  const alternatives = [
    { name: "Ohio Precision Parts", category: "CNC Machining", score: 89 },
    { name: "Keystone Metal Works", category: "Sheet Metal", score: 85 },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-graphite tracking-tight">AI Copilot Recommendations</h1>
        <p className="text-sm text-steel mt-1">Powered by Makiba AI — updated based on your RFQs and supplier activity</p>
      </div>

      {/* Active Recommendations */}
      <div>
        <div className="flex items-center gap-2 mb-3">
          <Sparkles className="h-4 w-4 text-primary" />
          <h2 className="text-sm font-semibold text-graphite">Active Recommendations</h2>
          <span className="text-[10px] px-2 py-0.5 rounded-full bg-primary/10 text-primary font-semibold">3</span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {recs.map((rec, idx) => {
            const TypeIcon = rec.typeIcon;
            return (
              <div key={idx} className="bg-white border border-border rounded-xl p-5 flex flex-col hover:shadow-sm transition-shadow">
                <div className="flex items-center justify-between mb-3">
                  <span className={cn("inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border", rec.typeBg)}>
                    <TypeIcon className="h-3 w-3" />
                    {rec.type}
                  </span>
                </div>
                <p className="text-sm font-bold text-graphite leading-tight mb-2">{rec.title}</p>
                <p className="text-xs text-steel leading-relaxed flex-1 mb-4">{rec.reason}</p>
                <div className="flex items-center justify-between gap-2 mt-auto">
                  <Button size="sm" className="h-8 text-xs flex-1">
                    {rec.action}
                    <ArrowRight className="h-3 w-3 ml-1.5" />
                  </Button>
                  <button className="text-xs text-steel/60 hover:text-steel transition-colors flex-shrink-0">
                    Dismiss
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Alternative Suppliers */}
      <div>
        <div className="flex items-center gap-2 mb-3">
          <Users className="h-4 w-4 text-steel" />
          <h2 className="text-sm font-semibold text-graphite">Alternative Suppliers</h2>
        </div>
        <p className="text-xs text-steel mb-3">AI-identified alternatives not in your current shortlist</p>
        <div className="flex flex-wrap gap-3">
          {alternatives.map((alt) => (
            <div key={alt.name} className="inline-flex items-center gap-3 bg-white border border-border rounded-xl px-4 py-3 hover:shadow-sm transition-shadow">
              <div>
                <p className="text-sm font-semibold text-graphite">{alt.name}</p>
                <p className="text-xs text-steel">{alt.category}</p>
              </div>
              <ScoreBadge score={alt.score} />
              <Button size="sm" variant="outline" className="h-7 text-xs border-border ml-1">
                <Plus className="h-3 w-3 mr-1" />Add to Sourcing
              </Button>
            </div>
          ))}
        </div>
      </div>

      {/* Open AI Copilot CTA */}
      <div className="bg-graphite rounded-xl p-6 flex flex-col sm:flex-row items-start sm:items-center gap-5">
        <div className="flex-shrink-0">
          <div className="w-12 h-12 rounded-xl bg-white/10 flex items-center justify-center">
            <Brain className="h-6 w-6 text-white" />
          </div>
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-base font-bold text-white leading-tight">Need a deeper procurement analysis?</p>
          <p className="text-sm text-white/60 mt-1 leading-relaxed">Open AI Procurement Copilot for full supplier comparison and price prediction.</p>
        </div>
        <Button asChild size="sm" variant="secondary" className="bg-white text-graphite hover:bg-white/90 flex-shrink-0">
          <Link to="/copilot">
            Open AI Copilot
            <ArrowRight className="h-4 w-4 ml-1.5" />
          </Link>
        </Button>
      </div>
    </div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function BuyerWorkspace() {
  const [activeTab, setActiveTab] = useState<TabId>("overview");

  return (
    <Layout hideSearch>
      <div className="min-h-screen bg-[#F8F8F8] flex flex-col">
        <MobileTabs activeTab={activeTab} onTabChange={setActiveTab} />

        <div className="flex flex-1 overflow-hidden">
          <Sidebar activeTab={activeTab} onTabChange={setActiveTab} />

          <main className="flex-1 overflow-y-auto">
            <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
              {activeTab === "overview" ? <OverviewTab /> : null}
              {activeTab === "rfq" ? <RFQTab /> : null}
              {activeTab === "quotes" ? <QuotesTab /> : null}
              {activeTab === "suppliers" ? <SuppliersTab /> : null}
              {activeTab === "products" ? <ProductsTab /> : null}
              {activeTab === "messages" ? <MessagesTab /> : null}
              {activeTab === "recommendations" ? <RecommendationsTab /> : null}
            </div>
          </main>
        </div>
      </div>
    </Layout>
  );
}
