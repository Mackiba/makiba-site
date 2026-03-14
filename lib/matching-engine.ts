// Makiba AI Supplier Matching Engine v2
// Rule-based compatibility scoring. Designed to be replaced/augmented with ML in future.

import { detectSourcingMode } from "@/data/search-knowledge";

// ──────────────────────────────────────────────
// Supplier Registry
// ──────────────────────────────────────────────

export interface SupplierProfile {
  id: string;
  name: string;
  location: string;
  state: string;
  region: "Northeast" | "Southeast" | "Midwest" | "Southwest" | "West Coast" | "Pacific Northwest";
  categories: string[];          // e.g. ["Custom Manufacturing", "CNC Machining"]
  capabilities: string[];        // e.g. ["5-Axis CNC", "Swiss CNC", "Titanium"]
  materials: string[];           // e.g. ["6061 Aluminum", "316L SS", "Titanium"]
  processes: string[];           // e.g. ["CNC Milling", "CNC Turning", "Anodizing"]
  certifications: string[];      // e.g. ["ISO 9001", "AS9100", "ITAR"]
  moq: number;                   // minimum order quantity (units)
  typicalLeadTimeDays: number;   // typical lead time in business days
  availability: "available" | "limited" | "booked" | "custom";
  responseRate: number;          // 0–100
  verificationStatus: "unverified" | "verified" | "preferred";
  pastPerformanceScore: number;  // 0–100 (mocked)
  industries: string[];
}

