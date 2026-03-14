// Industrial knowledge graph for AI routing and result enrichment

export interface KnowledgeNode {
  id: string;
  terms: string[]; // Keywords that match this node
  category: string;
  mode: 'rfq' | 'equipment' | 'components';
  relatedCategories: string[];
  alternativeTerms: string[];
  typicalApplications: string[];
}

export const knowledgeGraph: KnowledgeNode[] = [
  {
    id: "cnc-machining",
    terms: ["cnc", "milling", "turning", "lathe", "machining", "machined", "machinist", "5-axis", "4-axis", "swiss", "alumin", "aluminum parts", "precision parts", "toleran"],
    category: "Custom Manufacturing",
    mode: "rfq",
    relatedCategories: ["Sheet Metal Fabrication", "Metal Stamping", "Rapid Prototyping"],
    alternativeTerms: ["CNC Machining", "Precision Machining", "Metal Machining"],
    typicalApplications: ["Aerospace components", "Medical devices", "Automotive parts", "Industrial housings"],
  },
  {
    id: "sheet-metal",
    terms: ["sheet metal", "laser cut", "laser cutting", "brake forming", "bending", "welding", "fabricat", "stamping", "punch"],
    category: "Custom Manufacturing",
    mode: "rfq",
    relatedCategories: ["CNC Machining", "Metal Stamping", "Industrial Enclosures"],
    alternativeTerms: ["Sheet Metal Fabrication", "Metal Fabrication", "Laser Cutting"],
    typicalApplications: ["Enclosures", "Brackets", "Panels", "Frames"],
  },
  {
    id: "cable-testing",
    terms: ["cable fault", "fault locator", "cable test", "cable tester", "tdr", "underground cable", "power cable", "cable diagnostic", "cable fault location"],
    category: "Cable Testing Equipment",
    mode: "equipment",
    relatedCategories: ["High Voltage Testing Equipment", "Electrical Testing Instruments", "Electrical Panels"],
    alternativeTerms: ["Cable Fault Locator", "Cable Diagnostic System", "TDR Equipment"],
    typicalApplications: ["Underground cable fault location", "Power cable testing", "Utility maintenance", "Cable pre-location"],
  },
  {
    id: "high-voltage",
    terms: ["high voltage", "hv", "15kv", "20kv", "30kv", "switchgear", "transformer", "circuit breaker", "hvte", "tan delta", "partial discharge"],
    category: "Electrical & Power Equipment",
    mode: "equipment",
    relatedCategories: ["Cable Testing Equipment", "Generators", "Power Supplies"],
    alternativeTerms: ["High Voltage Equipment", "HV Testing", "Power Equipment"],
    typicalApplications: ["Substation testing", "Transformer diagnostics", "Cable testing", "Switchgear maintenance"],
  },
  {
    id: "pressure-sensor",
    terms: ["pressure sensor", "pressure transmitter", "pressure transducer", "pressure measurement", "gauge pressure", "differential pressure", "flow sensor"],
    category: "Sensors, Controls & Automation",
    mode: "components",
    relatedCategories: ["Temperature Sensors", "Flow Sensors", "Industrial IoT Devices"],
    alternativeTerms: ["Pressure Transmitter", "Pressure Transducer", "Process Sensor"],
    typicalApplications: ["Process control", "Oil & gas monitoring", "Chemical processing", "HVAC systems"],
  },
  {
    id: "industrial-robot",
    terms: ["robot", "robotic", "cobot", "industrial robot", "arm", "pick and place", "automated assembly", "6-axis", "6 axis"],
    category: "Industrial Machinery & Equipment",
    mode: "equipment",
    relatedCategories: ["PLC Controllers", "Motion Controllers", "Material Handling Equipment"],
    alternativeTerms: ["Industrial Robot", "Robotic Arm", "Collaborative Robot"],
    typicalApplications: ["Assembly automation", "Welding", "Material handling", "Quality inspection"],
  },
  {
    id: "heat-exchanger",
    terms: ["heat exchanger", "heat transfer", "shell tube", "plate heat", "cooling", "thermal", "condenser", "evaporator", "heat recovery"],
    category: "Process Equipment",
    mode: "equipment",
    relatedCategories: ["Industrial Boilers", "Pressure Vessels", "Filtration Systems"],
    alternativeTerms: ["Heat Exchanger", "Thermal Equipment", "Process Cooler"],
    typicalApplications: ["Chemical processing", "HVAC", "Power generation", "Food processing"],
  },
  {
    id: "bearings",
    terms: ["bearing", "ball bearing", "roller bearing", "thrust bearing", "linear bearing", "sleeve bearing"],
    category: "Industrial Components & Mechanical Parts",
    mode: "components",
    relatedCategories: ["Gears", "Shafts", "Couplings"],
    alternativeTerms: ["Ball Bearings", "Roller Bearings", "Precision Bearings"],
    typicalApplications: ["Motors", "Pumps", "Conveyors", "Machine tools"],
  },
  {
    id: "generator",
    terms: ["generator", "genset", "standby power", "backup power", "diesel generator", "natural gas generator", "power generation"],
    category: "Electrical & Power Equipment",
    mode: "equipment",
    relatedCategories: ["Power Supplies", "Energy Storage Systems", "Transformers"],
    alternativeTerms: ["Industrial Generator", "Standby Generator", "Power Generator"],
    typicalApplications: ["Standby power", "Prime power", "Data centers", "Industrial facilities"],
  },
  {
    id: "injection-molding",
    terms: ["injection molding", "injection mould", "plastic part", "plastic molding", "thermoplastic", "overmolding", "insert molding"],
    category: "Custom Manufacturing",
    mode: "rfq",
    relatedCategories: ["3D Printing", "Rapid Prototyping", "Assemblies & Contract Manufacturing"],
    alternativeTerms: ["Injection Molding", "Plastic Molding", "Thermoplastic Parts"],
    typicalApplications: ["Consumer products", "Medical devices", "Automotive interiors", "Electronic housings"],
  },
  {
    id: "vfd-drives",
    terms: ["vfd", "variable frequency drive", "variable speed drive", "motor drive", "inverter drive", "frequency converter", "ac drive"],
    category: "Sensors, Controls & Automation",
    mode: "components",
    relatedCategories: ["PLC Controllers", "Motion Controllers", "Industrial Machinery"],
    alternativeTerms: ["Variable Frequency Drive", "Motor Drive", "AC Inverter"],
    typicalApplications: ["Pump control", "Fan speed control", "Conveyor control", "Motor efficiency"],
  },
  {
    id: "stainless-tank",
    terms: ["tank", "vessel", "pressure vessel", "storage tank", "stainless tank", "industrial tank", "mixing tank", "reactor"],
    category: "Process Equipment",
    mode: "equipment",
    relatedCategories: ["Industrial Mixers", "Filtration Systems", "Industrial Boilers"],
    alternativeTerms: ["Industrial Tank", "Pressure Vessel", "Storage Vessel"],
    typicalApplications: ["Chemical storage", "Food processing", "Water treatment", "Pharmaceutical"],
  },
  {
    id: "pcb-assembly",
    terms: ["pcb", "pcba", "printed circuit", "circuit board", "smt", "surface mount", "electronics assembly", "contract electronics"],
    category: "Custom Manufacturing",
    mode: "rfq",
    relatedCategories: ["Cable Harness", "Box Build", "Electromechanical Assembly"],
    alternativeTerms: ["PCB Assembly", "Circuit Board Assembly", "PCBA"],
    typicalApplications: ["Industrial controls", "Consumer electronics", "Medical devices", "Automotive electronics"],
  },
  {
    id: "fasteners",
    terms: ["fastener", "bolt", "screw", "nut", "washer", "threaded insert", "anchor", "rivet", "stud"],
    category: "Industrial Components & Mechanical Parts",
    mode: "components",
    relatedCategories: ["Springs", "Seals & O-Rings", "Mechanical Drives"],
    alternativeTerms: ["Industrial Fasteners", "Bolts & Nuts", "Threaded Hardware"],
    typicalApplications: ["Structural connections", "Machine assembly", "Aerospace", "Automotive"],
  },
  {
    id: "aluminum-material",
    terms: ["aluminum", "aluminium", "6061", "7075", "2024", "al alloy", "aluminum plate", "aluminum bar", "aluminum sheet"],
    category: "Materials & Industrial Raw Materials",
    mode: "components",
    relatedCategories: ["Steel Materials", "Copper Materials", "Composite Materials"],
    alternativeTerms: ["Aluminum Alloy", "Aluminum Stock", "Aluminum Raw Material"],
    typicalApplications: ["Aerospace structures", "CNC parts", "Extrusions", "Marine applications"],
  },
  {
    id: "furniture-workplace",
    terms: ["furniture", "office desk", "workbench", "workstation", "office chair", "laboratory furniture", "lab furniture", "medical cabinet", "school desk", "commercial furniture", "industrial workbench", "shelving", "locker", "filing cabinet"],
    category: "Furniture & Workplace Equipment",
    mode: "components",
    relatedCategories: ["Industrial Services", "Industrial Components & Mechanical Parts", "Custom Manufacturing"],
    alternativeTerms: ["Office Furniture", "Industrial Workstations", "Laboratory Furniture", "Medical Furniture"],
    typicalApplications: ["Office fit-out", "Laboratory setup", "Medical facility", "School furnishing", "Industrial workspace"],
  },
  {
    id: "packaging-industrial",
    terms: ["packaging", "corrugated box", "custom box", "industrial crate", "plastic container", "foam packaging", "shipping pallet", "industrial bag", "packing material", "cardboard box", "blister pack", "shrink wrap"],
    category: "Packaging & Industrial Packaging",
    mode: "components",
    relatedCategories: ["Industrial Supplies & MRO", "Industrial Machinery & Equipment", "Custom Manufacturing"],
    alternativeTerms: ["Industrial Packaging", "Custom Packaging", "Protective Packaging"],
    typicalApplications: ["Product shipping", "Parts protection", "Export packaging", "Industrial storage"],
  },
  {
    id: "industrial-mro",
    terms: ["cutting tool", "hand tool", "power tool", "ppe", "safety equipment", "lubricant", "welding supply", "abrasive", "measuring tool", "electrical supply", "mro", "maintenance supply", "drill bit", "grinding wheel", "safety glove", "hard hat", "welding rod"],
    category: "Industrial Supplies & MRO",
    mode: "components",
    relatedCategories: ["Industrial Components & Mechanical Parts", "Custom Manufacturing", "Industrial Services"],
    alternativeTerms: ["MRO Supplies", "Maintenance Supplies", "Industrial Consumables"],
    typicalApplications: ["Factory maintenance", "Machine shop tooling", "Worker safety", "Facility operations"],
  },
];

