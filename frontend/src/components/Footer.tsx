import { Github, Twitter, FileText } from 'lucide-react';

const Footer = () => {
  return (
    <footer className="border-t border-border/50 py-12">
      <div className="container px-4">
        <div className="flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="text-center md:text-left">
            <h3 className="text-xl font-bold mb-2">
              <span className="bg-gradient-cyber bg-clip-text text-transparent">
                BLITZ PREDICT CIRCUIT
              </span>
            </h3>
            <p className="text-sm text-muted-foreground">
              Encrypted predictions. Decentralized settlement.
            </p>
          </div>

          <div className="flex gap-6">
            <a 
              href="#" 
              className="text-muted-foreground hover:text-primary transition-colors"
              aria-label="GitHub"
            >
              <Github className="h-6 w-6" />
            </a>
            <a 
              href="#" 
              className="text-muted-foreground hover:text-secondary transition-colors"
              aria-label="Twitter"
            >
              <Twitter className="h-6 w-6" />
            </a>
            <a 
              href="#" 
              className="text-muted-foreground hover:text-accent transition-colors"
              aria-label="Documentation"
            >
              <FileText className="h-6 w-6" />
            </a>
          </div>
        </div>

        <div className="mt-8 pt-8 border-t border-border/30 text-center text-sm text-muted-foreground">
          <p>© 2024 Blitz Predict Circuit. All rights reserved. Built with fhEVM.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
