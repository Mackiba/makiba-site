import { useState, useEffect } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { FileText, Upload, Loader2 } from "lucide-react";
import { Layout } from "@/components/layout/Layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { categories, listings, siteContent } from "@/data/listings";
import { cn } from "@/lib/utils";

const industries = siteContent.industries;

const leadTimeOptions = [
  "ASAP (Expedited)",
  "1-2 weeks",
  "2-4 weeks",
  "4-6 weeks",
  "6-8 weeks",
  "Flexible",
];

interface RFQFormData {
  companyName: string;
  contactName: string;
  email: string;
  phone: string;
  industry: string;
  category: string;
  quantity: string;
  material: string;
  targetLeadTime: string;
  notes: string;
}

// ---------------------------------------------------------------------------
// Post-submit analyzing transition screen
// ---------------------------------------------------------------------------

function AnalyzingTransition() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setVisible(true), 50);
    return () => clearTimeout(t);
  }, []);

  return (
    <div className="container mx-auto px-8 py-24">
      <div
        className={cn(
          "max-w-md mx-auto text-center transition-all duration-500",
          visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
        )}
      >
        {/* Animated pulse ring */}
        <div className="relative inline-flex items-center justify-center mb-8">
          <div className="h-16 w-16 rounded-full bg-primary/10 flex items-center justify-center">
            <Loader2 className="h-8 w-8 text-primary animate-spin" />
          </div>
          <div className="absolute inset-0 rounded-full border-2 border-primary/20 animate-ping" />
        </div>

        <h2 className="font-display text-2xl text-graphite mb-2">
          Analyzing your RFQ requirements...
        </h2>
        <p className="text-steel text-sm">
          Finding the best-fit verified manufacturers for your project.
        </p>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Main page
// ---------------------------------------------------------------------------

export default function RFQ() {
  const [searchParams] = useSearchParams();
  const productId = searchParams.get("product");
  const navigate = useNavigate();

  const [formData, setFormData] = useState<RFQFormData>({
    companyName: "",
    contactName: "",
    email: "",
    phone: "",
    industry: "",
    category: "",
    quantity: "",
    material: "",
    targetLeadTime: "",
    notes: "",
  });

  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  // Pre-fill category from product
  useEffect(() => {
    if (productId) {
      const product = listings.find((l) => l.id === productId);
      if (product) {
        setFormData((prev) => ({
          ...prev,
          category: product.category,
          notes: `Interested in: ${product.name}\nSupplier: ${product.supplier}`,
        }));
      }
    }
  }, [productId]);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSelectChange = (name: keyof RFQFormData, value: string) => {
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);

    let rfqId: string | null = null;

    try {
      const baseUrl = import.meta.env.VITE_BACKEND_URL || "";
      const response = await fetch(`${baseUrl}/api/rfq`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });

      if (!response.ok) {
        throw new Error("Failed to submit RFQ");
      }

      const json = await response.json();
      rfqId = json?.data?.id ?? null;
    } catch {
      // For MVP demo, continue with a placeholder id if backend is unavailable
      rfqId = null;
    } finally {
      setIsSubmitting(false);
    }

    // Show the brief analyzing animation, then navigate
    setIsAnalyzing(true);
    setTimeout(() => {
      if (rfqId) {
        navigate(`/rfq/results/${rfqId}`);
      } else {
        // Fallback: navigate without a real ID so the results page handles the error
        navigate("/rfq/results/unknown");
      }
    }, 1500);
  };

  // Show analyzing transition after submit
  if (isAnalyzing) {
    return (
      <Layout hideSearch>
        <AnalyzingTransition />
      </Layout>
    );
  }

  return (
    <Layout>
      {/* Header */}
      <section className="hero-industrial py-12 border-b border-border">
        <div className="container mx-auto px-8">
          <div className="max-w-2xl">
            <h1 className="font-display text-display-sm md:text-display-md text-graphite mb-4">
              Request for Quote
            </h1>
            <p className="text-steel text-lg">
              Submit your requirements and receive competitive quotes from
              verified U.S. manufacturers within 24-48 hours.
            </p>
          </div>
        </div>
      </section>

      <div className="bg-surface-elevated min-h-screen">
        <div className="container mx-auto px-8 py-16">
          <div className="max-w-2xl mx-auto">
            <Card className="border-border">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <FileText className="h-5 w-5" />
                  RFQ Details
                </CardTitle>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSubmit} className="space-y-6">
                  {error && (
                    <div className="p-4 bg-destructive/10 text-destructive rounded-lg text-sm">
                      {error}
                    </div>
                  )}

                  {/* Contact Information */}
                  <div className="space-y-6">
                    <h3 className="font-display font-semibold text-graphite">
                      Contact Information
                    </h3>

                    <div className="grid sm:grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <Label htmlFor="companyName" className="text-steel">
                          Company Name *
                        </Label>
                        <Input
                          id="companyName"
                          name="companyName"
                          value={formData.companyName}
                          onChange={handleChange}
                          placeholder="Your company name"
                          required
                          className="h-12"
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="contactName" className="text-steel">
                          Contact Name *
                        </Label>
                        <Input
                          id="contactName"
                          name="contactName"
                          value={formData.contactName}
                          onChange={handleChange}
                          placeholder="Your full name"
                          required
                          className="h-12"
                        />
                      </div>
                    </div>

                    <div className="grid sm:grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <Label htmlFor="email" className="text-steel">
                          Email *
                        </Label>
                        <Input
                          id="email"
                          name="email"
                          type="email"
                          value={formData.email}
                          onChange={handleChange}
                          placeholder="you@company.com"
                          required
                          className="h-12"
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="phone" className="text-steel">
                          Phone (Optional)
                        </Label>
                        <Input
                          id="phone"
                          name="phone"
                          type="tel"
                          value={formData.phone}
                          onChange={handleChange}
                          placeholder="+1 (555) 000-0000"
                          className="h-12"
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="industry" className="text-steel">
                        Industry *
                      </Label>
                      <Select
                        value={formData.industry}
                        onValueChange={(value) =>
                          handleSelectChange("industry", value)
                        }
                        required
                      >
                        <SelectTrigger className="h-12">
                          <SelectValue placeholder="Select your industry" />
                        </SelectTrigger>
                        <SelectContent>
                          {industries.map((ind) => (
                            <SelectItem key={ind} value={ind}>
                              {ind}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  {/* Project Requirements */}
                  <div className="space-y-6 pt-6 border-t border-border">
                    <h3 className="font-display font-semibold text-graphite">
                      Project Requirements
                    </h3>

                    <div className="space-y-2">
                      <Label htmlFor="category" className="text-steel">
                        Category *
                      </Label>
                      <Select
                        value={formData.category}
                        onValueChange={(value) =>
                          handleSelectChange("category", value)
                        }
                        required
                      >
                        <SelectTrigger className="h-12">
                          <SelectValue placeholder="Select category" />
                        </SelectTrigger>
                        <SelectContent>
                          {categories.map((cat) => (
                            <SelectItem key={cat.id} value={cat.id}>
                              {cat.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="grid sm:grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <Label htmlFor="quantity" className="text-steel">
                          Quantity *
                        </Label>
                        <Input
                          id="quantity"
                          name="quantity"
                          value={formData.quantity}
                          onChange={handleChange}
                          placeholder="e.g., 500 units"
                          required
                          className="h-12"
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="material" className="text-steel">
                          Material *
                        </Label>
                        <Input
                          id="material"
                          name="material"
                          value={formData.material}
                          onChange={handleChange}
                          placeholder="e.g., 6061 Aluminum"
                          required
                          className="h-12"
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="targetLeadTime" className="text-steel">
                        Target Lead Time *
                      </Label>
                      <Select
                        value={formData.targetLeadTime}
                        onValueChange={(value) =>
                          handleSelectChange("targetLeadTime", value)
                        }
                        required
                      >
                        <SelectTrigger className="h-12">
                          <SelectValue placeholder="Select target lead time" />
                        </SelectTrigger>
                        <SelectContent>
                          {leadTimeOptions.map((opt) => (
                            <SelectItem key={opt} value={opt}>
                              {opt}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  {/* File Upload (UI Only) */}
                  <div className="space-y-6 pt-6 border-t border-border">
                    <h3 className="font-display font-semibold text-graphite">
                      Attachments
                    </h3>

                    <div className="border-2 border-dashed border-border rounded-lg p-8 text-center">
                      <Upload className="h-8 w-8 text-iron mx-auto mb-4" />
                      <p className="text-sm text-steel mb-2">
                        Drag and drop files here, or click to browse
                      </p>
                      <p className="text-xs text-iron">
                        CAD files, drawings, specifications (PDF, STEP, DXF, DWG)
                      </p>
                      <input
                        type="file"
                        className="hidden"
                        multiple
                        accept=".pdf,.step,.stp,.dxf,.dwg"
                      />
                    </div>
                  </div>

                  {/* Additional Notes */}
                  <div className="space-y-6 pt-6 border-t border-border">
                    <h3 className="font-display font-semibold text-graphite">
                      Additional Notes
                    </h3>

                    <div className="space-y-2">
                      <Label htmlFor="notes" className="text-steel">
                        Notes
                      </Label>
                      <Textarea
                        id="notes"
                        name="notes"
                        value={formData.notes}
                        onChange={handleChange}
                        placeholder="Any additional requirements, tolerances, certifications needed, etc."
                        rows={4}
                        className="min-h-[120px]"
                      />
                    </div>
                  </div>

                  {/* Submit */}
                  <Button
                    type="submit"
                    size="lg"
                    className="w-full h-12"
                    disabled={isSubmitting}
                  >
                    {isSubmitting ? (
                      <span className="flex items-center gap-2">
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Submitting RFQ...
                      </span>
                    ) : (
                      "Submit RFQ"
                    )}
                  </Button>

                  <p className="text-xs text-iron text-center">
                    By submitting, you agree to our{" "}
                    <a href="/privacy" className="underline hover:text-primary">
                      Privacy Policy
                    </a>{" "}
                    and{" "}
                    <a href="/terms" className="underline hover:text-primary">
                      Terms of Service
                    </a>
                    .
                  </p>
                </form>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </Layout>
  );
}
