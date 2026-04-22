import React from 'react';
import { Link } from 'react-router-dom';
import { Mail, Phone, Building2 } from 'lucide-react';
import gymPointLogo from '@/assets/gympoint-logo.png';

const Footer = React.forwardRef<HTMLElement, React.HTMLAttributes<HTMLElement>>((props, ref) => {
  return (
    <footer ref={ref} className="border-t border-border bg-card">
      <div className="container mx-auto px-4 py-12 md:py-14">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-8">
          <div className="lg:col-span-2">
            <Link to="/" className="flex items-center gap-3 font-display text-xl font-bold text-foreground mb-4">
              <img src={gymPointLogo} alt="GymPoint Logo" className="w-12 h-12 object-contain" />
              GymPoint
            </Link>
            <p className="text-sm text-muted-foreground leading-relaxed max-w-sm">
              AI-powered gym management platform for modern fitness businesses, trusted by growing gyms across India.
            </p>
            <div className="mt-5 space-y-2 text-sm text-muted-foreground">
              <div className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-primary" />
                <a href="mailto:support@gympoint.in" className="hover:text-primary transition-colors">support@gympoint.in</a>
              </div>
              <div className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-primary" />
                <a href="tel:+916390420225" className="hover:text-primary transition-colors">+91 6390420225</a>
              </div>
              <div className="flex items-center gap-2">
                <Building2 className="w-4 h-4 text-primary" />
                <span>Pune, Maharashtra, India</span>
              </div>
            </div>
          </div>

          <div>
            <h4 className="font-display font-semibold text-foreground mb-4">Product</h4>
            <div className="flex flex-col gap-2 text-sm text-muted-foreground">
              <Link to="/about" className="hover:text-primary transition-colors">Features</Link>
              <Link to="/pricing" className="hover:text-primary transition-colors">Pricing</Link>
              <Link to="/register" className="hover:text-primary transition-colors">Free Trial</Link>
              <Link to="/contact" className="hover:text-primary transition-colors">Integrations</Link>
            </div>
          </div>

          <div>
            <h4 className="font-display font-semibold text-foreground mb-4">Solutions</h4>
            <div className="flex flex-col gap-2 text-sm text-muted-foreground">
              <Link to="/pricing" className="hover:text-primary transition-colors">Single Gym</Link>
              <Link to="/multi-location" className="hover:text-primary transition-colors">Multi-Location Gym</Link>
              <Link to="/enterprise" className="hover:text-primary transition-colors">Enterprise</Link>
              <Link to="/contact" className="hover:text-primary transition-colors">Partnerships</Link>
            </div>
          </div>

          <div>
            <h4 className="font-display font-semibold text-foreground mb-4">Resources</h4>
            <div className="flex flex-col gap-2 text-sm text-muted-foreground">
              <Link to="/blog" className="hover:text-primary transition-colors">Blog</Link>
              <Link to="/contact" className="hover:text-primary transition-colors">Help Center</Link>
              <Link to="/contact" className="hover:text-primary transition-colors">Contact Support</Link>
              <Link to="/security" className="hover:text-primary transition-colors">Security</Link>
            </div>
          </div>

          <div>
            <h4 className="font-display font-semibold text-foreground mb-4">Company</h4>
            <div className="flex flex-col gap-2 text-sm text-muted-foreground">
              <Link to="/about" className="hover:text-primary transition-colors">About</Link>
              <Link to="/contact" className="hover:text-primary transition-colors">Contact</Link>
              <Link to="/privacy" className="hover:text-primary transition-colors">Privacy Policy</Link>
              <Link to="/terms" className="hover:text-primary transition-colors">Terms of Service</Link>
            </div>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-border text-center text-[11px] sm:text-sm text-muted-foreground leading-relaxed">
          <div className="flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-2">
            <span>© 2026 GymPoint. All rights reserved.</span>
            <span className="hidden sm:inline">·</span>
            <span>Developed and maintained by</span>
            <a
              href="https://www.rudranshiinfotech.com"
              target="_blank"
              rel="noreferrer"
              className="text-primary hover:underline font-medium"
            >
              Rudransh Infotech Private Limited
            </a>
            <span className="hidden sm:inline">·</span>
            <a
              href="https://www.rudranshiinfotech.com"
              target="_blank"
              rel="noreferrer"
              className="text-primary hover:underline font-medium"
            >
              www.rudranshiinfotech.com
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
});
Footer.displayName = 'Footer';

export default Footer;
