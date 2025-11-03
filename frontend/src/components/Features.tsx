import { Flame, Radio, Hexagon, Lock, Users, Zap } from 'lucide-react';
import { Card } from '@/components/ui/card';

const Features = () => {
  const predictionTypes = [
    {
      icon: Flame,
      name: 'BLAZE',
      description: 'High intensity prediction path',
      color: 'primary',
      gradient: 'gradient-blaze'
    },
    {
      icon: Radio,
      name: 'ECHO',
      description: 'Resonant frequency prediction',
      color: 'secondary',
      gradient: 'gradient-echo'
    },
    {
      icon: Hexagon,
      name: 'VOID',
      description: 'Quantum uncertainty state',
      color: 'accent',
      gradient: 'gradient-void'
    }
  ];

  const features = [
    {
      icon: Lock,
      title: 'Fully Encrypted',
      description: 'All predictions encrypted via fhEVM SDK until reveal',
    },
    {
      icon: Users,
      title: 'Permissionless',
      description: 'Anyone can create circuits, enter, and trigger settlements',
    },
    {
      icon: Zap,
      title: 'Lightning Fast',
      description: 'Instant predictions across 2-8 matches simultaneously',
    }
  ];

  return (
    <section id="features" className="py-24 relative">
      <div className="container px-4">
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold mb-4">
            <span className="bg-gradient-cyber bg-clip-text text-transparent">
              Three Paths
            </span>
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Every match offers three possible outcomes. Choose wisely across all circuits.
          </p>
        </div>

        {/* Prediction Types */}
        <div className="grid md:grid-cols-3 gap-6 mb-24">
          {predictionTypes.map((type) => {
            const Icon = type.icon;
            return (
              <Card 
                key={type.name}
                className="relative group overflow-hidden border-2 hover:scale-105 transition-all duration-300"
                style={{ 
                  borderColor: `hsl(var(--${type.color}))`,
                  background: `linear-gradient(135deg, hsl(var(--card)), hsl(var(--${type.color}) / 0.1))`
                }}
              >
                <div className="p-8 space-y-4">
                  <Icon 
                    className="h-12 w-12 mb-4" 
                    style={{ 
                      color: `hsl(var(--${type.color}))`,
                      filter: `drop-shadow(0 0 12px hsl(var(--${type.color})))`
                    }} 
                  />
                  <h3 className="text-2xl font-bold tracking-wider" style={{ color: `hsl(var(--${type.color}))` }}>
                    {type.name}
                  </h3>
                  <p className="text-muted-foreground">{type.description}</p>
                </div>
                <div 
                  className="absolute inset-0 opacity-0 group-hover:opacity-20 transition-opacity duration-300"
                  style={{ background: `var(--${type.gradient})` }}
                />
              </Card>
            );
          })}
        </div>

        {/* Core Features */}
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold">
            Core <span className="text-primary">Features</span>
          </h2>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {features.map((feature) => {
            const Icon = feature.icon;
            return (
              <Card key={feature.title} className="border-border/50 bg-card/50 backdrop-blur-sm hover:border-primary/50 transition-all duration-300">
                <div className="p-6 space-y-4">
                  <Icon className="h-10 w-10 text-primary" />
                  <h3 className="text-xl font-bold">{feature.title}</h3>
                  <p className="text-muted-foreground">{feature.description}</p>
                </div>
              </Card>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default Features;
