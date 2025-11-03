import { ConnectButton } from '@rainbow-me/rainbowkit';
import { Link, useLocation } from 'react-router-dom';
import { Zap } from 'lucide-react';

const Navbar = () => {
  const location = useLocation();
  const isHome = location.pathname === '/';

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 border-b border-primary/20 bg-background/80 backdrop-blur-xl">
      <div className="container mx-auto px-4">
        <div className="flex h-16 items-center justify-between">
          <Link to="/" className="flex items-center gap-2 hover:opacity-80 transition-opacity">
            <Zap className="h-6 w-6 text-primary" style={{ filter: 'drop-shadow(0 0 8px hsl(var(--primary)))' }} />
            <span className="text-xl font-bold tracking-wider text-primary neon-text">
              BLITZ PREDICT CIRCUIT
            </span>
          </Link>

          <div className="flex items-center gap-6">
            {isHome ? (
              <>
                <a href="#features" className="text-sm font-medium text-foreground/80 hover:text-primary transition-colors">
                  Features
                </a>
                <a href="#how-it-works" className="text-sm font-medium text-foreground/80 hover:text-primary transition-colors">
                  How It Works
                </a>
              </>
            ) : (
              <>
                <Link to="/circuits" className="text-sm font-medium text-foreground/80 hover:text-primary transition-colors">
                  Circuits
                </Link>
                <Link to="/create" className="text-sm font-medium text-foreground/80 hover:text-primary transition-colors">
                  Create
                </Link>
              </>
            )}
            <ConnectButton />
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
