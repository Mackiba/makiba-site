import React, { useState } from "react";
import { Layout } from "@/components/layout/Layout";
import { Link } from "react-router-dom";
import { industrialCategories } from "@/data/listings";
import { ChevronRight, Cog, Factory, Zap, Settings, Cpu, Gauge, Layers, Wrench, Armchair, Package, Hammer } from "lucide-react";
import { cn } from "@/lib/utils";

// Map icon string names to components
const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
  Cog, Factory, Zap, Settings, Cpu, Gauge, Layers, Wrench, Armchair, Package, Hammer,
};

const modeConfig = {
  rfq: { label: "Custom RFQ", href: "/rfq", description: "Submit RFQ → AI matches suppliers", color: "bg-blue-600" },
  equipment: { label: "Equipment Catalog", href: "/equipment", description: "Browse & request quote", color: "bg-orange-500" },
  components: { label: "Components Marketplace", href: "/components", description: "Find suppliers & get quotes", color: "bg-slate-600" },
};

type FilterMode = "all" | "rfq" | "equipment" | "components";

const filterButtons: { id: FilterMode; label: string }[] = [
  { id: "all", label: "All Categories" },
  { id: "rfq", label: "Manufacturing" },
  { id: "equipment", label: "Equipment" },
  { id: "components", label: "Components & Supplies" },
];

export default function BrowseCategories() {
  const [activeFilter, setActiveFilter] = useState<FilterMode>("all");

  const filtered = activeFilter === "all"
    ? industrialCategories
    : industrialCategories.filter(cat => cat.mode === activeFilter);

  return (
    <Layout hideSearch>
      <div className="bg-white border-b border-border">
        <div className="container mx-auto px-8 py-10">
          <h1 className="font-display text-display-md text-graphite mb-2">Browse Industrial Categories</h1>
          <p className="text-steel max-w-2xl">
            Explore all industrial categories across manufacturing, equipment, and components. Select a category to start sourcing with AI.
          </p>

          <div className="flex flex-wrap gap-3 mt-6">
            {Object.entries(modeConfig).map(([mode, cfg]) => (
              <div key={mode} className="flex items-center gap-2 text-sm text-steel">
                <span className={cn("h-2.5 w-2.5 rounded-full", cfg.color)} />
                {cfg.label}
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="container mx-auto px-8 py-8">
        {/* Filter Bar */}
        <div className="flex flex-wrap gap-2 mb-8">
          {filterButtons.map(btn => (
            <button
              key={btn.id}
              onClick={() => setActiveFilter(btn.id)}
              className={cn(
                "px-4 py-2 rounded-full text-sm font-medium transition-all border",
                activeFilter === btn.id
                  ? "bg-primary text-white border-primary shadow-sm"
                  : "bg-white text-steel border-border hover:border-primary/40 hover:text-graphite"
              )}
            >
              {btn.label}
              <span className={cn(
                "ml-2 text-[10px] font-semibold px-1.5 py-0.5 rounded-full",
                activeFilter === btn.id ? "bg-white/20 text-white" : "bg-secondary text-steel"
              )}>
                {btn.id === "all"
                  ? industrialCategories.length
                  : industrialCategories.filter(c => c.mode === btn.id).length}
              </span>
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map(cat => {
            const Icon = iconMap[cat.icon] ?? Cog;
            const mode = modeConfig[cat.mode];

            return (
              <Link
                key={cat.id}
                to={mode.href}
                className="group bg-white border border-border rounded-xl p-6 hover:border-primary/30 hover:shadow-md transition-all flex flex-col"
              >
                <div className="flex items-start justify-between mb-4">
                  <div className={cn("h-12 w-12 rounded-xl flex items-center justify-center border", cat.bgColor, cat.borderColor)}>
                    <Icon className={cn("h-6 w-6", cat.color)} />
                  </div>
                  <span className={cn(
                    "text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full",
                    cat.mode === "rfq" ? "bg-blue-50 text-blue-700 border border-blue-200" :
                    cat.mode === "equipment" ? "bg-orange-50 text-orange-700 border border-orange-200" :
                    "bg-slate-100 text-slate-700 border border-slate-200"
                  )}>
                    {mode.label}
                  </span>
                </div>

                <h3 className="font-semibold text-graphite text-base mb-1 group-hover:text-primary transition-colors">{cat.name}</h3>
                <p className="text-sm text-steel mb-4 leading-relaxed">{cat.description}</p>

                <div className="flex flex-wrap gap-1.5 mb-4">
                  {cat.subcategories.slice(0, 4).map(sub => (
                    <span key={sub} className="text-[10px] text-steel bg-secondary px-2 py-1 rounded-md">{sub}</span>
                  ))}
                  {cat.subcategories.length > 4 ? (
                    <span className="text-[10px] text-steel/60 px-2 py-1">+{cat.subcategories.length - 4} more</span>
                  ) : null}
                </div>

                <div className="mt-auto flex items-center gap-1.5 text-sm font-medium text-primary">
                  {mode.description}
                  <ChevronRight className="h-4 w-4 group-hover:translate-x-0.5 transition-transform" />
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </Layout>
  );
}
