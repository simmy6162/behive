import React from "react";
import Link from "next/link";
import { ExternalLink, MapPin, Mail, Phone } from "lucide-react";
import { BrandLogo } from "@/features/navigation/BrandLogo";

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="w-full border-t border-border/80 bg-muted/30 py-12 mt-auto text-foreground">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Column 1: Affiliation */}
          <div className="space-y-3">
            <BrandLogo showText={false} size="lg" />
            <p className="text-xs text-muted-foreground leading-relaxed">
              The official IT student organization of the BIT Program at Gandaki University, Pokhara. Empowering minds, creating digital futures.
            </p>
            <div className="text-[10px] text-muted-foreground border border-border/60 rounded-xs p-2 bg-muted/40">
              Affiliated with Gandaki University Faculty of Science & Technology.
            </div>
          </div>

          {/* Column 2: Quick Links */}
          <div className="space-y-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Quick Links
            </span>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="/privacy-policy" className="text-muted-foreground hover:text-foreground text-xs transition-colors">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/terms-of-use" className="text-muted-foreground hover:text-foreground text-xs transition-colors">
                  Terms of Use
                </Link>
              </li>
              <li>
                <Link href="/sitemap" className="text-muted-foreground hover:text-foreground text-xs transition-colors">
                  Sitemap
                </Link>
              </li>
              <li>
                <a
                  href="https://github.com/bee-it-hive/beehive/issues"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-muted-foreground hover:text-foreground text-xs flex items-center transition-colors"
                >
                  Report an Issue
                  <ExternalLink className="ml-1 h-3 w-3 inline" />
                </a>
              </li>
            </ul>
          </div>

          {/* Column 3: Contact */}
          <div className="space-y-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Contact Us
            </span>
            <ul className="space-y-2 text-xs text-muted-foreground">
              <li className="flex items-center">
                <Mail className="mr-2 h-4 w-4 shrink-0" />
                <a href="mailto:beeithive@gandakiuniversity.edu.np" className="hover:text-foreground">
                  beeithive@gandakiuniversity.edu.np
                </a>
              </li>
              <li className="flex items-center">
                <Phone className="mr-2 h-4 w-4 shrink-0" />
                <a href="tel:+97761560011" className="hover:text-foreground">
                  +977 61-560011
                </a>
              </li>
              <li className="flex items-start">
                <MapPin className="mr-2 h-4 w-4 shrink-0 mt-0.5" />
                <div>
                  <span>Gyankunja, Pokhara-32, Nepal</span>
                  <a
                    href="https://maps.google.com/?q=28.1884,84.0765"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-foreground hover:underline block mt-1 text-[10px] flex items-center"
                  >
                    Coordinates: 28.1884° N, 84.0765° E
                    <ExternalLink className="ml-1 h-2.5 w-2.5 inline" />
                  </a>
                </div>
              </li>
            </ul>
          </div>

          {/* Column 4: Copyright */}
          <div className="space-y-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Tenure
            </span>
            <p className="text-xs text-muted-foreground leading-relaxed">
              BEE-IT HIVE Committee 2026. Supporting active student research, hackathons, and technology learning workflows.
            </p>
            <p className="text-xs text-muted-foreground pt-2 border-t border-border/40">
              &copy; {currentYear} BEE-IT HIVE. All rights reserved.
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
