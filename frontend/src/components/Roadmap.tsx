import { Card } from '@/components/ui/card';
import { Rocket, Network, Users, Check } from 'lucide-react';

const Roadmap = () => {
  const phases = [
    {
      phase: 'Phase 1',
      title: 'Foundation',
      status: 'completed',
      icon: Rocket,
      items: [
        'Core smart contract development with FHE encryption',
        'Multi-match prediction system (2-8 matches)',
        'Encrypted weight-based betting mechanism',
        'Basic frontend with circuit creation & entry',
        'Sepolia testnet deployment',
      ],
    },
    {
      phase: 'Phase 2',
      title: 'Oracle Integration',
      status: 'in-progress',
      icon: Network,
      items: [
        'Chainlink oracle integration for automated result feeds',
        'Real-time sports data integration',
        'Automated settlement with verified results',
        'Multi-source oracle consensus mechanism',
        'Enhanced circuit types (sports, crypto, events)',
      ],
    },
    {
      phase: 'Phase 3',
      title: 'DAO Governance',
      status: 'planned',
      icon: Users,
      items: [
        'Community governance token launch',
        'DAO-controlled circuit parameters',
        'Decentralized dispute resolution',
        'Treasury management for rewards pool',
        'Mainnet deployment with full governance',
      ],
    },
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return 'primary';
      case 'in-progress':
        return 'secondary';
      case 'planned':
        return 'accent';
      default:
        return 'muted';
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'completed':
        return 'Completed';
      case 'in-progress':
        return 'In Progress';
      case 'planned':
        return 'Planned';
      default:
        return '';
    }
  };

  return (
    <section id="roadmap" className="py-24 relative">
      <div className="container px-4">
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold mb-4">
            Project <span className="bg-gradient-cyber bg-clip-text text-transparent">Roadmap</span>
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Our journey to build the future of privacy-preserving predictions
          </p>
        </div>

        <div className="max-w-6xl mx-auto grid md:grid-cols-3 gap-8">
          {phases.map((phase, index) => {
            const Icon = phase.icon;
            const color = getStatusColor(phase.status);
            const statusLabel = getStatusLabel(phase.status);

            return (
              <Card
                key={phase.phase}
                className="relative border-2 bg-card/50 backdrop-blur-sm overflow-hidden group hover:scale-[1.02] transition-all duration-300"
                style={{ borderColor: `hsl(var(--${color}) / 0.5)` }}
              >
                {/* Status Badge */}
                <div className="absolute top-4 right-4">
                  <div
                    className="px-3 py-1 rounded-full text-xs font-bold border"
                    style={{
                      borderColor: `hsl(var(--${color}))`,
                      color: `hsl(var(--${color}))`,
                      backgroundColor: `hsl(var(--${color}) / 0.1)`,
                    }}
                  >
                    {statusLabel}
                  </div>
                </div>

                <div className="p-8 space-y-6">
                  {/* Header */}
                  <div className="space-y-3">
                    <div
                      className="w-14 h-14 rounded-xl flex items-center justify-center border-2"
                      style={{
                        borderColor: `hsl(var(--${color}))`,
                        backgroundColor: `hsl(var(--${color}) / 0.1)`,
                      }}
                    >
                      <Icon
                        className="h-7 w-7"
                        style={{
                          color: `hsl(var(--${color}))`,
                          filter: `drop-shadow(0 0 8px hsl(var(--${color})))`,
                        }}
                      />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-muted-foreground">
                        {phase.phase}
                      </p>
                      <h3
                        className="text-2xl font-bold"
                        style={{ color: `hsl(var(--${color}))` }}
                      >
                        {phase.title}
                      </h3>
                    </div>
                  </div>

                  {/* Items */}
                  <ul className="space-y-3">
                    {phase.items.map((item, idx) => (
                      <li key={idx} className="flex gap-3 text-sm">
                        <Check
                          className="h-5 w-5 flex-shrink-0 mt-0.5"
                          style={{
                            color:
                              phase.status === 'completed'
                                ? `hsl(var(--${color}))`
                                : 'hsl(var(--muted-foreground))',
                          }}
                        />
                        <span
                          className={
                            phase.status === 'completed'
                              ? 'text-foreground'
                              : 'text-muted-foreground'
                          }
                        >
                          {item}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Connector Line (not for last card) */}
                {index < phases.length - 1 && (
                  <div className="hidden md:block absolute top-1/2 -right-8 w-8 h-0.5 bg-gradient-to-r from-primary/50 to-transparent" />
                )}

                {/* Hover effect */}
                <div
                  className="absolute inset-0 opacity-0 group-hover:opacity-5 transition-opacity duration-300"
                  style={{ background: `hsl(var(--${color}))` }}
                />
              </Card>
            );
          })}
        </div>

        {/* Bottom Note */}
        <div className="mt-12 text-center">
          <p className="text-sm text-muted-foreground">
            Roadmap is subject to change based on community feedback and technical developments
          </p>
        </div>
      </div>
    </section>
  );
};

export default Roadmap;
