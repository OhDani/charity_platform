import { ethers } from "hardhat";
import * as fs from "fs";

async function main() {
  console.log("🚀 Deploying CharityCampaign Contract...\n");

  // Lấy thông tin deployer
  const [deployer] = await ethers.getSigners();
  const balance = await ethers.provider.getBalance(deployer.address);
  
  console.log("📍 Network:", (await ethers.provider.getNetwork()).name);
  console.log("👤 Deployer:", deployer.address);
  console.log("💰 Balance:", ethers.formatEther(balance), "POL\n");
  
  // Kiểm tra balance
  if (balance < ethers.parseEther("0.01")) {
    console.log("⚠️  WARNING: Low balance!");
    console.log("   Get test POL: https://faucet.polygon.technology/\n");
  }
  
  console.log("⏳ Deploying contract...");
  
  // Deploy contract
  const CharityCampaign = await ethers.getContractFactory("CharityCampaign");
  const contract = await CharityCampaign.deploy();
  
  await contract.waitForDeployment();
  
  const address = await contract.getAddress();
  const txHash = contract.deploymentTransaction()?.hash;
  
  console.log("\n✅ Contract deployed successfully!");
  console.log("📍 Address:", address);
  console.log("🔗 Transaction:", txHash);
  console.log("🌐 Explorer:", `https://amoy.polygonscan.com/address/${address}`);
  
  console.log("\n📝 SAVE THIS ADDRESS:");
  console.log(`   CONTRACT_ADDRESS_AMOY=${address}`);
  
  // Lưu deployment info
  const deploymentInfo = {
    network: "Polygon Amoy Testnet",
    chainId: 80002,
    contractName: "CharityCampaign",
    contractAddress: address,
    deployer: deployer.address,
    deployerBalance: ethers.formatEther(balance),
    transactionHash: txHash,
    blockExplorer: `https://amoy.polygonscan.com/address/${address}`,
    deployedAt: new Date().toISOString()
  };
  
  fs.writeFileSync(
    "deployment-info.json",
    JSON.stringify(deploymentInfo, null, 2)
  );
  
  console.log("\n💾 Saved to: deployment-info.json");
  
  // Lưu ABI
  const artifact = await ethers.getContractFactory("CharityCampaign");
  const abi = artifact.interface.formatJson();
  
  fs.writeFileSync("CharityCampaign-ABI.json", abi);
  console.log("📄 ABI saved to: CharityCampaign-ABI.json");
  
  console.log("\n🎉 Deployment complete!\n");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("\n❌ Deployment failed:");
    console.error(error);
    process.exit(1);
  });