import { Request, Response } from 'express';
import { campaignService } from '../services/campaign.service';
import { blockchainService } from '../services/blockchain.service';
import { ApiResponse } from '../types';

export class CampaignController {
  /**
   * POST /api/campaigns
   * Tạo campaign mới
   */
  async createCampaign(req: Request, res: Response) {
    try {
      const { title, description, image_url, goal_amount, duration_days, creator_address } =
        req.body;

      // Validate
      if (!title || !description || !goal_amount || !duration_days || !creator_address) {
        return res.status(400).json({
          success: false,
          error: 'Missing required fields',
        } as ApiResponse);
      }

      const result = await campaignService.createCampaign({
        title,
        description,
        image_url,
        goal_amount,
        duration_days,
        creator_address,
      });

      return res.status(201).json({
        success: true,
        data: result,
        message: 'Campaign created successfully',
      } as ApiResponse);
    } catch (error: any) {
      console.error('❌ CampaignController createCampaign error:', error);
      return res.status(500).json({
        success: false,
        error: error.message,
      } as ApiResponse);
    }
  }

  /**
   * GET /api/campaigns
   * Lấy tất cả campaigns
   */
  async getAllCampaigns(req: Request, res: Response) {
    try {
      const campaigns = await campaignService.getAllCampaigns();

      return res.status(200).json({
        success: true,
        data: campaigns,
      } as ApiResponse);
    } catch (error: any) {
      console.error('❌ CampaignController getAllCampaigns error:', error);
      return res.status(500).json({
        success: false,
        error: error.message,
      } as ApiResponse);
    }
  }

  /**
   * GET /api/campaigns/:id
   * Lấy campaign theo ID
   */
  async getCampaignById(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const campaign = await campaignService.getCampaignById(parseInt(id));

      return res.status(200).json({
        success: true,
        data: campaign,
      } as ApiResponse);
    } catch (error: any) {
      console.error('❌ CampaignController getCampaignById error:', error);
      return res.status(500).json({
        success: false,
        error: error.message,
      } as ApiResponse);
    }
  }

  /**
   * GET /api/campaigns/blockchain/:blockchainId
   * Lấy campaign theo blockchain ID
   */
  async getCampaignByBlockchainId(req: Request, res: Response) {
    try {
      const { blockchainId } = req.params;
      const campaign = await campaignService.getCampaignByBlockchainId(
        parseInt(blockchainId)
      );

      return res.status(200).json({
        success: true,
        data: campaign,
      } as ApiResponse);
    } catch (error: any) {
      console.error('❌ CampaignController getCampaignByBlockchainId error:', error);
      return res.status(500).json({
        success: false,
        error: error.message,
      } as ApiResponse);
    }
  }

  /**
   * GET /api/campaigns/creator/:address
   * Lấy campaigns của creator
   */
  async getCampaignsByCreator(req: Request, res: Response) {
    try {
      const { address } = req.params;
      const campaigns = await campaignService.getCampaignsByCreator(address);

      return res.status(200).json({
        success: true,
        data: campaigns,
      } as ApiResponse);
    } catch (error: any) {
      console.error('❌ CampaignController getCampaignsByCreator error:', error);
      return res.status(500).json({
        success: false,
        error: error.message,
      } as ApiResponse);
    }
  }

  /**
   * POST /api/campaigns/:blockchainId/sync
   * Sync campaign từ blockchain
   */
  async syncCampaign(req: Request, res: Response) {
    try {
      const { blockchainId } = req.params;
      const campaign = await campaignService.syncCampaignFromBlockchain(
        parseInt(blockchainId)
      );

      return res.status(200).json({
        success: true,
        data: campaign,
        message: 'Campaign synced successfully',
      } as ApiResponse);
    } catch (error: any) {
      console.error('❌ CampaignController syncCampaign error:', error);
      return res.status(500).json({
        success: false,
        error: error.message,
      } as ApiResponse);
    }
  }
}

export const campaignController = new CampaignController();