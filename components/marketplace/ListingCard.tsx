import { Link } from "react-router-dom";
import { MapPin, Clock, Package } from "lucide-react";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Listing, certifications as allCertifications } from "@/data/listings";

interface ListingCardProps {
  listing: Listing;
}

export function ListingCard({ listing }: ListingCardProps) {
  const certBadges = listing.certifications
    .slice(0, 3)
    .map((certId) => allCertifications.find((c) => c.id === certId))
    .filter(Boolean);

  const formatPrice = () => {
    if (listing.priceType === "starting") {
      return `From $${listing.priceMin?.toFixed(2)}`;
    }
    return `$${listing.priceMin?.toFixed(2)} - $${listing.priceMax?.toFixed(2)}`;
  };

  return (
    <Card className="h-full flex flex-col card-hover border-border bg-card">
      {/* p-4 = 16px (8pt system) */}
      <CardContent className="flex-1 p-4">
        {/* Category badge - mb-2 = 8px */}
        <div className="mb-2">
          <Badge variant="secondary" className="text-xs font-medium bg-secondary text-steel border-0">
            {listing.category
              .split("-")
              .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
              .join(" ")}
          </Badge>
        </div>

        {/* Title - more prominent, mb-2 = 8px */}
        <h3 className="font-display text-lg font-semibold text-graphite mb-2 line-clamp-2 leading-snug">
          {listing.name}
        </h3>

        {/* Description - mb-4 = 16px */}
        <p className="text-sm text-steel mb-4 line-clamp-2">
          {listing.description}
        </p>

        {/* Details - visually secondary, space-y-1 = 4px (micro spacing) */}
        <div className="space-y-1 text-sm">
          <div className="flex items-center gap-2 text-iron">
            <Package className="h-4 w-4 flex-shrink-0" />
            <span>
              MOQ: {listing.moq.toLocaleString()} {listing.moqUnit}
            </span>
          </div>

          <div className="flex items-center gap-2 text-iron">
            <Clock className="h-4 w-4 flex-shrink-0" />
            <span>
              {listing.leadTimeMin}-{listing.leadTimeMax} {listing.leadTimeUnit}
            </span>
          </div>

          <div className="flex items-center gap-2 text-iron">
            <MapPin className="h-4 w-4 flex-shrink-0" />
            <span>
              {listing.location}, {listing.region}
            </span>
          </div>
        </div>

        {/* Certifications - neutral badges, mt-4 = 16px, gap-2 = 8px */}
        {certBadges.length > 0 && (
          <div className="flex flex-wrap gap-2 mt-4">
            {certBadges.map(
              (cert) =>
                cert && (
                  <span
                    key={cert.id}
                    className="cert-badge px-2 py-1 rounded"
                  >
                    {cert.abbreviation}
                  </span>
                )
            )}
            {listing.certifications.length > 3 && (
              <span className="cert-badge px-2 py-1 rounded">
                +{listing.certifications.length - 3}
              </span>
            )}
          </div>
        )}

        {/* Price - mt-4 pt-4 = 16px */}
        <div className="mt-4 pt-4 border-t border-border">
          <p className="text-sm text-graphite font-medium">
            {formatPrice()}{" "}
            <span className="text-xs text-iron font-normal">{listing.priceUnit}</span>
          </p>
        </div>
      </CardContent>

      {/* p-4 = 16px */}
      <CardFooter className="p-4 pt-0">
        {/* h-10 = 40px for secondary buttons */}
        <Button asChild className="w-full h-10">
          <Link to={`/rfq?product=${listing.id}`}>Request Quote</Link>
        </Button>
      </CardFooter>
    </Card>
  );
}
