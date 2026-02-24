import React from 'react';
import { Link } from 'react-router-dom';
import { Dumbbell } from 'lucide-react';

const Footer = React.forwardRef<HTMLElement, React.HTMLAttributes<HTMLElement>>((props, ref) => {
  return (
    <footer ref={ref} className="border-t border-border bg-card">
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
          <div>
            <Link to="/" className="flex items-center gap-2 font-display text-lg font-bold text-foreground mb-4">
              <div className="w-8 h-8 rounded-lg gradient-primary flex items-center justify-center">
                <Dumbbell className="w-4 h-4 text-primary-foreground" />
              </div>
              FitGenius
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
              <Link to="/careers" className="hover:text-primary transition-colors">Careers</Link>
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
        <div className="mt-10 pt-6 border-t border-border text-center text-sm text-muted-foreground">
          © {new Date().getFullYear()} FitGenius. All rights reserved.
        </div>
      </div>
    </footer>
  );
});
Footer.displayName = 'Footer';
Footer.displayName = 'Footer';
export default Footer;