export const SUPPLIER_REGISTRY: SupplierProfile[] = [
  {
    id: "s-apex-cnc",
    name: "Apex CNC Technologies",
    location: "Cleveland, OH",
    state: "OH",
    region: "Midwest",
    categories: ["Custom Manufacturing", "CNC Machining", "Aerospace Parts"],
    capabilities: ["5-Axis CNC", "Swiss CNC", "CNC Milling", "CNC Turning", "Precision Machining", "First Article Inspection", "PPAP"],
    materials: ["6061 Aluminum", "7075 Aluminum", "316L Stainless Steel", "Titanium Ti-6Al-4V", "Inconel 718", "PEEK"],
    processes: ["CNC Milling", "CNC Turning", "Swiss Turning", "Anodizing", "Passivation"],
    certifications: ["ISO 9001", "AS9100", "ITAR", "NADCAP"],
    moq: 5,
    typicalLeadTimeDays: 14,
    availability: "available",
    responseRate: 96,
    verificationStatus: "preferred",
    pastPerformanceScore: 94,
    industries: ["Aerospace & Defense", "Medical Devices", "Industrial"],
  },
  {
    id: "s-precision-dynamics",
    name: "Precision Dynamics LLC",
    location: "Detroit, MI",
    state: "MI",
    region: "Midwest",
    categories: ["Custom Manufacturing", "CNC Machining"],
    capabilities: ["CNC Milling", "CNC Turning", "Multi-Axis Machining", "Jig Boring"],
    materials: ["6061 Aluminum", "4140 Steel", "316L Stainless Steel", "Brass"],
    processes: ["CNC Milling", "CNC Turning", "Heat Treatment", "Powder Coating"],
    certifications: ["ISO 9001", "AS9100"],
    moq: 10,
    typicalLeadTimeDays: 18,
    availability: "limited",
    responseRate: 82,
    verificationStatus: "verified",
    pastPerformanceScore: 87,
    industries: ["Automotive", "Industrial", "Defense"],
  },
  {
    id: "s-great-lakes-mfg",
    name: "Great Lakes Manufacturing",
    location: "Indianapolis, IN",
    state: "IN",
    region: "Midwest",
    categories: ["Custom Manufacturing", "CNC Machining", "Sheet Metal"],
    capabilities: ["High-Speed CNC Milling", "Aluminum Machining", "Sheet Metal Fabrication", "Rapid Prototyping"],
    materials: ["6061 Aluminum", "6063 Aluminum", "Hot-Rolled Steel", "Cold-Rolled Steel"],
    processes: ["CNC Milling", "Laser Cutting", "Brake Forming", "MIG Welding"],
    certifications: ["ISO 9001", "RoHS"],
    moq: 10,
    typicalLeadTimeDays: 10,
    availability: "available",
    responseRate: 88,
    verificationStatus: "verified",
    pastPerformanceScore: 81,
    industries: ["Industrial", "Automotive", "Electronics"],
  },
  {
    id: "s-midwest-metal",
    name: "Midwest Metal Fabricators",
    location: "Indianapolis, IN",
    state: "IN",
    region: "Midwest",
    categories: ["Custom Manufacturing", "Sheet Metal"],
    capabilities: ["Laser Cutting", "CNC Brake Forming", "MIG/TIG Welding", "Powder Coating", "Metal Stamping"],
    materials: ["Hot-Rolled Steel", "Cold-Rolled Steel", "304 Stainless Steel", "Galvanized Steel", "Aluminum Sheet"],
    processes: ["Laser Cutting", "Brake Forming", "Welding", "Powder Coating"],
    certifications: ["ISO 9001", "ISO 14001"],
    moq: 25,
    typicalLeadTimeDays: 12,
    availability: "available",
    responseRate: 88,
    verificationStatus: "verified",
    pastPerformanceScore: 85,
    industries: ["Industrial", "Construction", "HVAC"],
  },
  {
    id: "s-rocky-mountain-elec",
    name: "Rocky Mountain Electronics",
    location: "Denver, CO",
    state: "CO",
    region: "Southwest",
    categories: ["Custom Manufacturing", "Electronics Assembly"],
    capabilities: ["PCB Assembly (SMT/THT)", "Box Build Assembly", "Cable Harness", "IPC Class 2/3", "BGA Rework", "Conformal Coating"],
    materials: ["FR4 PCB", "Aluminum PCB", "Flex PCB"],
    processes: ["SMT Reflow", "Wave Soldering", "Hand Soldering", "AOI", "X-Ray Inspection"],
    certifications: ["ISO 9001", "UL Listed", "RoHS", "IPC-A-610"],
    moq: 10,
    typicalLeadTimeDays: 15,
    availability: "available",
    responseRate: 84,
    verificationStatus: "verified",
    pastPerformanceScore: 82,
    industries: ["Electronics", "Medical Devices", "Industrial Controls"],
  },
  {
    id: "s-heartland-plastics",
    name: "Heartland Plastics",
    location: "Cincinnati, OH",
    state: "OH",
    region: "Midwest",
    categories: ["Custom Manufacturing", "Injection Molding"],
    capabilities: ["Injection Molding", "Overmolding", "Insert Molding", "Blow Molding", "Rapid Tooling"],
    materials: ["ABS", "Polycarbonate", "Nylon", "Polypropylene", "PEEK", "TPE"],
    processes: ["Injection Molding", "CNC Machining", "Secondary Assembly"],
    certifications: ["ISO 9001"],
    moq: 500,
    typicalLeadTimeDays: 21,
    availability: "available",
    responseRate: 79,
    verificationStatus: "verified",
    pastPerformanceScore: 76,
    industries: ["Consumer Products", "Medical Devices", "Industrial"],
  },
  {
    id: "s-sensortech",
    name: "SensorTech USA",
    location: "Houston, TX",
    state: "TX",
    region: "Southwest",
    categories: ["Industrial Components", "Sensors, Controls & Automation"],
    capabilities: ["Pressure Sensors", "Temperature Sensors", "Flow Sensors", "Hazardous Area Sensors", "Custom Sensor Ranges"],
    materials: ["316L Stainless Steel", "Hastelloy C", "Titanium"],
    processes: ["Sensor Assembly", "Calibration", "Pressure Testing"],
    certifications: ["ISO 9001", "ATEX", "CSA", "FM Approved"],
    moq: 10,
    typicalLeadTimeDays: 18,
    availability: "available",
    responseRate: 91,
    verificationStatus: "preferred",
    pastPerformanceScore: 90,
    industries: ["Oil & Gas", "Chemical Processing", "Water Treatment"],
  },
  {
    id: "s-lone-star-metal",
    name: "Lone Star Metal Works",
    location: "Dallas, TX",
    state: "TX",
    region: "Southwest",
    categories: ["Custom Manufacturing", "Sheet Metal"],
    capabilities: ["Laser Cutting", "Plasma Cutting", "Waterjet Cutting", "CNC Brake Forming", "Structural Welding"],
    materials: ["Hot-Rolled Steel", "304 SS", "Aluminum", "Copper", "Brass"],
    processes: ["Laser Cutting", "Forming", "Welding", "Painting"],
    certifications: ["ISO 9001"],
    moq: 25,
    typicalLeadTimeDays: 10,
    availability: "available",
    responseRate: 81,
    verificationStatus: "verified",
    pastPerformanceScore: 78,
    industries: ["Oil & Gas", "Construction", "Industrial"],
  },
  {
    id: "s-pacific-weld",
    name: "Pacific Weld Tech",
    location: "Portland, OR",
    state: "OR",
    region: "Pacific Northwest",
    categories: ["Custom Manufacturing", "Sheet Metal", "Welding"],
    capabilities: ["TIG Welding", "MIG Welding", "Stainless Steel Fabrication", "Structural Welding", "Pipe Welding"],
    materials: ["304 Stainless Steel", "316L SS", "Duplex SS", "Carbon Steel", "Aluminum"],
    processes: ["TIG Welding", "MIG Welding", "Passivation", "Electropolishing"],
    certifications: ["ISO 9001", "ISO 14001", "AWS D1.1"],
    moq: 5,
    typicalLeadTimeDays: 14,
    availability: "limited",
    responseRate: 73,
    verificationStatus: "verified",
    pastPerformanceScore: 80,
    industries: ["Food Processing", "Pharmaceutical", "Industrial"],
  },
  {
    id: "s-nutmeg-fasteners",
    name: "Nutmeg Aerospace Fasteners",
    location: "Hartford, CT",
    state: "CT",
    region: "Northeast",
    categories: ["Industrial Components", "Fasteners"],
    capabilities: ["Aerospace Fasteners", "NAS/AN/MS Standards", "Custom Fasteners", "Full Traceability", "Mil-Spec"],
    materials: ["A286 Steel", "Inconel 718", "Titanium", "Stainless Steel", "Aluminum"],
    processes: ["Fastener Manufacturing", "Heat Treatment", "Plating", "Inspection"],
    certifications: ["AS9100", "NADCAP", "ITAR"],
    moq: 100,
    typicalLeadTimeDays: 14,
    availability: "available",
    responseRate: 85,
    verificationStatus: "preferred",
    pastPerformanceScore: 88,
    industries: ["Aerospace & Defense", "Defense"],
  },
  {
    id: "s-western-aluminum",
    name: "Western Aluminum Solutions",
    location: "Portland, OR",
    state: "OR",
    region: "Pacific Northwest",
    categories: ["Materials & Industrial Raw Materials"],
    capabilities: ["Custom Aluminum Profiles", "Aluminum Extrusion", "Secondary Machining", "Anodizing", "Powder Coating"],
    materials: ["6061-T6", "6063-T5", "7075-T651", "2024-T4"],
    processes: ["Extrusion", "CNC Machining", "Anodizing"],
    certifications: ["ISO 9001", "AS9100", "NADCAP", "ITAR"],
    moq: 500,
    typicalLeadTimeDays: 28,
    availability: "available",
    responseRate: 77,
    verificationStatus: "verified",
    pastPerformanceScore: 79,
    industries: ["Aerospace & Defense", "Industrial", "Construction"],
  },
];

