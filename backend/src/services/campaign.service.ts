import { supabase, supabaseAdmin } from '../config/database';
import { blockchainService } from './blockchain.service';
import { Campaign, CreateCampaignDto } from '../types';

export class CampaignService {
  /**
   * Tạo campaign (blockchain + database)
   */
  async createCampaign(dto: CreateCampaignDto, creatorPrivateKey?: string) {
    try {
      // 1. Tạo campaign trên blockchain
      const blockchainResult = await blockchainService.createCampaign(
        dto.title,
        dto.description,
        dto.image_url || '',
        dto.goal_amount,
        dto.duration_days,
        creatorPrivateKey
      );

      if (!blockchainResult.success || !blockchainResult.campaignId) {
        throw new Error('Failed to create campaign on blockchain');
      }

      // 2. Lấy thông tin campaign từ blockchain
      const campaignOnChain = await blockchainService.getCampaign(
        blockchainResult.campaignId
      );

      // 3. Lưu vào database
      const { data, error } = await supabaseAdmin
        .from('campaigns')
        .insert({
          blockchain_id: blockchainResult.campaignId,
          title: dto.title,
          description: dto.description,
          image_url: dto.image_url,
          goal_amount: dto.goal_amount,
          current_amount: '0',
          creator_address: dto.creator_address,
          deadline: campaignOnChain.deadline,
          is_active: true,
          blockchain_tx_hash: blockchainResult.transactionHash,
        })
        .select()
        .single();

      if (error) {
        console.error('❌ Database insert error:', error);
        throw new Error(`Failed to save campaign to database: ${error.message}`);
      }

      return {
        success: true,
        campaign: data,
        blockchainData: {
          campaignId: blockchainResult.campaignId,
          transactionHash: blockchainResult.transactionHash,
          blockNumber: blockchainResult.blockNumber,
        },
      };
    } catch (error: any) {
      console.error('❌ CampaignService createCampaign error:', error);
      throw error;
    }
  }

  /**
   * Lấy tất cả campaigns
   */
  async getAllCampaigns() {
    try {
      const { data, error } = await supabase
        .from('campaigns')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) {
        throw new Error(`Failed to get campaigns: ${error.message}`);
      }

      return data;
    } catch (error: any) {
      console.error('❌ CampaignService getAllCampaigns error:', error);
      throw error;
    }
  }

  /**
   * Lấy campaign theo ID
   */
  async getCampaignById(id: number) {
    try {
      const { data, error } = await supabase
        .from('campaigns')
        .select('*')
        .eq('id', id)
        .single();

      if (error) {
        throw new Error(`Failed to get campaign: ${error.message}`);
      }

      return data;
    } catch (error: any) {
      console.error('❌ CampaignService getCampaignById error:', error);
      throw error;
    }
  }

  /**
   * Lấy campaign theo blockchain_id
   */
  async getCampaignByBlockchainId(blockchainId: number) {
    try {
      const { data, error } = await supabase
        .from('campaigns')
        .select('*')
        .eq('blockchain_id', blockchainId)
        .single();

      if (error) {
        throw new Error(`Failed to get campaign: ${error.message}`);
      }

      return data;
    } catch (error: any) {
      console.error('❌ CampaignService getCampaignByBlockchainId error:', error);
      throw error;
    }
  }

  /**
   * Sync campaign từ blockchain
   */
  async syncCampaignFromBlockchain(blockchainId: number) {
    try {
      // Lấy từ blockchain
      const campaignOnChain = await blockchainService.getCampaign(blockchainId);

      // Update database
      const { data, error } = await supabaseAdmin
        .from('campaigns')
        .update({
          current_amount: campaignOnChain.currentAmount,
          is_active: campaignOnChain.isActive,
        })
        .eq('blockchain_id', blockchainId)
        .select()
        .single();

      if (error) {
        throw new Error(`Failed to sync campaign: ${error.message}`);
      }

      return data;
    } catch (error: any) {
      console.error('❌ CampaignService syncCampaignFromBlockchain error:', error);
      throw error;
    }
  }

  /**
   * Lấy campaigns của creator
   */
  async getCampaignsByCreator(creatorAddress: string) {
    try {
      const { data, error } = await supabase
        .from('campaigns')
        .select('*')
        .eq('creator_address', creatorAddress.toLowerCase())
        .order('created_at', { ascending: false });

      if (error) {
        throw new Error(`Failed to get campaigns by creator: ${error.message}`);
      }

      return data;
    } catch (error: any) {
      console.error('❌ CampaignService getCampaignsByCreator error:', error);
      throw error;
    }
  }
}

export const campaignService = new CampaignService();