// Routing engine: takes a query, returns the best routing mode and matched nodes
export function detectSourcingMode(query: string): {
  mode: 'rfq' | 'equipment' | 'components';
  confidence: 'high' | 'medium' | 'low';
  matchedNodes: KnowledgeNode[];
  suggestedCategories: string[];
  detectedKeywords: string[];
} {
  const lowerQuery = query.toLowerCase();

  const scores: { node: KnowledgeNode; score: number; matchedTerms: string[] }[] = [];

  for (const node of knowledgeGraph) {
    const matchedTerms: string[] = [];
    let score = 0;

    for (const term of node.terms) {
      if (lowerQuery.includes(term.toLowerCase())) {
        score += term.length > 6 ? 3 : 2; // longer term = more specific = higher score
        matchedTerms.push(term);
      }
    }

    if (score > 0) {
      scores.push({ node, score, matchedTerms });
    }
  }

  scores.sort((a, b) => b.score - a.score);

  const topMatches = scores.slice(0, 3);
  const matchedNodes = topMatches.map(s => s.node);
  const detectedKeywords = [...new Set(topMatches.flatMap(s => s.matchedTerms))];

  if (matchedNodes.length === 0) {
    return {
      mode: 'rfq',
      confidence: 'low',
      matchedNodes: [],
      suggestedCategories: ["Custom Manufacturing", "Industrial Equipment", "Industrial Components"],
      detectedKeywords: [],
    };
  }

  // Determine dominant mode
  const modeCounts: Record<'rfq' | 'equipment' | 'components', number> = { rfq: 0, equipment: 0, components: 0 };
  for (const { node, score } of scores.slice(0, 3)) {
    modeCounts[node.mode] += score;
  }

  const dominantMode = (Object.entries(modeCounts).sort((a, b) => b[1] - a[1])[0][0]) as 'rfq' | 'equipment' | 'components';
  const topScore = scores[0]?.score ?? 0;
  const confidence: 'high' | 'medium' | 'low' = topScore >= 6 ? 'high' : topScore >= 3 ? 'medium' : 'low';

  const suggestedCategories = [...new Set([
    matchedNodes[0]?.category,
    ...matchedNodes.flatMap(n => n.relatedCategories.slice(0, 2)),
  ].filter((c): c is string => Boolean(c)))].slice(0, 4);

  return {
    mode: dominantMode,
    confidence,
    matchedNodes,
    suggestedCategories,
    detectedKeywords,
  };
}
