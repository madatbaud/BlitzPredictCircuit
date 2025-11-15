# Blitz Predict Circuit

> **Privacy-Preserving Multi-Match Prediction Platform with Fully Homomorphic Encryption**

[![Live Demo](https://img.shields.io/badge/demo-live-brightgreen)](https://blitzpredictcircuit.vercel.app)
[![Solidity](https://img.shields.io/badge/Solidity-0.8.24-blue)](https://soliditylang.org/)
[![fhEVM](https://img.shields.io/badge/fhEVM-0.5.4-purple)](https://github.com/zama-ai/fhevm)
[![License](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

**Live Demo:** [https://blitzpredictcircuit.vercel.app](https://blitzpredictcircuit.vercel.app)

---

## Table of Contents

- [Overview](#overview)
- [Demo Video](#demo-video)
- [Key Features](#key-features)
- [How It Works](#how-it-works)
- [Technical Architecture](#technical-architecture)
- [Technology Stack](#technology-stack)
- [Smart Contract Architecture](#smart-contract-architecture)
- [Privacy Guarantees](#privacy-guarantees)
- [Getting Started](#getting-started)
- [Project Structure](#project-structure)
- [Deployment](#deployment)
- [Roadmap](#roadmap)
- [Contributing](#contributing)
- [License](#license)

---

## Overview

**Blitz Predict Circuit** is a decentralized, privacy-preserving prediction market platform that enables users to participate in multi-match prediction games (2-8 matches) with complete privacy guaranteed by **Fully Homomorphic Encryption (FHE)**. Each match has three possible outcomes (Blaze/Echo/Void), and participants submit encrypted confidence weights for their predictions without revealing their choices until settlement.

### The Problem

Traditional prediction markets suffer from several critical issues:
- **Front-running**: Visible bets allow others to copy winning strategies
- **Market manipulation**: Large bets influence participant behavior
- **Privacy concerns**: All predictions are public, exposing user strategies
- **Centralized control**: Requires trusted administrators to manage outcomes

### The Solution

Blitz Predict Circuit leverages **Zama's fhEVM** to enable:
- ✅ **Encrypted predictions**: All choices and confidence weights remain encrypted on-chain
- ✅ **Trustless settlement**: Deterministic pseudo-random results using blockhash
- ✅ **Permissionless creation**: Anyone can create prediction circuits without approval
- ✅ **Fair distribution**: Automatic prize distribution to perfect predictions
- ✅ **On-chain privacy**: Computations on encrypted data without decryption

---

## Demo Video

Watch the platform in action:

<div align="center">
  <video width="100%" controls>
    <source src="frontend/public/vedio.mp4" type="video/mp4">
  </video>
</div>

*The demo showcases circuit creation, encrypted prediction submission, settlement, and prize claiming.*

---

## Key Features

### 🔐 Privacy-First Design
- **Encrypted Predictions**: Confidence weights encrypted using fhEVM SDK
- **Hidden Choices**: Match selections remain secret until settlement
- **No Information Leakage**: Aggregate exposure values never decrypted

### ⚡ Permissionless & Trustless
- **No Admin Required**: Anyone can create circuits and trigger settlements
- **Deterministic Results**: Pseudo-random outcomes based on blockhash
- **Automatic Distribution**: Smart contract handles prize distribution

### 🎯 Flexible Configuration
- **2-8 Matches**: Support for multi-match prediction circuits
- **Custom Entry Fees**: Circuit creators set entry amounts
- **Duration Control**: 15 minutes to 72 hours duration windows
- **Adjustable Predictions**: Modify predictions before lockout

### 💰 Fair Economics
- **Winner-Take-All Pool**: Perfect predictions split the prize pool
- **Refund Mechanism**: Cancelled or pushed circuits refund all participants
- **Transparent Fees**: All costs visible on-chain

---

## How It Works

### 1️⃣ Create or Join Circuit
Anyone can create a new prediction circuit with 2-8 matches, setting entry fees and duration. Users can browse active circuits and join by paying the entry fee.

### 2️⃣ Submit Encrypted Predictions
Participants choose outcomes (Blaze/Echo/Void) for each match and assign encrypted confidence weights. The fhEVM SDK encrypts weights before submission, ensuring complete privacy.

### 3️⃣ Trigger Reveal
When the circuit duration expires, anyone can trigger settlement. The smart contract generates pseudo-random outcomes for each match using `keccak256(blockhash, circuitId, matchIndex)`.

### 4️⃣ Settle & Distribute
The contract automatically:
- Compares each entry's predictions against actual outcomes
- Identifies perfect prediction matches
- Distributes the prize pool equally among winners
- Marks the circuit as settled

### 5️⃣ Claim Rewards
Winners claim their share of the prize pool through `claimReplicaPrize()`. If the circuit is cancelled or pushed (no winners), participants can claim refunds via `claimReplicaRefund()`.

---

## Technical Architecture

### System Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                         Frontend (React)                         │
│  ┌────────────┐  ┌──────────────┐  ┌──────────────┐            │
│  │  Landing   │  │   Circuits   │  │    Create    │            │
│  │    Page    │  │  (Browse &   │  │   Circuit    │            │
│  │            │  │  Participate) │  │              │            │
│  └────────────┘  └──────────────┘  └──────────────┘            │
└────────────────────────────┬────────────────────────────────────┘
                             │
                    Wagmi v2 + RainbowKit
                             │
┌────────────────────────────┴────────────────────────────────────┐
│                    fhEVM SDK Integration                         │
│  ┌──────────────────────────────────────────────────────┐       │
│  │  Encryption: createEncryptedInput()                   │       │
│  │  Weight → euint64 → Proof Generation                  │       │
│  └──────────────────────────────────────────────────────┘       │
└────────────────────────────┬────────────────────────────────────┘
                             │
┌────────────────────────────┴────────────────────────────────────┐
│                   Ethereum Sepolia Testnet                       │
│  ┌──────────────────────────────────────────────────────┐       │
│  │         BlitzPredictCircuit Smart Contract            │       │
│  │  ┌────────────────────────────────────────────┐      │       │
│  │  │  Circuit Management (Create, Enter)        │      │       │
│  │  │  FHE Operations (Add, Sub on euint64)     │      │       │
│  │  │  Settlement Logic (Pseudo-random results) │      │       │
│  │  │  Prize Distribution (Claim/Refund)        │      │       │
│  │  └────────────────────────────────────────────┘      │       │
│  │                                                        │       │
│  │  State Storage:                                        │       │
│  │  - Circuit[] circuits (metadata, timing, pool)         │       │
│  │  - Match[] matches (outcomes, euint64 exposures)       │       │
│  │  - Entry[] entries (predictions, encrypted weights)    │       │
│  └──────────────────────────────────────────────────────┘       │
└─────────────────────────────────────────────────────────────────┘
```

### Data Flow Architecture

```
User Interaction Flow:
┌──────────┐
│  User    │
└────┬─────┘
     │
     ├─► 1. Create Circuit
     │   └─► Contract: createReplicaCircuit()
     │       └─► Emit: CircuitCreated
     │
     ├─► 2. Encrypt Predictions
     │   └─► Frontend: fhEVM SDK
     │       ├─► createEncryptedInput()
     │       ├─► add64(weight)
     │       └─► encrypt() → { data, proof }
     │
     ├─► 3. Submit Entry
     │   └─► Contract: enterReplicaCircuit(picks, encWeight, proof)
     │       ├─► Validate: picks.length == matchCount
     │       ├─► FHE.asEuint64(encWeight, proof)
     │       ├─► Update exposures: FHE.add(exposure, weight)
     │       └─► Emit: EntryPlaced
     │
     ├─► 4. Trigger Settlement
     │   └─► Contract: settleReplicaCircuit()
     │       ├─► Check: block.timestamp >= lockTime
     │       ├─► Generate outcomes: keccak256(blockhash, circuitId, matchIndex) % 3
     │       ├─► Count winners: compare picks vs outcomes
     │       └─► Emit: CircuitSettled
     │
     └─► 5. Claim Rewards
         └─► Contract: claimReplicaPrize()
             ├─► Validate: isWinner && !claimed
             ├─► Calculate: prizePool / winnerCount
             ├─► Transfer ETH
             └─► Emit: PrizeClaimed
```

---

## Technology Stack

### Smart Contracts
| Technology | Version | Purpose |
|-----------|---------|---------|
| **Solidity** | 0.8.24 | Smart contract language |
| **@fhevm/solidity** | 0.9.1 | Fully homomorphic encryption library |
| **Hardhat** | 2.26.3 | Development environment |
| **@fhevm/hardhat-plugin** | 0.3.0-1 | FHE Hardhat integration |
| **@zama-fhe/relayer-sdk** | 0.3.0-5 | FHE operations SDK |
| **Ethers.js** | 6.13.0 | Ethereum library |

### Frontend
| Technology | Version | Purpose |
|-----------|---------|---------|
| **React** | 18.3.1 | UI framework |
| **TypeScript** | 5.8.3 | Type-safe development |
| **Vite** | 5.4.19 | Build tool and dev server |
| **Wagmi** | 2.19.4 | Ethereum interactions |
| **RainbowKit** | 2.2.9 | Wallet connection UI |
| **TailwindCSS** | 3.4.17 | Styling framework |
| **shadcn/ui** | Latest | Component library |
| **Sonner** | 1.7.4 | Toast notifications |
| **React Router** | 6.30.1 | Client-side routing |

### Deployment & Infrastructure
| Technology | Purpose |
|-----------|---------|
| **Vercel** | Frontend hosting with SPA routing |
| **Sepolia** | Ethereum testnet deployment |
| **Etherscan** | Contract verification and explorer |

---

## Smart Contract Architecture

### Core Contract: `BlitzPredictCircuit.sol`

```solidity
contract BlitzPredictCircuit {
    // ============ Data Structures ============

    struct ReplicaCircuit {
        string circuitId;           // Unique identifier
        string headline;            // Display name
        uint256 entryFee;          // Entry cost in wei
        uint64 lockTime;           // Deadline for predictions
        uint16 matchCount;         // Number of matches (2-8)
        uint16 entryCount;         // Total participants
        uint256 prizePool;         // Accumulated entry fees
        bool settled;              // Settlement status
        bool cancelled;            // Cancellation flag
        bool pushAll;             // No winners flag
        uint16 winnerCount;       // Count of perfect predictions
    }

    struct ReplicaMatch {
        string label;              // Match description
        euint64 blazeExposure;    // Encrypted confidence for Blaze
        euint64 echoExposure;     // Encrypted confidence for Echo
        euint64 voidExposure;     // Encrypted confidence for Void
        uint8 winningOutcome;     // 0=Blaze, 1=Echo, 2=Void (after settlement)
    }

    struct ReplicaEntry {
        address user;              // Participant address
        uint8[] picks;            // Predictions [0,1,2] array
        euint64 weightCipher;     // Encrypted confidence weight
        bool claimed;             // Reward claim status
        bool isWinner;           // Perfect prediction flag
    }

    // ============ Core Functions ============

    function createReplicaCircuit(
        string calldata circuitId,
        string calldata headline,
        uint256 entryFee,
        uint64 duration,
        string[] calldata matchLabels
    ) external;

    function enterReplicaCircuit(
        string calldata circuitId,
        uint8[] calldata picks,
        einput encryptedWeight,
        bytes calldata proof
    ) external payable;

    function adjustReplicaEntry(
        string calldata circuitId,
        uint8[] calldata picks,
        einput encryptedWeight,
        bytes calldata proof
    ) external;

    function settleReplicaCircuit(
        string calldata circuitId
    ) external;

    function claimReplicaPrize(
        string calldata circuitId
    ) external;

    function claimReplicaRefund(
        string calldata circuitId
    ) external;
}
```

### FHE Operations Explained

**Encrypted Exposure Tracking:**
```solidity
// Initialize encrypted values for each outcome
euint64 blazeExposure = FHE.asEuint64(0);
euint64 echoExposure = FHE.asEuint64(0);
euint64 voidExposure = FHE.asEuint64(0);

// Grant contract permission to perform operations
FHE.allowThis(blazeExposure);
FHE.allowThis(echoExposure);
FHE.allowThis(voidExposure);

// Add encrypted weight to chosen outcome
if (picks[i] == 0) {
    matches[matchKey].blazeExposure = FHE.add(
        matches[matchKey].blazeExposure,
        weightCipher
    );
}
```

**Privacy Preservation:**
- All confidence weights remain encrypted as `euint64`
- Aggregate exposures never decrypted on-chain
- Predictions only revealed during settlement comparison
- No information leakage about betting patterns

---

## Privacy Guarantees

### What Remains Private

✅ **Individual Confidence Weights**: Encrypted as `euint64`, never decrypted
✅ **Aggregate Betting Patterns**: Exposure sums computed in encrypted space
✅ **Pre-Settlement Predictions**: Picks stored but outcomes unknown until settlement
✅ **Strategic Information**: No visibility into other participants' choices

### What Becomes Public

❌ **Circuit Metadata**: Entry fee, duration, match count (necessary for participation)
❌ **Participant Count**: Total entries visible for pool size transparency
❌ **Post-Settlement Outcomes**: Match results revealed after locktime
❌ **Winner Status**: Whether each entry won (but not their specific weights)

### Security Model

**Threat Model:**
- ✅ Protects against front-running attacks
- ✅ Prevents bet copying and market manipulation
- ✅ Ensures fair pseudo-random settlement
- ⚠️ Assumes fhEVM SDK correctness and node security
- ⚠️ Blockhash-based randomness (predictable 1 block ahead)

**Future Enhancements:**
- Chainlink VRF for provably fair randomness
- Oracle integration for real-world event results
- Public exposure decryption with `FHE.makePubliclyDecryptable()`

---

## Getting Started

### Prerequisites

- Node.js 18+ and npm/yarn
- MetaMask or compatible Web3 wallet
- Sepolia testnet ETH ([faucet](https://sepoliafaucet.com/))

### Installation

1. **Clone the repository**
```bash
git clone https://github.com/yourusername/BlitzPredictCircuit.git
cd BlitzPredictCircuit
```

2. **Install dependencies**
```bash
# Install contract dependencies
npm install

# Install frontend dependencies
cd frontend
npm install
```

3. **Configure environment**
```bash
# Root .env
cp .env.example .env
# Add your private key and RPC URL

# Frontend .env
cd frontend
cp .env.example .env
# Configure if needed
```

4. **Compile contracts**
```bash
npx hardhat compile
```

5. **Deploy to Sepolia**
```bash
SEPOLIA_RPC_URL="https://ethereum-sepolia-rpc.publicnode.com" \
PRIVATE_KEY="your-private-key" \
npx hardhat run scripts/deploy.js --network sepolia
```

6. **Update frontend configuration**
```typescript
// frontend/src/constants/contracts.ts
export const BLITZ_PREDICT_CIRCUIT_ADDRESS = "0xYourDeployedAddress";
```

7. **Start development server**
```bash
cd frontend
npm run dev
```

8. **Open in browser**
```
http://localhost:5173
```

### Creating Test Circuits

```bash
SEPOLIA_RPC_URL="https://ethereum-sepolia-rpc.publicnode.com" \
PRIVATE_KEY="your-private-key" \
npx hardhat run scripts/create-test-circuits.js --network sepolia
```

---

## Project Structure

```
BlitzPredictCircuit/
├── contracts/
│   └── BlitzPredictCircuit.sol      # Main smart contract
├── scripts/
│   ├── deploy.js                     # Deployment script
│   └── create-test-circuits.js       # Test data creation
├── test/
│   └── BlitzPredictCircuit.test.js   # Contract tests
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Navbar.tsx            # Navigation bar
│   │   │   ├── Hero.tsx              # Landing hero section
│   │   │   ├── Features.tsx          # Features showcase
│   │   │   ├── HowItWorks.tsx        # Process explanation
│   │   │   ├── Roadmap.tsx           # Project roadmap
│   │   │   └── Footer.tsx            # Footer component
│   │   ├── pages/
│   │   │   ├── Landing.tsx           # Home page
│   │   │   ├── Circuits.tsx          # Browse & participate
│   │   │   └── CreateCircuit.tsx     # Circuit creation
│   │   ├── hooks/
│   │   │   └── useCircuit.ts         # Contract interaction hooks
│   │   ├── lib/
│   │   │   └── fhe.ts                # FHE SDK initialization
│   │   ├── constants/
│   │   │   └── contracts.ts          # Contract addresses & ABIs
│   │   └── App.tsx                   # Main app component
│   ├── public/
│   │   └── vedio.mp4                 # Demo video
│   └── package.json
├── hardhat.config.js                 # Hardhat configuration
├── vercel.json                       # Vercel deployment config
└── README.md
```

---

## Deployment

### Smart Contract Deployment

**Sepolia Testnet:**
```bash
SEPOLIA_RPC_URL="https://ethereum-sepolia-rpc.publicnode.com" \
PRIVATE_KEY="your-private-key" \
npx hardhat run scripts/deploy.js --network sepolia
```

**Contract Address:** `0x32Ff338fAC496f783dBb66234EC28ce5472018D7`
**Etherscan:** [View on Sepolia Etherscan](https://sepolia.etherscan.io/address/0x32Ff338fAC496f783dBb66234EC28ce5472018D7)

### Frontend Deployment (Vercel)

1. **Build the frontend**
```bash
cd frontend
npm run build
```

2. **Deploy to Vercel**
```bash
vercel --prod
```

3. **Configure SPA routing**
The `vercel.json` configuration ensures proper SPA routing:
```json
{
  "buildCommand": "cd frontend && npm install && npm run build",
  "outputDirectory": "frontend/dist",
  "rewrites": [
    { "source": "/(.*)", "destination": "/index.html" }
  ]
}
```

**Live URL:** [https://blitzpredictcircuit.vercel.app](https://blitzpredictcircuit.vercel.app)

---

## Roadmap

### Phase 1: Foundation ✅ (Completed)

**Goal:** Establish core functionality with self-hosted FHE encryption

- [x] Smart contract development with fhEVM integration
- [x] Multi-match prediction logic (2-8 matches)
- [x] Encrypted confidence weight system
- [x] Pseudo-random settlement mechanism
- [x] Frontend dApp with React + TypeScript
- [x] Wallet integration (RainbowKit + Wagmi v2)
- [x] Sepolia testnet deployment
- [x] Production deployment on Vercel

**Deliverables:**
- Functional smart contract on Sepolia
- User-friendly web interface
- Complete documentation
- Demo video

---

### Phase 2: Oracle Integration 🔄 (In Progress)

**Goal:** Enable real-world event resolution and provable randomness

- [ ] Integrate Chainlink VRF for verifiable random outcomes
- [ ] Implement Chainlink Functions for oracle-based result fetching
- [ ] Add support for real sports/esports event data
- [ ] Build oracle adapters for multiple data sources
- [ ] Automated settlement based on external events
- [ ] Enhanced security with cryptographic randomness

**Deliverables:**
- Chainlink VRF integration
- Multi-oracle result aggregation
- Real-time event tracking
- Automated settlement triggers

---

### Phase 3: DAO Governance 📅 (Planned)

**Goal:** Decentralize platform control with community governance

- [ ] Launch governance token (BLITZ)
- [ ] Implement DAO voting mechanism
- [ ] Community-controlled circuit parameters
- [ ] Treasury management for platform fees
- [ ] Staking rewards for governance participants
- [ ] Mainnet deployment on Ethereum/Polygon
- [ ] Cross-chain expansion

**Deliverables:**
- Governance token contract
- DAO voting platform
- Mainnet launch
- Multi-chain support

---

## Contributing

We welcome contributions from the community! Here's how you can help:

### Development Process

1. **Fork the repository**
2. **Create a feature branch**
   ```bash
   git checkout -b feature/amazing-feature
   ```
3. **Commit your changes**
   ```bash
   git commit -m "Add amazing feature"
   ```
4. **Push to your fork**
   ```bash
   git push origin feature/amazing-feature
   ```
5. **Open a Pull Request**

### Contribution Areas

- 🐛 Bug fixes and issue reports
- ✨ New features and enhancements
- 📝 Documentation improvements
- 🧪 Test coverage expansion
- 🎨 UI/UX improvements
- 🔒 Security audits and recommendations

### Code Style

- Follow existing code formatting
- Add comments for complex logic
- Include tests for new features
- Update documentation as needed

---

## Testing

### Smart Contract Tests

```bash
npx hardhat test
```

**Test Coverage:**
- Circuit creation and validation
- Entry submission with FHE encryption
- Entry adjustment before locktime
- Settlement logic and winner detection
- Prize distribution and refund mechanics
- Edge cases and error handling

### Frontend Testing

```bash
cd frontend
npm run test
```

---

## Security Considerations

### Auditing Status
⚠️ **Not Audited**: This project is experimental and has not undergone professional security audits.

### Known Limitations
- Blockhash-based randomness is predictable 1 block in advance
- Front-end encryption relies on user's client-side FHE SDK
- Smart contract has not been formally verified
- Testnet deployment only - not suitable for mainnet without audits

### Recommendations
- Only use testnet ETH
- Do not deploy to mainnet without thorough audits
- Review all smart contract code before use
- Use hardware wallets for any real-value transactions

---

## License

This project is licensed under the **MIT License** - see the [LICENSE](LICENSE) file for details.

---

## Acknowledgments

- **Zama** for fhEVM and fully homomorphic encryption technology
- **Ethereum Foundation** for Sepolia testnet infrastructure
- **Rainbow** for excellent wallet connection UX
- **shadcn** for beautiful UI component library
- **Vercel** for seamless frontend deployment

---

## Contact & Resources

- **Live Demo:** [https://blitzpredictcircuit.vercel.app](https://blitzpredictcircuit.vercel.app)
- **GitHub:** [Repository Link](#)
- **Documentation:** [This README](#)
- **Issues:** [GitHub Issues](#)

---

<div align="center">

**Built with ❤️ using Zama's fhEVM**

*Bringing privacy to prediction markets, one encrypted bet at a time.*

</div>
