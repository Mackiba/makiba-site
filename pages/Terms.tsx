import { Layout } from "@/components/layout/Layout";

export default function Terms() {
  return (
    <Layout>
      {/* Header */}
      <section className="bg-secondary py-12 lg:py-16 border-b border-border">
        <div className="container mx-auto px-4 lg:px-8">
          <div className="max-w-2xl">
            <h1 className="font-display text-display-sm md:text-display-md text-graphite mb-4">
              Terms of Service
            </h1>
            <p className="text-muted-foreground">
              Last updated: January 2025
            </p>
          </div>
        </div>
      </section>

      <div className="container mx-auto px-4 lg:px-8 py-12 lg:py-16">
        <div className="max-w-3xl mx-auto prose prose-lg">
          <h2>1. Acceptance of Terms</h2>
          <p>
            By accessing or using Makiba's industrial marketplace platform
            ("Platform"), you agree to be bound by these Terms of Service
            ("Terms"). If you do not agree to these Terms, do not use the
            Platform.
          </p>

          <h2>2. Description of Service</h2>
          <p>
            Makiba provides an online marketplace that connects industrial
            buyers with U.S.-based manufacturing suppliers. Our services
            include:
          </p>
          <ul>
            <li>Supplier discovery and verification</li>
            <li>Request for Quote (RFQ) facilitation</li>
            <li>Supplier-buyer communication tools</li>
          </ul>
          <p>
            Makiba acts as a platform facilitator and is not a party to any
            transactions between buyers and suppliers.
          </p>

          <h2>3. User Accounts</h2>
          <p>
            You may need to create an account to access certain features. You
            are responsible for:
          </p>
          <ul>
            <li>Providing accurate and current information</li>
            <li>Maintaining the security of your account credentials</li>
            <li>All activities that occur under your account</li>
          </ul>

          <h2>4. Buyer Terms</h2>
          <p>As a buyer on Makiba, you agree to:</p>
          <ul>
            <li>Submit accurate RFQ information</li>
            <li>Engage with suppliers in good faith</li>
            <li>Not use the Platform for fraudulent purposes</li>
            <li>
              Conduct your own due diligence on suppliers before entering
              agreements
            </li>
          </ul>

          <h2>5. Supplier Terms</h2>
          <p>As a supplier on Makiba, you agree to:</p>
          <ul>
            <li>
              Provide accurate information about your capabilities,
              certifications, and pricing
            </li>
            <li>Respond to RFQs in a timely and professional manner</li>
            <li>Honor quoted prices and lead times</li>
            <li>Maintain all stated certifications and compliance</li>
          </ul>

          <h2>6. Prohibited Conduct</h2>
          <p>You may not use the Platform to:</p>
          <ul>
            <li>Violate any applicable laws or regulations</li>
            <li>Infringe on intellectual property rights</li>
            <li>Transmit harmful code or interfere with Platform operations</li>
            <li>Harvest user information without consent</li>
            <li>Engage in fraudulent or deceptive practices</li>
          </ul>

          <h2>7. Intellectual Property</h2>
          <p>
            All content on the Platform, including text, graphics, logos, and
            software, is the property of Makiba or its licensors and is
            protected by intellectual property laws.
          </p>

          <h2>8. Disclaimer of Warranties</h2>
          <p>
            The Platform is provided "as is" without warranties of any kind.
            Makiba does not guarantee:
          </p>
          <ul>
            <li>The accuracy of supplier information</li>
            <li>The quality of goods or services from suppliers</li>
            <li>Uninterrupted or error-free Platform access</li>
          </ul>

          <h2>9. Limitation of Liability</h2>
          <p>
            To the maximum extent permitted by law, Makiba shall not be liable
            for any indirect, incidental, special, or consequential damages
            arising from your use of the Platform or any transactions conducted
            through the Platform.
          </p>

          <h2>10. Indemnification</h2>
          <p>
            You agree to indemnify and hold harmless Makiba and its affiliates
            from any claims, damages, or expenses arising from your use of the
            Platform or violation of these Terms.
          </p>

          <h2>11. Termination</h2>
          <p>
            We may suspend or terminate your access to the Platform at any time,
            with or without cause. Upon termination, your right to use the
            Platform will immediately cease.
          </p>

          <h2>12. Governing Law</h2>
          <p>
            These Terms shall be governed by the laws of the United States,
            without regard to conflict of law principles.
          </p>

          <h2>13. Changes to Terms</h2>
          <p>
            We may modify these Terms at any time. Continued use of the Platform
            after changes constitutes acceptance of the modified Terms.
          </p>

          <h2>14. Contact</h2>
          <p>For questions about these Terms, contact us at:</p>
          <p>
            <strong>Email:</strong> legal@makiba.com
          </p>
        </div>
      </div>
    </Layout>
  );
}
