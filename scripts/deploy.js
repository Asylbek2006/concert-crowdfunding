const hre = require("hardhat");

async function main() {
  console.log("Starting deployment...\n");
  
  // Get deployer account
  const [deployer] = await hre.ethers.getSigners();
  console.log("Deploying contracts with account:", deployer.address);
  
  const balance = await hre.ethers.provider.getBalance(deployer.address);
  console.log("Account balance:", hre.ethers.formatEther(balance), "ETH\n");
  
  // Deploy MusicFestivalToken
  console.log("Deploying MusicFestivalToken...");
  const MusicFestivalToken = await hre.ethers.getContractFactory("MusicFestivalToken");
  const token = await MusicFestivalToken.deploy();
  await token.waitForDeployment();
  const tokenAddress = await token.getAddress();
  console.log("✓ MusicFestivalToken deployed to:", tokenAddress);
  
  // Deploy ConcertCrowdfunding
  console.log("\nDeploying ConcertCrowdfunding...");
  const ConcertCrowdfunding = await hre.ethers.getContractFactory("ConcertCrowdfunding");
  const crowdfunding = await ConcertCrowdfunding.deploy(tokenAddress);
  await crowdfunding.waitForDeployment();
  const crowdfundingAddress = await crowdfunding.getAddress();
  console.log("✓ ConcertCrowdfunding deployed to:", crowdfundingAddress);
  
  // Transfer token ownership to crowdfunding contract
  console.log("\nTransferring token ownership to ConcertCrowdfunding contract...");
  const transferTx = await token.transferOwnership(crowdfundingAddress);
  await transferTx.wait();
  console.log("✓ Ownership transferred successfully!");
  
  // Display deployment summary
  console.log("\n" + "=".repeat(60));
  console.log("DEPLOYMENT SUMMARY");
  console.log("=".repeat(60));
  console.log("Network:", hre.network.name);
  console.log("Deployer:", deployer.address);
  console.log("MusicFestivalToken:", tokenAddress);
  console.log("ConcertCrowdfunding:", crowdfundingAddress);
  console.log("=".repeat(60));
  
  // Save deployment addresses
  const fs = require("fs");
  const deploymentInfo = {
    network: hre.network.name,
    deployer: deployer.address,
    timestamp: new Date().toISOString(),
    contracts: {
      MusicFestivalToken: tokenAddress,
      ConcertCrowdfunding: crowdfundingAddress
    }
  };
  
  fs.writeFileSync(
    "deployment-addresses.json",
    JSON.stringify(deploymentInfo, null, 2)
  );
  console.log("\n✓ Deployment addresses saved to deployment-addresses.json");
  
  console.log("\n⚠️  IMPORTANT: Update frontend/js/config.js with these addresses!");
  console.log("\nDeployment completed successfully! 🎉\n");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