// ──────────────────────────────────────────────
// Matching Request Interface
// ──────────────────────────────────────────────

export interface MatchRequest {
  query: string;
  category?: string;
  material?: string;
  quantity?: number;
  leadTimeDays?: number;       // buyer's required lead time
  regionPreference?: string;
  certificationRequired?: string[];
  moqMax?: number;
}

// ──────────────────────────────────────────────
// Match Result Interface
// ──────────────────────────────────────────────

export type MatchTier = "top" | "strong" | "possible";

export interface SupplierMatch {
  supplier: SupplierProfile;
  score: number;               // 0–100
  tier: MatchTier;
  confidence: "high" | "medium" | "low";
  matchReasons: string[];      // plain-English reasons
  warnings: string[];          // e.g. "Lead time may exceed target"
  estimatedPriceRange?: string;
  estimatedLeadTime?: string;
}

export interface MatchResult {
  matches: SupplierMatch[];
  detectedCategory: string;
  detectedMode: "rfq" | "equipment" | "components";
  confidence: "high" | "medium" | "low";
  estimatedPriceRange: string;
  estimatedLeadTime: string;
  aiSummary: string;
  suggestedAction: string;
  detectedKeywords: string[];
}

// ──────────────────────────────────────────────
// Price & Lead Time Estimation
// ──────────────────────────────────────────────

