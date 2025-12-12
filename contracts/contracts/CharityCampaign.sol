// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/**
 * @title CharityCampaign
 * @dev Smart contract quản lý chiến dịch từ thiện
 */
contract CharityCampaign {
    
    // ========== STRUCTS ==========
    
    struct Campaign {
        uint256 id;
        address payable creator;
        string title;
        string description;
        string imageUrl;
        uint256 goalAmount;
        uint256 currentAmount;
        uint256 deadline;
        bool isActive;
        bool isCompleted;
        uint256 createdAt;
    }
    
    struct Donation {
        uint256 campaignId;
        address donor;
        uint256 amount;
        uint256 timestamp;
        string message;
    }
    
    // ========== STATE VARIABLES ==========
    
    uint256 public campaignCounter;
    uint256 public totalDonations;
    
    mapping(uint256 => Campaign) public campaigns;
    mapping(uint256 => Donation[]) public campaignDonations;
    mapping(address => uint256[]) public userCampaigns;
    
    // ========== EVENTS ==========
    
    event CampaignCreated(
        uint256 indexed campaignId,
        address indexed creator,
        string title,
        uint256 goalAmount,
        uint256 deadline
    );
    
    event DonationReceived(
        uint256 indexed campaignId,
        address indexed donor,
        uint256 amount,
        string message
    );
    
    event CampaignCompleted(uint256 indexed campaignId, uint256 totalRaised);
    event FundsWithdrawn(uint256 indexed campaignId, address indexed creator, uint256 amount);
    
    // ========== MODIFIERS ==========
    
    modifier campaignExists(uint256 _campaignId) {
        require(_campaignId > 0 && _campaignId <= campaignCounter, "Campaign does not exist");
        _;
    }
    
    modifier onlyCampaignCreator(uint256 _campaignId) {
        require(campaigns[_campaignId].creator == msg.sender, "Not campaign creator");
        _;
    }
    
    modifier campaignActive(uint256 _campaignId) {
        require(campaigns[_campaignId].isActive, "Campaign is not active");
        require(block.timestamp < campaigns[_campaignId].deadline, "Campaign has ended");
        _;
    }
    
    // ========== MAIN FUNCTIONS ==========
    
    /**
     * @dev Tạo chiến dịch mới
     */
    function createCampaign(
        string memory _title,
        string memory _description,
        string memory _imageUrl,
        uint256 _goalAmount,
        uint256 _durationInDays
    ) external returns (uint256) {
        require(bytes(_title).length > 0, "Title cannot be empty");
        require(_goalAmount > 0, "Goal amount must be greater than 0");
        require(_durationInDays > 0, "Duration must be greater than 0");
        
        campaignCounter++;
        uint256 deadline = block.timestamp + (_durationInDays * 1 days);
        
        campaigns[campaignCounter] = Campaign({
            id: campaignCounter,
            creator: payable(msg.sender),
            title: _title,
            description: _description,
            imageUrl: _imageUrl,
            goalAmount: _goalAmount,
            currentAmount: 0,
            deadline: deadline,
            isActive: true,
            isCompleted: false,
            createdAt: block.timestamp
        });
        
        userCampaigns[msg.sender].push(campaignCounter);
        
        emit CampaignCreated(campaignCounter, msg.sender, _title, _goalAmount, deadline);
        
        return campaignCounter;
    }
    
    /**
     * @dev Quyên góp vào chiến dịch
     */
    function donate(uint256 _campaignId, string memory _message) 
        external 
        payable 
        campaignExists(_campaignId)
        campaignActive(_campaignId)
    {
        require(msg.value > 0, "Donation must be greater than 0");
        
        Campaign storage campaign = campaigns[_campaignId];
        campaign.currentAmount += msg.value;
        totalDonations += msg.value;
        
        Donation memory newDonation = Donation({
            campaignId: _campaignId,
            donor: msg.sender,
            amount: msg.value,
            timestamp: block.timestamp,
            message: _message
        });
        
        campaignDonations[_campaignId].push(newDonation);
        
        emit DonationReceived(_campaignId, msg.sender, msg.value, _message);
        
        if (campaign.currentAmount >= campaign.goalAmount && !campaign.isCompleted) {
            campaign.isCompleted = true;
            emit CampaignCompleted(_campaignId, campaign.currentAmount);
        }
    }
    
    /**
     * @dev Rút tiền (chỉ creator)
     */
    function withdrawFunds(uint256 _campaignId) 
        external 
        campaignExists(_campaignId)
        onlyCampaignCreator(_campaignId)
    {
        Campaign storage campaign = campaigns[_campaignId];
        require(campaign.currentAmount > 0, "No funds to withdraw");
        require(
            campaign.isCompleted || block.timestamp >= campaign.deadline,
            "Campaign not completed or ended"
        );
        
        uint256 amount = campaign.currentAmount;
        campaign.currentAmount = 0;
        campaign.isActive = false;
        
        (bool success, ) = campaign.creator.call{value: amount}("");
        require(success, "Transfer failed");
        
        emit FundsWithdrawn(_campaignId, campaign.creator, amount);
    }
    
    // ========== VIEW FUNCTIONS ==========
    
    function getCampaign(uint256 _campaignId) 
        external 
        view 
        campaignExists(_campaignId)
        returns (Campaign memory) 
    {
        return campaigns[_campaignId];
    }
    
    function getCampaignDonations(uint256 _campaignId) 
        external 
        view 
        campaignExists(_campaignId)
        returns (Donation[] memory) 
    {
        return campaignDonations[_campaignId];
    }
    
    function getAllCampaigns() external view returns (Campaign[] memory) {
        Campaign[] memory allCampaigns = new Campaign[](campaignCounter);
        for (uint256 i = 1; i <= campaignCounter; i++) {
            allCampaigns[i - 1] = campaigns[i];
        }
        return allCampaigns;
    }
    
    function getActiveCampaigns() external view returns (Campaign[] memory) {
        uint256 activeCount = 0;
        
        for (uint256 i = 1; i <= campaignCounter; i++) {
            if (campaigns[i].isActive && block.timestamp < campaigns[i].deadline) {
                activeCount++;
            }
        }
        
        Campaign[] memory activeCampaigns = new Campaign[](activeCount);
        uint256 index = 0;
        
        for (uint256 i = 1; i <= campaignCounter; i++) {
            if (campaigns[i].isActive && block.timestamp < campaigns[i].deadline) {
                activeCampaigns[index] = campaigns[i];
                index++;
            }
        }
        
        return activeCampaigns;
    }
    
    function getUserCampaigns(address _user) external view returns (uint256[] memory) {
        return userCampaigns[_user];
    }
}