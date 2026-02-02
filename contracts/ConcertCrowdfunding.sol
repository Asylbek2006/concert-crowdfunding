// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "./MusicFestivalToken.sol";

/**
 * @title ConcertCrowdfunding
 * @dev Decentralized crowdfunding platform for music festivals and concerts
 * @notice This contract manages crowdfunding campaigns and distributes reward tokens
 */
contract ConcertCrowdfunding {
    
    MusicFestivalToken public rewardToken;
    
    /**
     * @dev Campaign structure containing all campaign details
     */
    struct Campaign {
        uint256 id;
        string concertName;
        string artistName;
        string venue;
        string description;
        address payable creator;
        uint256 goalAmount;
        uint256 deadline;
        uint256 amountRaised;
        bool finalized;
        bool goalReached;
        uint256 createdAt;
    }
    
    /**
     * @dev Contribution structure for tracking individual contributions
     */
    struct Contribution {
        address contributor;
        uint256 amount;
        uint256 timestamp;
    }
    
    // State variables
    uint256 public campaignCount;
    uint256 public constant TOKEN_REWARD_RATE = 1000; // 1 ETH = 1000 MFT
    uint256 public constant MIN_CONTRIBUTION = 0.001 ether;
    uint256 public constant MIN_GOAL = 0.01 ether;
    
    // Mappings
    mapping(uint256 => Campaign) public campaigns;
    mapping(uint256 => Contribution[]) public campaignContributions;
    mapping(uint256 => mapping(address => uint256)) public userContributions;
    
    // Events
    event CampaignCreated(
        uint256 indexed campaignId,
        string concertName,
        string artistName,
        address indexed creator,
        uint256 goalAmount,
        uint256 deadline
    );
    
    event ContributionMade(
        uint256 indexed campaignId,
        address indexed contributor,
        uint256 amount,
        uint256 tokensAwarded
    );
    
    event CampaignFinalized(
        uint256 indexed campaignId,
        bool goalReached,
        uint256 totalRaised
    );
    
    event RefundIssued(
        uint256 indexed campaignId,
        address indexed contributor,
        uint256 amount
    );
    
    /**
     * @dev Constructor initializes the contract with the reward token address
     * @param _rewardToken Address of the MusicFestivalToken contract
     */
    constructor(address _rewardToken) {
        require(_rewardToken != address(0), "Invalid token address");
        rewardToken = MusicFestivalToken(_rewardToken);
    }
    
    /**
     * @dev Creates a new crowdfunding campaign
     * @param _concertName Name of the concert/festival
     * @param _artistName Name of the artist/band
     * @param _venue Concert venue location
     * @param _description Campaign description
     * @param _goalAmount Funding goal in wei
     * @param _durationDays Campaign duration in days
     * @return uint256 ID of the created campaign
     */
    function createCampaign(
        string memory _concertName,
        string memory _artistName,
        string memory _venue,
        string memory _description,
        uint256 _goalAmount,
        uint256 _durationDays
    ) external returns (uint256) {
        require(bytes(_concertName).length > 0, "Concert name required");
        require(bytes(_artistName).length > 0, "Artist name required");
        require(_goalAmount >= MIN_GOAL, "Goal too low");
        require(_durationDays > 0 && _durationDays <= 90, "Invalid duration");
        
        uint256 deadline = block.timestamp + (_durationDays * 1 days);
        
        campaigns[campaignCount] = Campaign({
            id: campaignCount,
            concertName: _concertName,
            artistName: _artistName,
            venue: _venue,
            description: _description,
            creator: payable(msg.sender),
            goalAmount: _goalAmount,
            deadline: deadline,
            amountRaised: 0,
            finalized: false,
            goalReached: false,
            createdAt: block.timestamp
        });
        
        emit CampaignCreated(
            campaignCount,
            _concertName,
            _artistName,
            msg.sender,
            _goalAmount,
            deadline
        );
        
        campaignCount++;
        return campaignCount - 1;
    }
    
    /**
     * @dev Allows users to contribute to a campaign
     * @param _campaignId ID of the campaign to contribute to
     * @notice Automatically mints reward tokens proportional to contribution
     */
    function contribute(uint256 _campaignId) external payable {
        Campaign storage campaign = campaigns[_campaignId];
        
        require(_campaignId < campaignCount, "Campaign does not exist");
        require(block.timestamp < campaign.deadline, "Campaign has ended");
        require(!campaign.finalized, "Campaign already finalized");
        require(msg.value >= MIN_CONTRIBUTION, "Contribution too low");
        
        // Update campaign state
        campaign.amountRaised += msg.value;
        userContributions[_campaignId][msg.sender] += msg.value;
        
        // Record contribution
        campaignContributions[_campaignId].push(
            Contribution({
                contributor: msg.sender,
                amount: msg.value,
                timestamp: block.timestamp
            })
        );
        
        // Calculate and mint reward tokens
        // 1 ETH = 1000 MFT tokens (with 18 decimals)
        uint256 tokenReward = (msg.value * TOKEN_REWARD_RATE * 10**18) / 1 ether;
        rewardToken.mint(msg.sender, tokenReward);
        
        emit ContributionMade(_campaignId, msg.sender, msg.value, tokenReward);
    }
    
    /**
     * @dev Finalizes a campaign after deadline
     * @param _campaignId ID of the campaign to finalize
     * @notice Transfers funds to creator if goal reached, otherwise refunds contributors
     */
    function finalizeCampaign(uint256 _campaignId) external {
        Campaign storage campaign = campaigns[_campaignId];
        
        require(_campaignId < campaignCount, "Campaign does not exist");
        require(block.timestamp >= campaign.deadline, "Campaign not ended yet");
        require(!campaign.finalized, "Campaign already finalized");
        
        campaign.finalized = true;
        campaign.goalReached = campaign.amountRaised >= campaign.goalAmount;
        
        if (campaign.goalReached) {
            // Transfer funds to campaign creator
            campaign.creator.transfer(campaign.amountRaised);
        } else {
            // Refund all contributors
            Contribution[] memory contributions = campaignContributions[_campaignId];
            for (uint i = 0; i < contributions.length; i++) {
                address payable contributor = payable(contributions[i].contributor);
                uint256 amount = contributions[i].amount;
                contributor.transfer(amount);
                emit RefundIssued(_campaignId, contributor, amount);
            }
        }
        
        emit CampaignFinalized(_campaignId, campaign.goalReached, campaign.amountRaised);
    }
    
    /**
     * @dev Returns detailed information about a campaign
     * @param _campaignId ID of the campaign
     * @return Campaign struct containing all campaign details
     */
    function getCampaign(uint256 _campaignId) external view returns (Campaign memory) {
        require(_campaignId < campaignCount, "Campaign does not exist");
        return campaigns[_campaignId];
    }
    
    /**
     * @dev Returns user's total contribution to a campaign
     * @param _campaignId ID of the campaign
     * @param _user Address of the user
     * @return uint256 Total contribution amount in wei
     */
    function getUserContribution(uint256 _campaignId, address _user) 
        external 
        view 
        returns (uint256) 
    {
        return userContributions[_campaignId][_user];
    }
    
    /**
     * @dev Returns all contributions for a campaign
     * @param _campaignId ID of the campaign
     * @return Contribution[] Array of all contributions
     */
    function getCampaignContributions(uint256 _campaignId) 
        external 
        view 
        returns (Contribution[] memory) 
    {
        return campaignContributions[_campaignId];
    }
    
    /**
     * @dev Returns the number of contributors to a campaign
     * @param _campaignId ID of the campaign
     * @return uint256 Number of contributions
     */
    function getContributorCount(uint256 _campaignId) 
        external 
        view 
        returns (uint256) 
    {
        return campaignContributions[_campaignId].length;
    }
    
    /**
     * @dev Checks if a campaign is active
     * @param _campaignId ID of the campaign
     * @return bool True if campaign is active
     */
    function isCampaignActive(uint256 _campaignId) external view returns (bool) {
        Campaign storage campaign = campaigns[_campaignId];
        return block.timestamp < campaign.deadline && !campaign.finalized;
    }
    
    /**
     * @dev Returns campaign progress percentage
     * @param _campaignId ID of the campaign
     * @return uint256 Progress percentage (0-100)
     */
    function getCampaignProgress(uint256 _campaignId) external view returns (uint256) {
        Campaign storage campaign = campaigns[_campaignId];
        if (campaign.goalAmount == 0) return 0;
        return (campaign.amountRaised * 100) / campaign.goalAmount;
    }
}