interface PriceEstimate {
  low: number;
  high: number;
  unit: string;
  note: string;
}

// Rule-based price lookup by category keyword
function estimatePrice(query: string, quantity = 1): PriceEstimate {
  const q = query.toLowerCase();
  if (q.includes("cnc") || q.includes("milling") || q.includes("turning") || q.includes("machining")) {
    if (quantity >= 1000) return { low: 4.50, high: 8.00, unit: "per part", note: "High-volume CNC estimate" };
    if (quantity >= 100) return { low: 8.20, high: 12.50, unit: "per part", note: "Mid-volume CNC estimate" };
    return { low: 25, high: 80, unit: "per part", note: "Low-volume / prototype CNC estimate" };
  }
  if (q.includes("sheet metal") || q.includes("laser cut") || q.includes("fabricat")) {
    return { low: 15, high: 60, unit: "per part", note: "Sheet metal fabrication estimate" };
  }
  if (q.includes("injection mold") || q.includes("plastic") || q.includes("abs")) {
    if (quantity >= 5000) return { low: 0.80, high: 2.50, unit: "per part", note: "High-volume molding estimate (tooling amortized)" };
    return { low: 2.50, high: 8.00, unit: "per part", note: "Mid-volume molding estimate" };
  }
  if (q.includes("pcb") || q.includes("pcba") || q.includes("circuit board") || q.includes("electronics")) {
    return { low: 35, high: 90, unit: "per board", note: "PCB assembly estimate" };
  }
  if (q.includes("fastener") || q.includes("bolt") || q.includes("screw")) {
    return { low: 0.15, high: 2.50, unit: "per piece", note: "Fastener pricing estimate" };
  }
  if (q.includes("bearing")) {
    return { low: 12, high: 180, unit: "per unit", note: "Precision bearing estimate" };
  }
  if (q.includes("sensor") || q.includes("transmitter")) {
    return { low: 150, high: 850, unit: "per unit", note: "Industrial sensor estimate" };
  }
  if (q.includes("aluminum") || q.includes("material") || q.includes("extrusion")) {
    return { low: 3.20, high: 9.50, unit: "per lb", note: "Aluminum material estimate" };
  }
  return { low: 50, high: 500, unit: "per unit", note: "General industrial estimate" };
}

function estimateLeadTime(matches: SupplierProfile[], leadTimeDays?: number): string {
  if (matches.length === 0) return "4–8 weeks";
  const available = matches.filter(s => s.availability === "available");
  const pool = available.length > 0 ? available : matches;
  const avg = Math.round(pool.reduce((sum, s) => sum + s.typicalLeadTimeDays, 0) / pool.length);
  const lo = Math.max(avg - 3, 5);
  const hi = avg + 4;
  if (hi <= 10) return `${lo}–${hi} days`;
  const loW = Math.round(lo / 7);
  const hiW = Math.round(hi / 7);
  if (loW === hiW) return `${loW} week${loW > 1 ? "s" : ""}`;
  return `${loW}–${hiW} weeks`;
}

