import { Router } from 'express';
import { Request, Response } from 'express';
import { blockchainService } from '../services/blockchain.service';
import { ApiResponse } from '../types';

const router = Router();

/**
 * @route   GET /api/blockchain/campaign/:id
 * @desc    Lấy campaign từ blockchain
 * @access  Public
 */
router.get('/campaign/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const campaign = await blockchainService.getCampaign(parseInt(id));

    return res.status(200).json({
      success: true,
      data: campaign,
    } as ApiResponse);
  } catch (error: any) {
    return res.status(500).json({
      success: false,
      error: error.message,
    } as ApiResponse);
  }
});

/**
 * @route   GET /api/blockchain/campaigns
 * @desc    Lấy tất cả campaigns từ blockchain
 * @access  Public
 */
router.get('/campaigns', async (req: Request, res: Response) => {
  try {
    const campaigns = await blockchainService.getAllCampaigns();

    return res.status(200).json({
      success: true,
      data: campaigns,
    } as ApiResponse);
  } catch (error: any) {
    return res.status(500).json({
      success: false,
      error: error.message,
    } as ApiResponse);
  }
});

/**
 * @route   GET /api/blockchain/donations/:campaignId
 * @desc    Lấy donations từ blockchain
 * @access  Public
 */
router.get('/donations/:campaignId', async (req: Request, res: Response) => {
  try {
    const { campaignId } = req.params;
    const donations = await blockchainService.getCampaignDonations(
      parseInt(campaignId)
    );

    return res.status(200).json({
      success: true,
      data: donations,
    } as ApiResponse);
  } catch (error: any) {
    return res.status(500).json({
      success: false,
      error: error.message,
    } as ApiResponse);
  }
});

/**
 * @route   GET /api/blockchain/balance/:address
 * @desc    Lấy balance của wallet
 * @access  Public
 */
router.get('/balance/:address', async (req: Request, res: Response) => {
  try {
    const { address } = req.params;
    const balance = await blockchainService.getWalletBalance(address);

    return res.status(200).json({
      success: true,
      data: { address, balance },
    } as ApiResponse);
  } catch (error: any) {
    return res.status(500).json({
      success: false,
      error: error.message,
    } as ApiResponse);
  }
});

/**
 * @route   POST /api/blockchain/withdraw
 * @desc    Withdraw funds từ campaign
 * @access  Public
 */
router.post('/withdraw', async (req: Request, res: Response) => {
  try {
    const { campaign_id } = req.body;

    if (!campaign_id) {
      return res.status(400).json({
        success: false,
        error: 'Missing campaign_id',
      } as ApiResponse);
    }

    const result = await blockchainService.withdrawFunds(campaign_id);

    return res.status(200).json({
      success: true,
      data: result,
      message: 'Funds withdrawn successfully',
    } as ApiResponse);
  } catch (error: any) {
    return res.status(500).json({
      success: false,
      error: error.message,
    } as ApiResponse);
  }
});

export default router;