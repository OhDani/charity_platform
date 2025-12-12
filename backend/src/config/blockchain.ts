import { ethers } from 'ethers';
import { config } from './env';
import CharityCampaignABI from './CharityCampaign-ABI.json';

// Create provider
export const provider = new ethers.JsonRpcProvider(config.blockchain.rpcUrl);

// Create wallet (for admin operations)
export const wallet = new ethers.Wallet(config.blockchain.deployerPrivateKey, provider);

// Create contract instance
export const charityCampaignContract = new ethers.Contract(
  config.blockchain.contractAddress,
  CharityCampaignABI,
  wallet
);

// Test blockchain connection
export async function testBlockchainConnection(): Promise<boolean> {
  try {
    const network = await provider.getNetwork();
    const blockNumber = await provider.getBlockNumber();
    const balance = await provider.getBalance(wallet.address);
    
    console.log('✅ Blockchain connected successfully!');
    console.log(`   Network: ${network.name} (Chain ID: ${network.chainId})`);
    console.log(`   Block number: ${blockNumber}`);
    console.log(`   Wallet: ${wallet.address}`);
    console.log(`   Balance: ${ethers.formatEther(balance)} POL`);
    
    return true;
  } catch (error) {
    console.error('❌ Blockchain connection failed:', error);
    return false;
  }
}

// Get contract instance with different signer
export function getContractWithSigner(privateKey: string) {
  const signer = new ethers.Wallet(privateKey, provider);
  return new ethers.Contract(
    config.blockchain.contractAddress,
    CharityCampaignABI,
    signer
  );
}