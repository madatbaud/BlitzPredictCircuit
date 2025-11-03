async function main() {
  console.log("Network:", hre.network.name);
  console.log("Network config:", hre.network.config);

  const provider = hre.ethers.provider;
  const network = await provider.getNetwork();
  console.log("ChainId from provider:", network.chainId.toString());
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
