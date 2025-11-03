import { Card } from '@/components/ui/card';
import { FileCode, Lock, Eye, Trophy } from 'lucide-react';

const HowItWorks = () => {
  const steps = [
    {
      icon: FileCode,
      number: '01',
      title: 'Create or Join Circuit',
      description: 'Anyone can create a new prediction circuit with 2-8 matches, or join an existing one. No admin approval needed.'
    },
    {
      icon: Lock,
      number: '02',
      title: 'Submit Encrypted Predictions',
      description: 'Choose Blaze, Echo, or Void for each match. Your predictions are encrypted using fhEVM SDK before submission.'
    },
    {
      icon: Eye,
      number: '03',
      title: 'Trigger Reveal',
      description: 'When matches conclude, anyone can trigger the decryption and reveal all encrypted predictions.'
    },
    {
      icon: Trophy,
      number: '04',
      title: 'Settle & Distribute',
      description: 'Smart contract automatically calculates winners based on weighted predictions and distributes rewards.'
    }
  ];

  return (
    <section id="how-it-works" className="py-24 relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute inset-0 opacity-30">
        <div className="absolute top-0 left-1/4 w-px h-full bg-gradient-to-b from-transparent via-primary to-transparent" />
        <div className="absolute top-0 left-2/4 w-px h-full bg-gradient-to-b from-transparent via-secondary to-transparent" />
        <div className="absolute top-0 left-3/4 w-px h-full bg-gradient-to-b from-transparent via-accent to-transparent" />
      </div>

      <div className="container px-4 relative z-10">
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold mb-4">
            How It <span className="bg-gradient-cyber bg-clip-text text-transparent">Works</span>
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Four simple steps to participate in encrypted, decentralized predictions
          </p>
        </div>

        {/* Demo Video Section */}
        <div className="max-w-4xl mx-auto mb-16">
          <Card className="relative border-2 border-primary/30 bg-card/50 backdrop-blur-sm overflow-hidden group">
            <div className="aspect-video w-full bg-gradient-to-br from-background to-muted relative">
              <video
                controls
                className="w-full h-full object-cover"
              >
                <source src="/vedio.mp4" type="video/mp4" />
                Your browser does not support the video tag.
              </video>
            </div>
          </Card>
        </div>

        <div className="max-w-4xl mx-auto space-y-8">
          {steps.map((step, index) => {
            const Icon = step.icon;
            const colors = ['primary', 'secondary', 'accent', 'primary'];
            const color = colors[index];

            return (
              <Card
                key={step.number}
                className="relative border-2 bg-card/50 backdrop-blur-sm overflow-hidden group hover:scale-[1.02] transition-all duration-300"
                style={{ borderColor: `hsl(var(--${color}) / 0.5)` }}
              >
                <div className="flex flex-col md:flex-row gap-6 p-8">
                  {/* Number */}
                  <div className="flex-shrink-0">
                    <div
                      className="w-16 h-16 rounded-full flex items-center justify-center text-2xl font-bold border-2"
                      style={{
                        borderColor: `hsl(var(--${color}))`,
                        color: `hsl(var(--${color}))`,
                        boxShadow: `0 0 20px hsl(var(--${color}) / 0.5)`
                      }}
                    >
                      {step.number}
                    </div>
                  </div>

                  {/* Content */}
                  <div className="flex-1 space-y-3">
                    <div className="flex items-center gap-3">
                      <Icon
                        className="h-6 w-6"
                        style={{
                          color: `hsl(var(--${color}))`,
                          filter: `drop-shadow(0 0 8px hsl(var(--${color})))`
                        }}
                      />
                      <h3 className="text-2xl font-bold" style={{ color: `hsl(var(--${color}))` }}>
                        {step.title}
                      </h3>
                    </div>
                    <p className="text-muted-foreground text-lg">
                      {step.description}
                    </p>
                  </div>
                </div>

                {/* Hover effect */}
                <div
                  className="absolute inset-0 opacity-0 group-hover:opacity-10 transition-opacity duration-300"
                  style={{ background: `hsl(var(--${color}))` }}
                />
              </Card>
            );
          })}
        </div>

        {/* Tech Stack Info */}
        <div className="mt-16 text-center">
          <Card className="inline-block border-primary/30 bg-card/50 backdrop-blur-sm px-8 py-4">
            <p className="text-muted-foreground">
              Powered by <span className="text-primary font-bold">fhEVM SDK</span> for fully homomorphic encryption
            </p>
          </Card>
        </div>
      </div>
    </section>
  );
};

export default HowItWorks;
