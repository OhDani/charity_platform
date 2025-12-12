import { ethers } from 'ethers';
import { charityCampaignContract, provider, getContractWithSigner } from '../config/blockchain';

export class BlockchainService {
  /**
   * Tạo campaign trên blockchain
   */
  async createCampaign(
    title: string,
    description: string,
    imageUrl: string,
    goalAmount: string,
    durationDays: number,
    creatorPrivateKey?: string
  ) {
    try {
      const contract = creatorPrivateKey
        ? getContractWithSigner(creatorPrivateKey)
        : charityCampaignContract;

      const goalAmountWei = ethers.parseEther(goalAmount);

      const tx = await contract.createCampaign(
        title,
        description,
        imageUrl,
        goalAmountWei,
        durationDays
      );

      const receipt = await tx.wait();

      // Lấy campaign ID từ event
      const event = receipt.logs.find(
        (log: any) => log.fragment && log.fragment.name === 'CampaignCreated'
      );

      const campaignId = event ? event.args[0] : null;

      return {
        success: true,
        campaignId: campaignId ? Number(campaignId) : null,
        transactionHash: receipt.hash,
        blockNumber: receipt.blockNumber,
      };
    } catch (error: any) {
      console.error('❌ Blockchain createCampaign error:', error);
      throw new Error(`Failed to create campaign on blockchain: ${error.message}`);
    }
  }

  /**
   * Lấy thông tin campaign từ blockchain
   */
  async getCampaign(campaignId: number) {
    try {
      const campaign = await charityCampaignContract.getCampaign(campaignId);

      return {
        id: Number(campaign.id),
        title: campaign.title,
        description: campaign.description,
        imageUrl: campaign.imageUrl,
        goalAmount: ethers.formatEther(campaign.goalAmount),
        currentAmount: ethers.formatEther(campaign.currentAmount),
        creator: campaign.creator,
        deadline: new Date(Number(campaign.deadline) * 1000).toISOString(),
        isActive: campaign.isActive,
      };
    } catch (error: any) {
      console.error('❌ Blockchain getCampaign error:', error);
      throw new Error(`Failed to get campaign from blockchain: ${error.message}`);
    }
  }

  /**
   * Lấy tất cả campaigns từ blockchain
   */
  async getAllCampaigns() {
    try {
      const campaigns = await charityCampaignContract.getAllCampaigns();

      return campaigns.map((campaign: any) => ({
        id: Number(campaign.id),
        title: campaign.title,
        description: campaign.description,
        imageUrl: campaign.imageUrl,
        goalAmount: ethers.formatEther(campaign.goalAmount),
        currentAmount: ethers.formatEther(campaign.currentAmount),
        creator: campaign.creator,
        deadline: new Date(Number(campaign.deadline) * 1000).toISOString(),
        isActive: campaign.isActive,
      }));
    } catch (error: any) {
      console.error('❌ Blockchain getAllCampaigns error:', error);
      throw new Error(`Failed to get campaigns from blockchain: ${error.message}`);
    }
  }

  /**
   * Donate vào campaign
   */
  async donate(
    campaignId: number,
    amount: string,
    message: string,
    donorPrivateKey?: string
  ) {
    try {
      const contract = donorPrivateKey
        ? getContractWithSigner(donorPrivateKey)
        : charityCampaignContract;

      const amountWei = ethers.parseEther(amount);

      const tx = await contract.donate(campaignId, message, {
        value: amountWei,
      });

      const receipt = await tx.wait();

      return {
        success: true,
        transactionHash: receipt.hash,
        blockNumber: receipt.blockNumber,
      };
    } catch (error: any) {
      console.error('❌ Blockchain donate error:', error);
      throw new Error(`Failed to donate on blockchain: ${error.message}`);
    }
  }

  /**
   * Lấy donations của campaign
   */
  async getCampaignDonations(campaignId: number) {
    try {
      const donations = await charityCampaignContract.getCampaignDonations(campaignId);

      return donations.map((donation: any) => ({
        donor: donation.donor,
        amount: ethers.formatEther(donation.amount),
        message: donation.message,
        timestamp: new Date(Number(donation.timestamp) * 1000).toISOString(),
      }));
    } catch (error: any) {
      console.error('❌ Blockchain getCampaignDonations error:', error);
      throw new Error(`Failed to get donations from blockchain: ${error.message}`);
    }
  }

  /**
   * Withdraw funds từ campaign
   */
  async withdrawFunds(campaignId: number, creatorPrivateKey?: string) {
    try {
      const contract = creatorPrivateKey
        ? getContractWithSigner(creatorPrivateKey)
        : charityCampaignContract;

      const tx = await contract.withdrawFunds(campaignId);
      const receipt = await tx.wait();

      // Lấy amount từ event
      const event = receipt.logs.find(
        (log: any) => log.fragment && log.fragment.name === 'FundsWithdrawn'
      );

      const amount = event ? ethers.formatEther(event.args[1]) : '0';

      return {
        success: true,
        amount,
        transactionHash: receipt.hash,
        blockNumber: receipt.blockNumber,
      };
    } catch (error: any) {
      console.error('❌ Blockchain withdrawFunds error:', error);
      throw new Error(`Failed to withdraw funds on blockchain: ${error.message}`);
    }
  }

  /**
   * Kiểm tra wallet balance
   */
  async getWalletBalance(address: string) {
    try {
      const balance = await provider.getBalance(address);
      return ethers.formatEther(balance);
    } catch (error: any) {
      console.error('❌ Blockchain getWalletBalance error:', error);
      throw new Error(`Failed to get wallet balance: ${error.message}`);
    }
  }
}

export const blockchainService = new BlockchainService();