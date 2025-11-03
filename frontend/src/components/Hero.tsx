import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { ArrowRight, Zap } from 'lucide-react';

const Hero = () => {
  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden pt-16">
      {/* Animated background elements */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/10 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-secondary/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }} />
        <div className="absolute top-1/2 left-1/2 w-96 h-96 bg-accent/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '2s' }} />
      </div>

      <div className="container relative z-10 px-4">
        <div className="mx-auto max-w-4xl text-center">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-card/50 px-4 py-2 mb-8 backdrop-blur-sm">
            <Zap className="h-4 w-4 text-primary" />
            <span className="text-sm font-medium text-primary">Encrypted. Decentralized. Instant.</span>
          </div>

          {/* Main Title */}
          <h1 className="mb-6 text-6xl md:text-7xl lg:text-8xl font-bold tracking-tighter">
            <span className="inline-block bg-gradient-cyber bg-clip-text text-transparent neon-text">
              BLITZ PREDICT
            </span>
            <br />
            <span className="inline-block text-foreground">CIRCUIT</span>
          </h1>

          {/* Description */}
          <p className="mx-auto mb-8 max-w-2xl text-lg md:text-xl text-muted-foreground">
            Multi-match lightning prediction powered by fhEVM encryption.
            Choose Blaze, Echo, or Void across 2-8 matches. All predictions stay encrypted until reveal.
          </p>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            <Link to="/circuits">
              <Button
                size="lg"
                className="group bg-primary hover:bg-primary/90 text-primary-foreground shadow-neon-cyan font-bold px-8"
              >
                Launch Circuit
                <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
              </Button>
            </Link>
            <Button
              size="lg"
              variant="outline"
              className="border-secondary text-secondary hover:bg-secondary hover:text-secondary-foreground font-bold px-8"
            >
              Read Documentation
            </Button>
          </div>

          {/* Stats */}
          <div className="mt-16 grid grid-cols-3 gap-8 mx-auto max-w-2xl">
            <div className="space-y-2">
              <div className="text-3xl font-bold text-primary">2-8</div>
              <div className="text-sm text-muted-foreground">Matches Per Circuit</div>
            </div>
            <div className="space-y-2">
              <div className="text-3xl font-bold text-secondary">3</div>
              <div className="text-sm text-muted-foreground">Prediction Options</div>
            </div>
            <div className="space-y-2">
              <div className="text-3xl font-bold text-accent">100%</div>
              <div className="text-sm text-muted-foreground">Encrypted</div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom gradient fade */}
      <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-background to-transparent" />
    </section>
  );
};

export default Hero;
