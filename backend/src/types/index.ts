// User types
export interface User {
  id: string;
  wallet_address: string;
  email?: string;
  full_name?: string;
  avatar_url?: string;
  bio?: string;
  role: 'user' | 'admin';
  created_at: string;
  updated_at: string;
}

// Campaign types
export interface Campaign {
  id: number;
  blockchain_id: number;
  title: string;
  description: string;
  image_url?: string;
  goal_amount: string;
  current_amount: string;
  creator_address: string;
  creator_id?: string;
  deadline: string;
  is_active: boolean;
  blockchain_tx_hash?: string;
  created_at: string;
  updated_at: string;
}

export interface CreateCampaignDto {
  title: string;
  description: string;
  image_url?: string;
  goal_amount: string;
  duration_days: number;
  creator_address: string;
}

// Donation types
export interface Donation {
  id: string;
  campaign_id: number;
  donor_address: string;
  donor_id?: string;
  amount: string;
  message?: string;
  blockchain_tx_hash: string;
  created_at: string;
}

export interface CreateDonationDto {
  campaign_id: number;
  donor_address: string;
  amount: string;
  message?: string;
  blockchain_tx_hash: string;
}

// Withdrawal types
export interface Withdrawal {
  id: string;
  campaign_id: number;
  amount: string;
  withdrawn_by: string;
  blockchain_tx_hash: string;
  created_at: string;
}

// API Response types
export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}