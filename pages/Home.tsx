import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Shield,
  MapPin,
  FileText,
  ArrowRight,
  Cog,
  Layers,
  Cpu,
  Box,
  Wrench,
  Package,
  Factory,
  Settings,
  Sparkles,
  Search,
  Brain,
  BarChart3,
  DollarSign,
  Star,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Layout } from "@/components/layout/Layout";
import { siteContent, categories } from "@/data/listings";
import { cn } from "@/lib/utils";

const iconMap: Record<string, React.ElementType> = {
  Shield,
  MapPin,
  FileText,
  Cog,
  Layers,
  Cpu,
  Box,
  Wrench,
  Package,
};

function HeroSection() {
  const navigate = useNavigate();
  const [query, setQuery] = useState<string>("");
  const [exampleIndex, setExampleIndex] = useState<number>(0);
  const [isFocused, setIsFocused] = useState<boolean>(false);

  const EXAMPLES = [
    "500 CNC aluminum housings ±0.02 tolerance",
    "industrial pumps for water treatment facility",
    "pressure sensors for automation line",
    "custom corrugated boxes for parts shipping",
    "6-axis industrial robot for assembly line",
    "office workstations for factory floor",
    "heat exchanger for chemical processing plant",
    "safety gloves and PPE in bulk",
  ];

  useEffect(() => {
    const interval = setInterval(() => {
      setExampleIndex(i => (i + 1) % EXAMPLES.length);
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = query.trim();
    if (q) navigate(`/search?q=${encodeURIComponent(q)}`);
  };

  return (
    <section className="relative overflow-hidden hero-industrial pt-16 pb-6 md:pt-24 md:pb-8">
      <div className="absolute inset-0 opacity-[0.02] pointer-events-none">
        <div className="absolute inset-0" style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg width='100' height='100' viewBox='0 0 100 100' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M0 100L100 0' stroke='%231e293b' stroke-width='1' fill='none'/%3E%3C/svg%3E")` }} />
      </div>

      <div className="container mx-auto px-8 relative">
        <div className="max-w-3xl mx-auto">

          {/* Badge */}
          <div className="text-center mb-6 opacity-0 animate-fade-in">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/8 border border-primary/20 mb-5">
              <span className="h-2 w-2 rounded-full bg-primary animate-pulse" />
              <span className="text-sm font-semibold text-primary tracking-wide">AI Industrial Search Engine</span>
            </div>
            <h1 className="font-display text-display-lg md:text-[3.5rem] lg:text-[4rem] text-graphite mb-3 leading-[1.08] tracking-tight">
              Describe What You Need.
              <br />
              <span className="text-primary">Makiba AI Finds It.</span>
            </h1>
            <p className="text-base text-steel max-w-lg mx-auto leading-relaxed opacity-0 animate-fade-in [animation-delay:150ms]">
              Connecting buyers with U.S.-based manufacturers, equipment suppliers, and industrial component providers. AI routes every request to the right workflow automatically.
            </p>
          </div>

          {/* US Manufacturing Trust Badge */}
          <div className="flex justify-center mb-4 opacity-0 animate-fade-in [animation-delay:200ms]">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white border border-border/60 shadow-sm">
              <span className="h-2 w-2 rounded-full bg-green-500 flex-shrink-0" />
              <span className="text-[11px] font-semibold text-steel tracking-wide">Supporting U.S.-Based Manufacturers &amp; Industrial Suppliers</span>
            </div>
          </div>

          {/* Search bar — hero element */}
          <div className="opacity-0 animate-fade-in [animation-delay:250ms]">
            <form onSubmit={handleSearch} className="relative">
              <div className={cn(
                "bg-white rounded-2xl shadow-xl border transition-all duration-200",
                isFocused ? "border-primary/50 shadow-2xl shadow-primary/10" : "border-border/60"
              )}>
                <div className="flex items-center gap-3 px-5 py-4">
                  <div className="h-9 w-9 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center flex-shrink-0">
                    <Sparkles className="h-4 w-4 text-primary" />
                  </div>
                  <div className="flex-1">
                    <p className="text-[10px] font-bold text-primary uppercase tracking-widest mb-0.5">AI Industrial Search</p>
                    <input
                      type="text"
                      value={query}
                      onChange={e => setQuery(e.target.value)}
                      onFocus={() => setIsFocused(true)}
                      onBlur={() => setIsFocused(false)}
                      placeholder={!isFocused && !query ? EXAMPLES[exampleIndex] : "Describe what you need to source or manufacture..."}
                      className="w-full text-base text-graphite placeholder:text-steel/40 bg-transparent focus:outline-none"
                    />
                  </div>
                  <Button type="submit" size="lg" className="flex-shrink-0 h-11 px-6 rounded-xl gap-2">
                    <Search className="h-4 w-4" />
                    Search with AI
                  </Button>
                </div>

                {/* Quick example searches */}
                {!query && !isFocused && (
                  <div className="border-t border-border/50 px-5 py-3">
                    <p className="text-[10px] font-semibold text-steel/40 uppercase tracking-widest mb-2.5 text-center">Popular Industrial Searches</p>
                    <div className="grid grid-cols-5 gap-2">
                      {[
                        { label: "CNC machining services", mode: "rfq" },
                        { label: "industrial pumps", mode: "equipment" },
                        { label: "pressure sensors", mode: "components" },
                        { label: "custom corrugated boxes", mode: "components" },
                        { label: "industrial safety gloves", mode: "components" },
                        { label: "office furniture manufacturer", mode: "components" },
                        { label: "aluminum parts manufacturer", mode: "rfq" },
                        { label: "heat exchangers", mode: "equipment" },
                        { label: "custom metal fabrication", mode: "rfq" },
                        { label: "industrial valves", mode: "equipment" },
                      ].map(ex => (
                        <button
                          key={ex.label}
                          type="button"
                          onClick={() => {
                            setQuery(ex.label);
                            navigate(`/search?q=${encodeURIComponent(ex.label)}`);
                          }}
                          className="text-[11px] text-steel bg-secondary hover:bg-primary/8 hover:text-primary px-2 py-1.5 rounded-full transition-colors border border-border/60 hover:border-primary/30 font-medium text-center truncate"
                        >
                          {ex.label}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </form>

            <p className="text-center text-[11px] text-steel/40 mt-2">
              AI automatically routes to Manufacturing RFQ · Equipment Catalog · Components Marketplace
            </p>
          </div>

          {/* Three sourcing modes */}
          <div className="mt-6 grid grid-cols-3 gap-3 opacity-0 animate-fade-in [animation-delay:400ms]">
            <Link to="/rfq" className="group flex flex-col items-center text-center gap-2 px-3 py-4 rounded-xl border border-border bg-white hover:border-primary/30 hover:shadow-sm transition-all">
              <div className="h-9 w-9 rounded-lg bg-blue-50 border border-blue-200 flex items-center justify-center">
                <Cog className="h-5 w-5 text-blue-600" />
              </div>
              <div>
                <p className="text-xs font-semibold text-graphite">Custom Manufacturing</p>
                <p className="text-[10px] text-steel mt-0.5">AI RFQ workflow</p>
              </div>
            </Link>
            <Link to="/equipment" className="group flex flex-col items-center text-center gap-2 px-3 py-4 rounded-xl border border-border bg-white hover:border-orange-300 hover:shadow-sm transition-all">
              <div className="h-9 w-9 rounded-lg bg-orange-50 border border-orange-200 flex items-center justify-center">
                <Factory className="h-5 w-5 text-orange-600" />
              </div>
              <div>
                <p className="text-xs font-semibold text-graphite">Industrial Equipment</p>
                <p className="text-[10px] text-steel mt-0.5">Browse catalog</p>
              </div>
            </Link>
            <Link to="/components" className="group flex flex-col items-center text-center gap-2 px-3 py-4 rounded-xl border border-border bg-white hover:border-slate-400 hover:shadow-sm transition-all">
              <div className="h-9 w-9 rounded-lg bg-slate-100 border border-slate-200 flex items-center justify-center">
                <Settings className="h-5 w-5 text-slate-600" />
              </div>
              <div>
                <p className="text-xs font-semibold text-graphite">Industrial Components</p>
                <p className="text-[10px] text-steel mt-0.5">Supplier marketplace</p>
              </div>
            </Link>
          </div>

        </div>
      </div>

      <div className="absolute bottom-0 left-0 right-0 h-16 bg-gradient-to-t from-background to-transparent" />
    </section>
  );
}

function HowItWorksSection() {
  const steps = [
    {
      number: "01",
      title: "Describe Your Part",
      description:
        "Tell Makiba what you need to manufacture. Describe materials, quantity, tolerances, and timeline in plain language.",
      icon: FileText,
    },
    {
      number: "02",
      title: "AI Structures the RFQ",
      description:
        "Our AI parses your input, structures a complete RFQ, predicts pricing, and identifies the best-matched suppliers.",
      icon: Layers,
    },
    {
      number: "03",
      title: "Quotes Delivered",
      description:
        "Top manufacturers receive your structured RFQ and submit competitive quotes and lead times.",
      icon: ArrowRight,
    },
  ];

  return (
    <section className="py-20 bg-white border-b border-border">
      <div className="container mx-auto px-8">
        <div className="text-center mb-16">
          <p className="text-xs font-semibold text-primary uppercase tracking-widest mb-3">
            The Process
          </p>
          <h2 className="font-display text-display-sm md:text-display-md text-graphite mb-4">
            How AI Sourcing Works
          </h2>
          <p className="text-steel max-w-xl mx-auto">
            From sourcing request to supplier quotes in three steps.
          </p>
          <p className="text-sm text-steel/70 max-w-xl mx-auto mt-2">
            Makiba AI detects what you need and routes to the right workflow automatically.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-px bg-border rounded-xl overflow-hidden">
          {steps.map((step, index) => {
            const Icon = step.icon;
            return (
              <div
                key={step.number}
                className="bg-white p-8 flex flex-col gap-5 opacity-0 animate-fade-in"
                style={{ animationDelay: `${index * 100}ms` }}
              >
                <div className="flex items-start justify-between">
                  <div className="h-11 w-11 rounded-lg bg-secondary border border-border flex items-center justify-center">
                    <Icon className="h-5 w-5 text-graphite" />
                  </div>
                  <span className="font-display text-4xl font-bold text-border select-none">
                    {step.number}
                  </span>
                </div>
                <div>
                  <h3 className="font-display text-lg font-semibold text-graphite mb-2">
                    {step.title}
                  </h3>
                  <p className="text-steel text-sm leading-relaxed">
                    {step.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function WhyMakibaSection() {
  const benefits = [
    {
      icon: MapPin,
      title: "U.S.-Based Manufacturing Network",
      description:
        "Work with verified suppliers located across the United States. No overseas coordination or import delays.",
    },
    {
      icon: Cpu,
      title: "AI-Powered Supplier Matching",
      description:
        "Our system identifies the most compatible manufacturers based on capabilities, certifications, and lead times.",
    },
    {
      icon: FileText,
      title: "Fast RFQ Response",
      description:
        "Receive supplier responses and quotes quickly through a streamlined, structured sourcing workflow.",
    },
    {
      icon: Shield,
      title: "Secure Procurement Process",
      description:
        "Manage sourcing requests, supplier matches, and quotes in one centralized and auditable platform.",
    },
  ];

  return (
    <section className="py-20 bg-[#f8f9fb] border-b border-border">
      <div className="container mx-auto px-8">
        <div className="text-center mb-16">
          <p className="text-xs font-semibold text-primary uppercase tracking-widest mb-3">
            Platform Benefits
          </p>
          <h2 className="font-display text-display-sm md:text-display-md text-graphite mb-4">
            Why Companies Use Makiba
          </h2>
          <p className="text-steel max-w-xl mx-auto">
            Built for industrial procurement teams who need reliable U.S. supply partners.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {benefits.map((b, index) => {
            const Icon = b.icon;
            return (
              <div
                key={b.title}
                className="bg-white border border-border rounded-xl p-6 flex flex-col gap-4 opacity-0 animate-fade-in"
                style={{ animationDelay: `${index * 80}ms` }}
              >
                <div className="h-10 w-10 rounded-lg bg-secondary border border-border flex items-center justify-center">
                  <Icon className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <h3 className="font-display text-base font-semibold text-graphite mb-1.5">
                    {b.title}
                  </h3>
                  <p className="text-sm text-steel leading-relaxed">
                    {b.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function NetworkStatsSection() {
  const stats = [
    { value: "120+", label: "Manufacturing Suppliers", sub: "Verified & Active" },
    { value: "15", label: "States Covered", sub: "Across the U.S." },
    { value: "8", label: "Manufacturing Categories", sub: "CNC · Sheet Metal · Electronics · More" },
    { value: "1,000+", label: "Capabilities Listed", sub: "Matched by AI" },
  ];

  const suppliers = [
    "Apex CNC Technologies",
    "Midwest Metal Fabricators",
    "Pacific Electronics Assembly",
    "AeroStructures Precision",
    "National Enclosure Group",
    "MedTech Precision Mfg.",
  ];

  return (
    <section className="py-20 bg-graphite text-white">
      <div className="container mx-auto px-8">
        <div className="text-center mb-16">
          <p className="text-xs font-semibold text-primary uppercase tracking-widest mb-3">
            Network
          </p>
          <h2 className="font-display text-display-sm md:text-display-md mb-4">
            Growing U.S. Manufacturing Network
          </h2>
          <p className="text-white/60 max-w-xl mx-auto">
            Makiba connects industrial buyers with a curated network of verified domestic suppliers.
          </p>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-px bg-white/10 rounded-xl overflow-hidden mb-16">
          {stats.map((stat, index) => (
            <div
              key={stat.label}
              className="bg-graphite px-8 py-10 text-center opacity-0 animate-fade-in"
              style={{ animationDelay: `${index * 80}ms` }}
            >
              <div className="font-display text-4xl md:text-5xl font-bold text-white mb-2">
                {stat.value}
              </div>
              <div className="text-sm font-semibold text-white/80 mb-1">{stat.label}</div>
              <div className="text-xs text-white/40">{stat.sub}</div>
            </div>
          ))}
        </div>

        <div className="border-t border-white/10 pt-10">
          <p className="text-xs text-white/40 uppercase tracking-widest text-center mb-6">
            Sample suppliers in the network
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            {suppliers.map((name) => (
              <div
                key={name}
                className="px-4 py-2 rounded-lg bg-white/5 border border-white/10 text-sm text-white/60 font-medium"
              >
                {name}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function IndustriesSection() {
  return (
    // py-16 = 64px (8pt system)
    <section className="py-16 bg-surface-elevated">
      <div className="container mx-auto px-8">
        <div className="text-center mb-12">
          <h2 className="font-display text-display-sm md:text-display-md text-graphite mb-4">
            Industries Served
          </h2>
          <p className="text-steel max-w-2xl mx-auto">
            From aerospace to automotive, we connect buyers with verified U.S.
            suppliers
          </p>
        </div>

        {/* gap-4 = 16px */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {siteContent.industries.map((industry, index) => (
            <div
              key={industry}
              className="bg-white border border-border rounded-lg p-4 text-center opacity-0 animate-fade-in card-hover"
              style={{ animationDelay: `${index * 75}ms` }}
            >
              <p className="font-medium text-sm text-graphite">{industry}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function CategoriesPreviewSection() {
  return (
    // py-16 = 64px (8pt system)
    <section className="py-16 bg-secondary">
      <div className="container mx-auto px-8">
        <div className="text-center mb-12">
          <h2 className="font-display text-display-sm md:text-display-md text-graphite mb-4">
            Browse Categories
          </h2>
          <p className="text-steel max-w-2xl mx-auto">
            Explore our curated marketplace of U.S. manufacturing capabilities
          </p>
        </div>

        {/* gap-6 = 24px, mb-8 = 32px */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
          {categories.map((category, index) => {
            const Icon = iconMap[category.icon] || Cog;
            return (
              <Link
                key={category.id}
                to={`/marketplace?category=${category.id}`}
                className="group opacity-0 animate-fade-in"
                style={{ animationDelay: `${index * 75}ms` }}
              >
                <Card className="h-full card-hover border-border bg-white">
                  {/* p-4 = 16px */}
                  <CardContent className="p-4">
                    {/* gap-4 = 16px */}
                    <div className="flex items-start gap-4">
                      {/* h-10 w-10 = 40px */}
                      <div className="h-10 w-10 rounded-lg bg-secondary border border-border flex items-center justify-center flex-shrink-0 group-hover:bg-primary group-hover:border-primary transition-colors">
                        <Icon className="h-5 w-5 text-graphite group-hover:text-white transition-colors" />
                      </div>
                      <div>
                        <h3 className="font-display font-semibold text-graphite mb-1 group-hover:text-primary transition-colors">
                          {category.name}
                        </h3>
                        <p className="text-sm text-steel line-clamp-2">
                          {category.description}
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            );
          })}
        </div>

        <div className="text-center">
          <Button asChild variant="outline" className="bg-white border-border hover:bg-white hover:border-primary h-12 px-6">
            <Link to="/marketplace">
              View All Listings
              <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </Button>
        </div>
      </div>
    </section>
  );
}

function FinalCTASection() {
  return (
    // py-16 = 64px (8pt system)
    <section className="py-16 makiba-gradient text-white">
      <div className="container mx-auto px-8">
        <div className="max-w-3xl mx-auto text-center">
          <h2 className="font-display text-display-sm md:text-display-md mb-6">
            Source Smarter with AI
          </h2>
          {/* mb-8 = 32px */}
          <p className="text-lg text-white/80 mb-8 max-w-xl mx-auto">
            Let Makiba's AI handle the complexity of manufacturing sourcing. Get competitive quotes from verified U.S. suppliers.
          </p>
          {/* gap-4 = 16px */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button
              size="lg"
              variant="secondary"
              asChild
              className="bg-white text-primary hover:bg-white/90 h-12 px-8"
            >
              <Link to="/rfq">
                Request a Quote
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
            <Button
              size="lg"
              variant="outline"
              asChild
              className="border-white/30 text-white hover:bg-white/10 h-12 px-8"
            >
              <Link to="/marketplace">Browse Marketplace</Link>
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}

function CopilotSection() {
  const navigate = useNavigate();
  const [input, setInput] = useState<string>("");

  const PROMPTS = [
    "I need 500 aluminum CNC enclosures in 3 weeks",
    "I need a cable fault locator for 15kV underground cables",
    "I need industrial pressure sensors for automation",
  ];

  return (
    <section className="py-20 bg-graphite text-white">
      <div className="container mx-auto px-8">
        <div className="max-w-4xl mx-auto">
          <div className="grid lg:grid-cols-[1fr_380px] gap-12 items-start">

            {/* Left: description */}
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary/20 border border-primary/30 mb-5">
                <Brain className="h-3.5 w-3.5 text-primary" />
                <span className="text-xs font-bold text-primary uppercase tracking-wider">AI Procurement Copilot</span>
              </div>
              <h2 className="font-display text-display-sm md:text-display-md mb-4 leading-tight">
                More than search.<br />
                <span className="text-primary">A procurement AI.</span>
              </h2>
              <p className="text-white/60 text-base leading-relaxed mb-6 max-w-lg">
                Makiba Copilot understands your industrial requirements, compares suppliers, predicts pricing, and recommends the best sourcing decision.
              </p>
              <div className="space-y-3">
                {[
                  { icon: Layers, label: "Builds structured procurement summary" },
                  { icon: BarChart3, label: "Compares suppliers with compatibility scores" },
                  { icon: DollarSign, label: "Predicts price ranges with AI" },
                  { icon: Star, label: "Recommends best supplier and sourcing path" },
                ].map(item => {
                  const Icon = item.icon;
                  return (
                    <div key={item.label} className="flex items-center gap-3">
                      <div className="h-7 w-7 rounded-lg bg-white/8 border border-white/10 flex items-center justify-center flex-shrink-0">
                        <Icon className="h-3.5 w-3.5 text-primary" />
                      </div>
                      <span className="text-sm text-white/70">{item.label}</span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Right: input */}
            <div className="bg-white/5 border border-white/10 rounded-2xl p-5">
              <div className="flex items-center gap-2 mb-4">
                <Brain className="h-4 w-4 text-primary" />
                <span className="text-xs font-bold text-primary uppercase tracking-widest">Try Copilot</span>
              </div>
              <textarea
                value={input}
                onChange={e => setInput(e.target.value)}
                placeholder="Describe your sourcing need..."
                className="w-full min-h-[100px] resize-none bg-white/8 border border-white/15 rounded-xl px-4 py-3 text-sm text-white placeholder:text-white/30 focus:outline-none focus:border-primary/50 mb-3"
              />
              <div className="space-y-1.5 mb-4">
                {PROMPTS.map(p => (
                  <button
                    key={p}
                    onClick={() => setInput(p)}
                    className="w-full text-left text-[11px] text-white/40 hover:text-white/70 hover:bg-white/5 px-3 py-2 rounded-lg transition-colors"
                  >
                    <span className="text-primary/60 mr-1.5">→</span>
                    {p}
                  </button>
                ))}
              </div>
              <Button
                onClick={() => { if (input.trim()) navigate(`/copilot?q=${encodeURIComponent(input.trim())}`); }}
                disabled={!input.trim()}
                className="w-full gap-2"
              >
                <Brain className="h-4 w-4" />
                Run Procurement Copilot
              </Button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default function Home() {
  return (
    <Layout hideSearch>
      <HeroSection />
      <HowItWorksSection />
      <CopilotSection />
      <WhyMakibaSection />
      <NetworkStatsSection />
      <CategoriesPreviewSection />
      <IndustriesSection />
      <FinalCTASection />
    </Layout>
  );
}
