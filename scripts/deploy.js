const { ethers } = require("hardhat");

async function main() {
  console.log("Deploying BlitzPredictCircuit contract...");

  const BlitzPredictCircuit = await ethers.getContractFactory("BlitzPredictCircuit");
  const blitzPredictCircuit = await BlitzPredictCircuit.deploy();
  await blitzPredictCircuit.waitForDeployment();

  const address = await blitzPredictCircuit.getAddress();
  console.log("BlitzPredictCircuit deployed to:", address);
  console.log("\nUpdate your frontend's contracts.ts with:");
  console.log(`export const BLITZ_PREDICT_CIRCUIT_ADDRESS = "${address}";`);
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
