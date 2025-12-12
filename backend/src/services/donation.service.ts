import { supabase, supabaseAdmin } from '../config/database';
import { blockchainService } from './blockchain.service';
import { campaignService } from './campaign.service';
import { CreateDonationDto } from '../types';

export class DonationService {
  /**
   * Tạo donation (blockchain + database)
   */
  async createDonation(dto: CreateDonationDto, donorPrivateKey?: string) {
    try {
      // 1. Donate trên blockchain
      const blockchainResult = await blockchainService.donate(
        dto.campaign_id,
        dto.amount,
        dto.message || '',
        donorPrivateKey
      );

      if (!blockchainResult.success) {
        throw new Error('Failed to donate on blockchain');
      }

      // 2. Lưu vào database
      const { data, error } = await supabaseAdmin
        .from('donations')
        .insert({
          campaign_id: dto.campaign_id,
          donor_address: dto.donor_address.toLowerCase(),
          amount: dto.amount,
          message: dto.message,
          blockchain_tx_hash: blockchainResult.transactionHash,
        })
        .select()
        .single();

      if (error) {
        console.error('❌ Database insert error:', error);
        throw new Error(`Failed to save donation to database: ${error.message}`);
      }

      // 3. Sync campaign amount
      await campaignService.syncCampaignFromBlockchain(dto.campaign_id);

      return {
        success: true,
        donation: data,
        blockchainData: {
          transactionHash: blockchainResult.transactionHash,
          blockNumber: blockchainResult.blockNumber,
        },
      };
    } catch (error: any) {
      console.error('❌ DonationService createDonation error:', error);
      throw error;
    }
  }

  /**
   * Lấy donations của campaign
   */
  async getCampaignDonations(campaignId: number) {
    try {
      const { data, error } = await supabase
        .from('donations')
        .select('*')
        .eq('campaign_id', campaignId)
        .order('created_at', { ascending: false });

      if (error) {
        throw new Error(`Failed to get donations: ${error.message}`);
      }

      return data;
    } catch (error: any) {
      console.error('❌ DonationService getCampaignDonations error:', error);
      throw error;
    }
  }

  /**
   * Lấy donations của donor
   */
  async getDonationsByDonor(donorAddress: string) {
    try {
      const { data, error } = await supabase
        .from('donations')
        .select(`
          *,
          campaigns:campaign_id (
            id,
            blockchain_id,
            title,
            image_url
          )
        `)
        .eq('donor_address', donorAddress.toLowerCase())
        .order('created_at', { ascending: false });

      if (error) {
        throw new Error(`Failed to get donations by donor: ${error.message}`);
      }

      return data;
    } catch (error: any) {
      console.error('❌ DonationService getDonationsByDonor error:', error);
      throw error;
    }
  }

  /**
   * Lấy tổng số tiền đã donate
   */
  async getTotalDonated() {
    try {
      const { data, error } = await supabase
        .from('donations')
        .select('amount');

      if (error) {
        throw new Error(`Failed to get total donated: ${error.message}`);
      }

      const total = data.reduce((sum, donation) => {
        return sum + parseFloat(donation.amount);
      }, 0);

      return total.toString();
    } catch (error: any) {
      console.error('❌ DonationService getTotalDonated error:', error);
      throw error;
    }
  }
}

export const donationService = new DonationService();