// ──────────────────────────────────────────────
// Scoring Engine
// ──────────────────────────────────────────────

function scoreSupplier(supplier: SupplierProfile, request: MatchRequest, routing: ReturnType<typeof detectSourcingMode>): { score: number; reasons: string[]; warnings: string[] } {
  let score = 0;
  const reasons: string[] = [];
  const warnings: string[] = [];
  const q = request.query.toLowerCase();

  // 1. Category fit (0–30 pts)
  const categoryMatches = routing.matchedNodes.flatMap(n => [n.category, ...n.relatedCategories]);
  const catScore = supplier.categories.filter(c =>
    categoryMatches.some(mc => mc.toLowerCase().includes(c.toLowerCase()) || c.toLowerCase().includes(mc.toLowerCase().split(" ")[0]))
  ).length;
  if (catScore > 0) {
    const pts = Math.min(catScore * 15, 30);
    score += pts;
    reasons.push(`Specializes in ${supplier.categories.slice(0, 2).join(" and ")}`);
  }

  // 2. Capability keyword match (0–25 pts)
  const capMatches = supplier.capabilities.filter(cap =>
    q.split(" ").some(word => word.length > 3 && cap.toLowerCase().includes(word))
  );
  if (capMatches.length > 0) {
    const pts = Math.min(capMatches.length * 8, 25);
    score += pts;
    reasons.push(`Capability match: ${capMatches.slice(0, 2).join(", ")}`);
  }

  // 3. Material match (0–15 pts)
  const materialMatches = supplier.materials.filter(m => {
    const ml = m.toLowerCase();
    return (request.material && ml.includes(request.material.toLowerCase())) ||
      q.split(" ").some(word => word.length > 4 && ml.includes(word));
  });
  if (materialMatches.length > 0) {
    score += Math.min(materialMatches.length * 7, 15);
    reasons.push(`Supports ${materialMatches[0]}`);
  }

  // 4. Lead time compatibility (0–10 pts)
  if (request.leadTimeDays && supplier.typicalLeadTimeDays <= request.leadTimeDays) {
    score += 10;
    reasons.push(`Lead time within target (${supplier.typicalLeadTimeDays} days)`);
  } else if (request.leadTimeDays && supplier.typicalLeadTimeDays > request.leadTimeDays * 1.3) {
    warnings.push(`Lead time may exceed target (typical: ${supplier.typicalLeadTimeDays} days)`);
  }

  // 5. Availability (0–8 pts)
  if (supplier.availability === "available") {
    score += 8;
    reasons.push("Available capacity confirmed");
  } else if (supplier.availability === "limited") {
    score += 3;
    warnings.push("Limited capacity — confirm before RFQ");
  } else if (supplier.availability === "booked") {
    score -= 5;
    warnings.push("Currently booked — may have longer lead time");
  }

  // 6. Certification bonus (0–8 pts)
  const certMatches = (request.certificationRequired || []).filter(c =>
    supplier.certifications.includes(c)
  );
  if (certMatches.length > 0) {
    score += Math.min(certMatches.length * 4, 8);
    reasons.push(`Certified: ${certMatches.join(", ")}`);
  } else if (supplier.certifications.length >= 2) {
    score += 4;
    reasons.push(`${supplier.certifications.slice(0, 2).join(", ")} certified`);
  }

  // 7. Verification status (0–5 pts)
  if (supplier.verificationStatus === "preferred") {
    score += 5;
    reasons.push("Makiba Preferred Supplier");
  } else if (supplier.verificationStatus === "verified") {
    score += 3;
    reasons.push("Makiba Verified Supplier");
  }

  // 8. Response rate / past performance (0–4 pts)
  if (supplier.responseRate >= 90) {
    score += 4;
    reasons.push(`${supplier.responseRate}% response rate`);
  } else if (supplier.responseRate >= 75) {
    score += 2;
  } else if (supplier.responseRate < 60) {
    warnings.push(`Response rate below average (${supplier.responseRate}%)`);
  }

  // 9. MOQ check
  if (request.moqMax && supplier.moq > request.moqMax) {
    score -= 10;
    warnings.push(`MOQ (${supplier.moq}) exceeds request quantity`);
  }

  // 10. Region preference (0–3 pts)
  if (request.regionPreference && supplier.region.toLowerCase().includes(request.regionPreference.toLowerCase())) {
    score += 3;
    reasons.push(`Located in preferred region (${supplier.region})`);
  }

  // Normalize to 0–100
  const normalized = Math.min(Math.max(Math.round((score / 88) * 100), 10), 99);

  // Apply past performance influence (subtle blending)
  const blended = Math.round(normalized * 0.85 + supplier.pastPerformanceScore * 0.15);

  return { score: Math.min(blended, 99), reasons, warnings };
}

