import React from 'react';
import { Link } from 'react-router-dom';
import gymPointLogo from '@/assets/gympoint-logo.png';

const Footer = React.forwardRef<HTMLElement, React.HTMLAttributes<HTMLElement>>((props, ref) => {
  return (
    <footer ref={ref} className="border-t border-border bg-card">
      <div className="container mx-auto px-4 py-10 md:py-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          <div>
            <Link to="/" className="flex items-center gap-2 font-display text-lg font-bold text-foreground mb-4">
              <img src={gymPointLogo} alt="GymPoint Logo" className="w-8 h-8 rounded-lg object-contain" />
              GymPoint
            </Link>
            <p className="text-sm text-muted-foreground">
              AI-powered gym management platform for modern fitness businesses.
            </p>
          </div>
          <div>
            <h4 className="font-display font-semibold text-foreground mb-4">Product</h4>
            <div className="flex flex-col gap-2 text-sm text-muted-foreground">
              <Link to="/pricing" className="hover:text-primary transition-colors">Pricing</Link>
              <Link to="/about" className="hover:text-primary transition-colors">Features</Link>
              <Link to="/blog" className="hover:text-primary transition-colors">Blog</Link>
              <span>API Docs</span>
            </div>
          </div>
          <div>
            <h4 className="font-display font-semibold text-foreground mb-4">Company</h4>
            <div className="flex flex-col gap-2 text-sm text-muted-foreground">
              <Link to="/about" className="hover:text-primary transition-colors">About</Link>
              <Link to="/contact" className="hover:text-primary transition-colors">Contact</Link>
            </div>
          </div>
          <div>
            <h4 className="font-display font-semibold text-foreground mb-4">Legal</h4>
            <div className="flex flex-col gap-2 text-sm text-muted-foreground">
              <Link to="/privacy" className="hover:text-primary transition-colors">Privacy Policy</Link>
              <Link to="/terms" className="hover:text-primary transition-colors">Terms of Service</Link>
            </div>
          </div>
        </div>
        <div className="mt-8 pt-6 border-t border-border text-center text-xs sm:text-sm text-muted-foreground space-y-1">
          <div>© {new Date().getFullYear()} GymPoint. All rights reserved.</div>
          <div>
            Developed and maintained by{' '}
            <a
              href="https://www.rudranshdevelopment.com"
              target="_blank"
              rel="noreferrer"
              className="text-primary hover:underline"
            >
              Rudransh Infotech Private Limited
            </a>
            .
          </div>
        </div>
      </div>
    </footer>
  );
});
Footer.displayName = 'Footer';
export default Footer;
