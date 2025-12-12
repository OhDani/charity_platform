import { Request, Response } from 'express';
import { donationService } from '../services/donation.service';
import { ApiResponse } from '../types';

export class DonationController {
  /**
   * POST /api/donations
   * Tạo donation mới
   */
  async createDonation(req: Request, res: Response) {
    try {
      const { campaign_id, donor_address, amount, message } = req.body;

      // Validate
      if (!campaign_id || !donor_address || !amount) {
        return res.status(400).json({
          success: false,
          error: 'Missing required fields',
        } as ApiResponse);
      }

      const result = await donationService.createDonation({
        campaign_id,
        donor_address,
        amount,
        message,
        blockchain_tx_hash: '', // Will be set by service
      });

      return res.status(201).json({
        success: true,
        data: result,
        message: 'Donation created successfully',
      } as ApiResponse);
    } catch (error: any) {
      console.error('❌ DonationController createDonation error:', error);
      return res.status(500).json({
        success: false,
        error: error.message,
      } as ApiResponse);
    }
  }

  /**
   * GET /api/donations/campaign/:campaignId
   * Lấy donations của campaign
   */
  async getCampaignDonations(req: Request, res: Response) {
    try {
      const { campaignId } = req.params;
      const donations = await donationService.getCampaignDonations(parseInt(campaignId));

      return res.status(200).json({
        success: true,
        data: donations,
      } as ApiResponse);
    } catch (error: any) {
      console.error('❌ DonationController getCampaignDonations error:', error);
      return res.status(500).json({
        success: false,
        error: error.message,
      } as ApiResponse);
    }
  }

  /**
   * GET /api/donations/donor/:address
   * Lấy donations của donor
   */
  async getDonationsByDonor(req: Request, res: Response) {
    try {
      const { address } = req.params;
      const donations = await donationService.getDonationsByDonor(address);

      return res.status(200).json({
        success: true,
        data: donations,
      } as ApiResponse);
    } catch (error: any) {
      console.error('❌ DonationController getDonationsByDonor error:', error);
      return res.status(500).json({
        success: false,
        error: error.message,
      } as ApiResponse);
    }
  }

  /**
   * GET /api/donations/total
   * Lấy tổng số tiền donated
   */
  async getTotalDonated(req: Request, res: Response) {
    try {
      const total = await donationService.getTotalDonated();

      return res.status(200).json({
        success: true,
        data: { total },
      } as ApiResponse);
    } catch (error: any) {
      console.error('❌ DonationController getTotalDonated error:', error);
      return res.status(500).json({
        success: false,
        error: error.message,
      } as ApiResponse);
    }
  }
}

export const donationController = new DonationController();