// ──────────────────────────────────────────────
// Main Entry Point
// ──────────────────────────────────────────────

export function runMatching(request: MatchRequest): MatchResult {
  const routing = detectSourcingMode(request.query);

  // Score all suppliers
  const scored = SUPPLIER_REGISTRY.map(supplier => {
    const { score, reasons, warnings } = scoreSupplier(supplier, request, routing);
    return { supplier, score, reasons, warnings };
  });

  // Sort descending and take top 6
  scored.sort((a, b) => b.score - a.score);
  const top = scored.slice(0, 6).filter(s => s.score >= 40);

  // Assign tiers
  const matches: SupplierMatch[] = top.map(({ supplier, score, reasons, warnings }) => {
    const tier: MatchTier = score >= 80 ? "top" : score >= 65 ? "strong" : "possible";
    const confidence: "high" | "medium" | "low" = score >= 80 ? "high" : score >= 60 ? "medium" : "low";

    return {
      supplier,
      score,
      tier,
      confidence,
      matchReasons: reasons.slice(0, 4),
      warnings,
      estimatedLeadTime: `${supplier.typicalLeadTimeDays - 2}–${supplier.typicalLeadTimeDays + 4} days`,
    };
  });

  // Price + lead time estimation
  const priceEst = estimatePrice(request.query, request.quantity);
  const leadTimeEst = estimateLeadTime(
    matches.slice(0, 3).map(m => m.supplier),
    request.leadTimeDays
  );
  const priceStr = `$${priceEst.low.toFixed(2)} – $${priceEst.high.toFixed(2)} ${priceEst.unit}`;

  // AI summary
  const topSupplier = matches[0];
  const aiSummary = topSupplier
    ? `Best match: ${topSupplier.supplier.name} (${topSupplier.score}% compatibility). ${topSupplier.matchReasons[0] ?? ""}. Estimated price: ${priceStr}.`
    : "No high-confidence supplier matches found. Consider expanding search or adjusting requirements.";

  const suggestedAction = matches.length >= 3
    ? `Send RFQ to top ${Math.min(matches.length, 3)} suppliers to receive competitive quotes.`
    : matches.length > 0
    ? `Send RFQ to ${matches[0].supplier.name} and request additional supplier nominations.`
    : "Refine your requirements or contact the Makiba team for manual curation.";

  return {
    matches,
    detectedCategory: routing.matchedNodes[0]?.category ?? "Industrial Sourcing",
    detectedMode: routing.mode,
    confidence: routing.confidence,
    estimatedPriceRange: priceStr,
    estimatedLeadTime: leadTimeEst,
    aiSummary,
    suggestedAction,
    detectedKeywords: routing.detectedKeywords,
  };
}
