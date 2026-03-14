import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import { categories, certifications, regions } from "@/data/listings";

interface MarketplaceFiltersProps {
  selectedCategory: string;
  setSelectedCategory: (value: string) => void;
  selectedLeadTime: string;
  setSelectedLeadTime: (value: string) => void;
  selectedMoqRange: string;
  setSelectedMoqRange: (value: string) => void;
  selectedCertifications: string[];
  setSelectedCertifications: (value: string[]) => void;
  selectedRegion: string;
  setSelectedRegion: (value: string) => void;
  onReset: () => void;
}

const leadTimeOptions = [
  { value: "all", label: "Any Lead Time" },
  { value: "1-2", label: "1-2 weeks" },
  { value: "2-4", label: "2-4 weeks" },
  { value: "4+", label: "4+ weeks" },
];

const moqRangeOptions = [
  { value: "all", label: "Any MOQ" },
  { value: "1-25", label: "1-25 units" },
  { value: "26-100", label: "26-100 units" },
  { value: "100+", label: "100+ units" },
];

export function MarketplaceFilters({
  selectedCategory,
  setSelectedCategory,
  selectedLeadTime,
  setSelectedLeadTime,
  selectedMoqRange,
  setSelectedMoqRange,
  selectedCertifications,
  setSelectedCertifications,
  selectedRegion,
  setSelectedRegion,
  onReset,
}: MarketplaceFiltersProps) {
  const handleCertificationChange = (certId: string, checked: boolean) => {
    if (checked) {
      setSelectedCertifications([...selectedCertifications, certId]);
    } else {
      setSelectedCertifications(
        selectedCertifications.filter((id) => id !== certId)
      );
    }
  };

  const hasActiveFilters =
    selectedCategory !== "all" ||
    selectedLeadTime !== "all" ||
    selectedMoqRange !== "all" ||
    selectedCertifications.length > 0 ||
    selectedRegion !== "all";

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="font-display font-semibold text-graphite">Filters</h3>
        {hasActiveFilters && (
          <Button variant="ghost" size="sm" onClick={onReset} className="text-primary hover:text-primary/80">
            Reset
          </Button>
        )}
      </div>

      {/* Category */}
      <div className="space-y-2">
        <Label className="text-steel text-sm font-medium">Category</Label>
        <Select value={selectedCategory} onValueChange={setSelectedCategory}>
          <SelectTrigger className="bg-white border-border">
            <SelectValue placeholder="All Categories" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Categories</SelectItem>
            {categories.map((cat) => (
              <SelectItem key={cat.id} value={cat.id}>
                {cat.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Lead Time */}
      <div className="space-y-2">
        <Label className="text-steel text-sm font-medium">Lead Time</Label>
        <Select value={selectedLeadTime} onValueChange={setSelectedLeadTime}>
          <SelectTrigger className="bg-white border-border">
            <SelectValue placeholder="Any Lead Time" />
          </SelectTrigger>
          <SelectContent>
            {leadTimeOptions.map((opt) => (
              <SelectItem key={opt.value} value={opt.value}>
                {opt.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* MOQ Range */}
      <div className="space-y-2">
        <Label className="text-steel text-sm font-medium">MOQ Range</Label>
        <Select value={selectedMoqRange} onValueChange={setSelectedMoqRange}>
          <SelectTrigger className="bg-white border-border">
            <SelectValue placeholder="Any MOQ" />
          </SelectTrigger>
          <SelectContent>
            {moqRangeOptions.map((opt) => (
              <SelectItem key={opt.value} value={opt.value}>
                {opt.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Region */}
      <div className="space-y-2">
        <Label className="text-steel text-sm font-medium">Region</Label>
        <Select value={selectedRegion} onValueChange={setSelectedRegion}>
          <SelectTrigger className="bg-white border-border">
            <SelectValue placeholder="All Regions" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Regions</SelectItem>
            {regions.map((region) => (
              <SelectItem key={region} value={region}>
                {region}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Certifications */}
      <div className="space-y-3">
        <Label className="text-steel text-sm font-medium">Certifications</Label>
        <div className="space-y-2">
          {certifications.map((cert) => (
            <div key={cert.id} className="flex items-center space-x-2">
              <Checkbox
                id={cert.id}
                checked={selectedCertifications.includes(cert.id)}
                onCheckedChange={(checked) =>
                  handleCertificationChange(cert.id, checked as boolean)
                }
              />
              <label
                htmlFor={cert.id}
                className="text-sm text-steel cursor-pointer hover:text-graphite transition-colors"
              >
                {cert.abbreviation}
              </label>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
