import { Router } from 'express';
import { campaignController } from '../controllers/campaign.controller';

const router = Router();

/**
 * @route   POST /api/campaigns
 * @desc    Tạo campaign mới
 * @access  Public
 */
router.post('/', campaignController.createCampaign.bind(campaignController));

/**
 * @route   GET /api/campaigns
 * @desc    Lấy tất cả campaigns
 * @access  Public
 */
router.get('/', campaignController.getAllCampaigns.bind(campaignController));

/**
 * @route   GET /api/campaigns/:id
 * @desc    Lấy campaign theo database ID
 * @access  Public
 */
router.get('/:id', campaignController.getCampaignById.bind(campaignController));

/**
 * @route   GET /api/campaigns/blockchain/:blockchainId
 * @desc    Lấy campaign theo blockchain ID
 * @access  Public
 */
router.get(
  '/blockchain/:blockchainId',
  campaignController.getCampaignByBlockchainId.bind(campaignController)
);

/**
 * @route   GET /api/campaigns/creator/:address
 * @desc    Lấy campaigns của creator
 * @access  Public
 */
router.get(
  '/creator/:address',
  campaignController.getCampaignsByCreator.bind(campaignController)
);

/**
 * @route   POST /api/campaigns/:blockchainId/sync
 * @desc    Sync campaign từ blockchain
 * @access  Public
 */
router.post(
  '/:blockchainId/sync',
  campaignController.syncCampaign.bind(campaignController)
);

export default router;