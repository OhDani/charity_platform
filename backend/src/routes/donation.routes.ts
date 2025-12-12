import { Router } from 'express';
import { donationController } from '../controllers/donation.controller';

const router = Router();

/**
 * @route   POST /api/donations
 * @desc    Tạo donation mới
 * @access  Public
 */
router.post('/', donationController.createDonation.bind(donationController));

/**
 * @route   GET /api/donations/campaign/:campaignId
 * @desc    Lấy donations của campaign
 * @access  Public
 */
router.get(
  '/campaign/:campaignId',
  donationController.getCampaignDonations.bind(donationController)
);

/**
 * @route   GET /api/donations/donor/:address
 * @desc    Lấy donations của donor
 * @access  Public
 */
router.get(
  '/donor/:address',
  donationController.getDonationsByDonor.bind(donationController)
);

/**
 * @route   GET /api/donations/total
 * @desc    Lấy tổng số tiền donated
 * @access  Public
 */
router.get('/total', donationController.getTotalDonated.bind(donationController));

export default router;