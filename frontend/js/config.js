// Contract Configuration
// IMPORTANT: Update these addresses after deploying contracts!

const CONFIG = {
    // Network Configuration
    SEPOLIA_CHAIN_ID: '0xaa36a7', // 11155111 in hex
    SEPOLIA_CHAIN_ID_DECIMAL: 11155111,
    NETWORK_NAME: 'Sepolia Testnet',
    
    // Contract Addresses (UPDATE AFTER DEPLOYMENT!)
    CROWDFUNDING_ADDRESS: '0x0000000000000000000000000000000000000000', // UPDATE THIS
    TOKEN_ADDRESS: '0x0000000000000000000000000000000000000000', // UPDATE THIS
    
    // Block Explorer
    EXPLORER_URL: 'https://sepolia.etherscan.io',
    
    // Constants
    TOKEN_REWARD_RATE: 1000, // 1 ETH = 1000 MFT
    MIN_CONTRIBUTION: '0.001',
    MIN_GOAL: '0.01'
};

// ConcertCrowdfunding ABI
const CROWDFUNDING_ABI = [
    "function campaignCount() view returns (uint256)",
    "function createCampaign(string memory _concertName, string memory _artistName, string memory _venue, string memory _description, uint256 _goalAmount, uint256 _durationDays) returns (uint256)",
    "function contribute(uint256 _campaignId) payable",
    "function finalizeCampaign(uint256 _campaignId)",
    "function getCampaign(uint256 _campaignId) view returns (tuple(uint256 id, string concertName, string artistName, string venue, string description, address creator, uint256 goalAmount, uint256 deadline, uint256 amountRaised, bool finalized, bool goalReached, uint256 createdAt))",
    "function getUserContribution(uint256 _campaignId, address _user) view returns (uint256)",
    "function getCampaignContributions(uint256 _campaignId) view returns (tuple(address contributor, uint256 amount, uint256 timestamp)[])",
    "function getContributorCount(uint256 _campaignId) view returns (uint256)",
    "function isCampaignActive(uint256 _campaignId) view returns (bool)",
    "function getCampaignProgress(uint256 _campaignId) view returns (uint256)",
    "event CampaignCreated(uint256 indexed campaignId, string concertName, string artistName, address indexed creator, uint256 goalAmount, uint256 deadline)",
    "event ContributionMade(uint256 indexed campaignId, address indexed contributor, uint256 amount, uint256 tokensAwarded)",
    "event CampaignFinalized(uint256 indexed campaignId, bool goalReached, uint256 totalRaised)"
];

// MusicFestivalToken ABI
const TOKEN_ABI = [
    "function name() view returns (string)",
    "function symbol() view returns (string)",
    "function decimals() view returns (uint8)",
    "function totalSupply() view returns (uint256)",
    "function balanceOf(address account) view returns (uint256)",
    "function transfer(address to, uint256 amount) returns (bool)",
    "function allowance(address owner, address spender) view returns (uint256)",
    "function approve(address spender, uint256 amount) returns (bool)",
    "function transferFrom(address from, address to, uint256 amount) returns (bool)"
];
