import { Link } from "react-router-dom";
import { MakibaLogo } from "@/components/brand/MakibaLogo";

const footerLinks = {
  platform: [
    { href: "/marketplace", label: "Marketplace" },
    { href: "/rfq", label: "Request Quote" },
    { href: "/suppliers", label: "Suppliers" },
  ],
  company: [
    { href: "/about", label: "About" },
    { href: "/contact", label: "Contact" },
  ],
  legal: [
    { href: "/privacy", label: "Privacy Policy" },
    { href: "/terms", label: "Terms of Service" },
  ],
};

export function Footer() {
  return (
    <footer className="bg-graphite text-white">
      <div className="container mx-auto px-4 lg:px-8 py-12 lg:py-16">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 lg:gap-12">
          {/* Logo & Description */}
          <div className="col-span-2 md:col-span-1">
            <Link to="/" className="inline-block">
              <MakibaLogo theme="white" />
            </Link>
            <p className="mt-4 text-sm text-iron leading-relaxed">
              Makiba — U.S. Industrial Procurement Marketplace
            </p>
            <p className="mt-2 text-xs text-iron/70 leading-relaxed">
              Connecting enterprise buyers with verified U.S. manufacturers.
              Tariff-free sourcing, predictable pricing, local lead times.
            </p>
          </div>

          {/* Platform Links */}
          <div>
            <h4 className="font-display text-sm font-semibold text-white mb-4">
              Platform
            </h4>
            <ul className="space-y-3">
              {footerLinks.platform.map((link) => (
                <li key={link.href}>
                  <Link
                    to={link.href}
                    className="text-sm text-iron hover:text-white transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Company Links */}
          <div>
            <h4 className="font-display text-sm font-semibold text-white mb-4">
              Company
            </h4>
            <ul className="space-y-3">
              {footerLinks.company.map((link) => (
                <li key={link.href}>
                  <Link
                    to={link.href}
                    className="text-sm text-iron hover:text-white transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Legal Links */}
          <div>
            <h4 className="font-display text-sm font-semibold text-white mb-4">
              Legal
            </h4>
            <ul className="space-y-3">
              {footerLinks.legal.map((link) => (
                <li key={link.href}>
                  <Link
                    to={link.href}
                    className="text-sm text-iron hover:text-white transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="mt-12 pt-8 border-t border-white/10">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <p className="text-sm text-iron">
              &copy; 2025 Makiba, Inc. All rights reserved.
            </p>
            <p className="text-xs text-iron/70">
              U.S.-based suppliers only
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
