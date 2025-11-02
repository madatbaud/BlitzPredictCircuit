const { ethers } = require("hardhat");

async function main() {
  console.log("Creating test circuits on Sepolia...\n");

  const contractAddress = "0x204da51397d5AbCAD1B67E89E0Cc05a519620C45";
  const BlitzPredictCircuit = await ethers.getContractAt("BlitzPredictCircuit", contractAddress);

  const testCircuits = [
    {
      circuitId: "nba-finals-2025",
      headline: "NBA Finals 2025 - Game Predictions",
      entryFee: ethers.parseEther("0.001"),
      duration: 3 * 24 * 60 * 60, // 3 days
      matchLabels: [
        "Game 1: Warriors vs Lakers",
        "Game 2: Celtics vs Heat",
        "Game 3: Nuggets vs Suns"
      ]
    },
    {
      circuitId: "crypto-price-week",
      headline: "Crypto Price Predictions - This Week",
      entryFee: ethers.parseEther("0.002"),
      duration: 7 * 24 * 60 * 60, // 7 days
      matchLabels: [
        "ETH: Above $3000?",
        "BTC: Above $60000?",
        "SOL: Above $100?"
      ]
    },
    {
      circuitId: "tech-earnings-q1",
      headline: "Tech Earnings Q1 - Beat Estimates?",
      entryFee: ethers.parseEther("0.0015"),
      duration: 14 * 24 * 60 * 60, // 14 days
      matchLabels: [
        "Apple Earnings",
        "Google Earnings",
        "Microsoft Earnings",
        "Amazon Earnings"
      ]
    },
    {
      circuitId: "weather-forecast",
      headline: "Weather Predictions - Next Week",
      entryFee: ethers.parseEther("0.0005"),
      duration: 2 * 24 * 60 * 60, // 2 days
      matchLabels: [
        "Monday: Sunny in SF?",
        "Tuesday: Rain in NYC?",
        "Wednesday: Snow in Boston?"
      ]
    },
    {
      circuitId: "quick-match-30min",
      headline: "Quick Match - 30 Minutes",
      entryFee: ethers.parseEther("0.0001"),
      duration: 30 * 60, // 30 minutes
      matchLabels: [
        "Coin Flip: Heads or Tails?",
        "Dice Roll: Even or Odd?"
      ]
    }
  ];

  for (const circuit of testCircuits) {
    try {
      console.log(`Creating circuit: ${circuit.circuitId}`);
      console.log(`  Headline: ${circuit.headline}`);
      console.log(`  Entry Fee: ${ethers.formatEther(circuit.entryFee)} ETH`);
      console.log(`  Duration: ${circuit.duration / 60 / 60} hours`);
      console.log(`  Matches: ${circuit.matchLabels.length}`);

      const tx = await BlitzPredictCircuit.createReplicaCircuit(
        circuit.circuitId,
        circuit.headline,
        circuit.entryFee,
        circuit.duration,
        circuit.matchLabels
      );

      console.log(`  Transaction hash: ${tx.hash}`);
      await tx.wait();
      console.log(`  ✅ Circuit created successfully!\n`);
    } catch (error) {
      if (error.message.includes("CircuitExists")) {
        console.log(`  ⚠️  Circuit already exists, skipping...\n`);
      } else {
        console.error(`  ❌ Error creating circuit:`, error.message);
        console.error(`  Full error:`, error);
        console.log("");
      }
    }
  }

  console.log("\n🎉 Test circuit creation complete!");
  console.log("\nCreated circuits:");
  testCircuits.forEach((c, i) => {
    console.log(`  ${i + 1}. ${c.circuitId} - ${c.headline}`);
  });

  console.log("\n📊 View all circuits:");
  const circuitIds = await BlitzPredictCircuit.listReplicaCircuitIds();
  console.log(`  Total circuits: ${circuitIds.length}`);
  circuitIds.forEach((id, i) => {
    console.log(`  ${i + 1}. ${id}`);
  });
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
