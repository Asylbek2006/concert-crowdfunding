// Global Variables
let provider;
let signer;
let crowdfundingContract;
let tokenContract;
let currentAccount;
let isConnected = false;

// Initialize the application
window.addEventListener('DOMContentLoaded', async () => {
    console.log('Concert Crowdfunding DApp Loaded');
    
    // Check if MetaMask is installed
    if (typeof window.ethereum === 'undefined') {
        showAlert('MetaMask is not installed! Please install MetaMask to use this DApp.', 'error');
        return;
    }
    
    // Setup event listeners
    setupEventListeners();
    
    // Check if already connected
    checkConnection();
    
    // Listen for account changes
    window.ethereum.on('accountsChanged', handleAccountsChanged);
    window.ethereum.on('chainChanged', handleChainChanged);
});

// Setup Event Listeners
function setupEventListeners() {
    document.getElementById('connectWallet').addEventListener('click', connectWallet);
    document.getElementById('disconnectWallet').addEventListener('click', disconnectWallet);
    document.getElementById('createCampaignForm').addEventListener('submit', handleCreateCampaign);
    document.getElementById('modalClose').addEventListener('click', closeModal);
}

// Check if wallet is already connected
async function checkConnection() {
    try {
        const accounts = await window.ethereum.request({ method: 'eth_accounts' });
        if (accounts.length > 0) {
            await connectWallet();
        }
    } catch (error) {
        console.error('Error checking connection:', error);
    }
}

// Connect Wallet
async function connectWallet() {
    try {
        // Request account access
        const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
        
        // Initialize provider and signer
        provider = new ethers.providers.Web3Provider(window.ethereum);
        signer = provider.getSigner();
        currentAccount = accounts[0];
        
        // Check network
        const network = await provider.getNetwork();
        if (network.chainId !== CONFIG.SEPOLIA_CHAIN_ID_DECIMAL) {
            document.getElementById('networkWarning').style.display = 'block';
            await switchToSepolia();
            return;
        } else {
            document.getElementById('networkWarning').style.display = 'none';
        }
        
        // Check if contracts are deployed
        if (CONFIG.CROWDFUNDING_ADDRESS === '0x0000000000000000000000000000000000000000') {
            showAlert('⚠️ Please deploy contracts and update CONFIG in config.js!', 'warning');
            return;
        }
        
        // Initialize contracts
        crowdfundingContract = new ethers.Contract(
            CONFIG.CROWDFUNDING_ADDRESS,
            CROWDFUNDING_ABI,
            signer
        );
        
        tokenContract = new ethers.Contract(
            CONFIG.TOKEN_ADDRESS,
            TOKEN_ABI,
            provider
        );
        
        // Update UI
        isConnected = true;
        updateWalletUI();
        await loadCampaigns();
        
        console.log('Wallet connected:', currentAccount);
    } catch (error) {
        console.error('Connection error:', error);
        showAlert('Failed to connect wallet: ' + error.message, 'error');
    }
}

// Disconnect Wallet
function disconnectWallet() {
    isConnected = false;
    currentAccount = null;
    provider = null;
    signer = null;
    
    document.getElementById('connectWallet').style.display = 'block';
    document.getElementById('walletInfo').style.display = 'none';
    
    console.log('Wallet disconnected');
}

// Switch to Sepolia Network
async function switchToSepolia() {
    try {
        await window.ethereum.request({
            method: 'wallet_switchEthereumChain',
            params: [{ chainId: CONFIG.SEPOLIA_CHAIN_ID }],
        });
        window.location.reload();
    } catch (error) {
        if (error.code === 4902) {
            // Network not added to MetaMask
            showAlert('Please add Sepolia testnet to MetaMask manually', 'warning');
        }
        console.error('Error switching network:', error);
    }
}

// Update Wallet UI
async function updateWalletUI() {
    document.getElementById('connectWallet').style.display = 'none';
    document.getElementById('walletInfo').style.display = 'block';
    
    // Display account
    const shortAddress = `${currentAccount.slice(0, 6)}...${currentAccount.slice(-4)}`;
    document.getElementById('accountAddress').textContent = shortAddress;
    
    // Get and display ETH balance
    const ethBalance = await provider.getBalance(currentAccount);
    document.getElementById('ethBalance').textContent = 
        parseFloat(ethers.utils.formatEther(ethBalance)).toFixed(4) + ' ETH';
    
    // Get and display MFT balance
    try {
        const mftBalance = await tokenContract.balanceOf(currentAccount);
        document.getElementById('mftBalance').textContent = 
            parseFloat(ethers.utils.formatEther(mftBalance)).toFixed(2) + ' MFT';
    } catch (error) {
        document.getElementById('mftBalance').textContent = '0 MFT';
    }
}

// Handle Account Changes
function handleAccountsChanged(accounts) {
    if (accounts.length === 0) {
        disconnectWallet();
    } else if (accounts[0] !== currentAccount) {
        window.location.reload();
    }
}

// Handle Chain Changes
function handleChainChanged(chainId) {
    window.location.reload();
}

// Create Campaign
async function handleCreateCampaign(e) {
    e.preventDefault();
    
    if (!isConnected) {
        showAlert('Please connect your wallet first!', 'warning');
        return;
    }
    
    const concertName = document.getElementById('concertName').value;
    const artistName = document.getElementById('artistName').value;
    const venue = document.getElementById('venue').value;
    const description = document.getElementById('description').value;
    const goalAmount = document.getElementById('goalAmount').value;
    const duration = document.getElementById('duration').value;
    
    try {
        showModal('Creating Campaign', 'Please confirm the transaction in MetaMask...');
        
        const tx = await crowdfundingContract.createCampaign(
            concertName,
            artistName,
            venue,
            description,
            ethers.utils.parseEther(goalAmount),
            parseInt(duration)
        );
        
        updateModal('Processing...', 'Transaction submitted. Waiting for confirmation...');
        await tx.wait();
        
        updateModal('Success! 🎉', 'Campaign created successfully!', true);
        
        // Reset form
        document.getElementById('createCampaignForm').reset();
        
        // Reload campaigns
        await loadCampaigns();
        
        setTimeout(() => {
            closeModal();
        }, 3000);
        
    } catch (error) {
        console.error('Error creating campaign:', error);
        updateModal('Error ❌', 'Failed to create campaign: ' + error.message, true);
    }
}

// Load Campaigns
async function loadCampaigns() {
    const loadingEl = document.getElementById('loadingCampaigns');
    const noCampaignsEl = document.getElementById('noCampaigns');
    const campaignsListEl = document.getElementById('campaignsList');
    
    try {
        loadingEl.style.display = 'block';
        noCampaignsEl.style.display = 'none';
        campaignsListEl.innerHTML = '';
        
        const campaignCount = await crowdfundingContract.campaignCount();
        
        if (campaignCount.toNumber() === 0) {
            loadingEl.style.display = 'none';
            noCampaignsEl.style.display = 'block';
            return;
        }
        
        for (let i = 0; i < campaignCount.toNumber(); i++) {
            const campaign = await crowdfundingContract.getCampaign(i);
            const isActive = await crowdfundingContract.isCampaignActive(i);
            const progress = await crowdfundingContract.getCampaignProgress(i);
            
            campaignsListEl.appendChild(createCampaignCard(campaign, isActive, progress.toNumber(), i));
        }
        
        loadingEl.style.display = 'none';
        
    } catch (error) {
        console.error('Error loading campaigns:', error);
        loadingEl.style.display = 'none';
        showAlert('Error loading campaigns', 'error');
    }
}

// Create Campaign Card
function createCampaignCard(campaign, isActive, progress, campaignId) {
    const card = document.createElement('div');
    card.className = 'campaign-card';
    
    const goalETH = parseFloat(ethers.utils.formatEther(campaign.goalAmount)).toFixed(2);
    const raisedETH = parseFloat(ethers.utils.formatEther(campaign.amountRaised)).toFixed(4);
    const deadline = new Date(campaign.deadline.toNumber() * 1000).toLocaleDateString();
    const daysLeft = Math.ceil((campaign.deadline.toNumber() * 1000 - Date.now()) / (1000 * 60 * 60 * 24));
    
    let statusClass = 'status-active';
    let statusText = '🟢 Active';
    
    if (campaign.finalized) {
        statusClass = campaign.goalReached ? 'status-funded' : 'status-ended';
        statusText = campaign.goalReached ? '✅ Funded' : '❌ Not Funded';
    } else if (!isActive) {
        statusClass = 'status-ended';
        statusText = '⏰ Ended';
    }
    
    card.innerHTML = `
        <div class="campaign-status ${statusClass}">${statusText}</div>
        <div class="campaign-header">
            <h3 class="campaign-title">${campaign.concertName}</h3>
            <p class="campaign-artist">🎤 ${campaign.artistName}</p>
            <p class="campaign-venue">📍 ${campaign.venue}</p>
        </div>
        <p class="campaign-description">${campaign.description}</p>
        
        <div class="progress-bar">
            <div class="progress-fill" style="width: ${Math.min(progress, 100)}%"></div>
        </div>
        <p class="progress-text">${progress}% funded</p>
        
        <div class="campaign-stats">
            <div class="stat-item">
                <div class="stat-label">Goal</div>
                <div class="stat-value">${goalETH} ETH</div>
            </div>
            <div class="stat-item">
                <div class="stat-label">Raised</div>
                <div class="stat-value">${raisedETH} ETH</div>
            </div>
        </div>
        
        <div class="campaign-deadline">
            ⏰ ${isActive ? `${daysLeft} days left` : `Ended on ${deadline}`}
        </div>
        
        ${isActive && !campaign.finalized ? `
            <div class="contribute-section">
                <input type="number" id="amount-${campaignId}" placeholder="Amount (ETH)" step="0.001" min="0.001">
                <button class="btn btn-success" onclick="contribute(${campaignId})">
                    Contribute
                </button>
            </div>
        ` : ''}
        
        ${!campaign.finalized && !isActive ? `
            <button class="btn btn-secondary btn-large" onclick="finalizeCampaign(${campaignId})">
                Finalize Campaign
            </button>
        ` : ''}
    `;
    
    return card;
}

// Contribute to Campaign
async function contribute(campaignId) {
    if (!isConnected) {
        showAlert('Please connect your wallet first!', 'warning');
        return;
    }
    
    const amountInput = document.getElementById(`amount-${campaignId}`);
    const amount = amountInput.value;
    
    if (!amount || parseFloat(amount) < parseFloat(CONFIG.MIN_CONTRIBUTION)) {
        showAlert(`Minimum contribution is ${CONFIG.MIN_CONTRIBUTION} ETH`, 'warning');
        return;
    }
    
    try {
        showModal('Contributing', 'Please confirm the transaction in MetaMask...');
        
        const tx = await crowdfundingContract.contribute(campaignId, {
            value: ethers.utils.parseEther(amount)
        });
        
        updateModal('Processing...', 'Transaction submitted. Waiting for confirmation...');
        await tx.wait();
        
        updateModal('Success! 🎉', `You contributed ${amount} ETH and received ${amount * CONFIG.TOKEN_REWARD_RATE} MFT tokens!`, true);
        
        // Update balances and reload campaigns
        await updateWalletUI();
        await loadCampaigns();
        
        setTimeout(() => {
            closeModal();
        }, 3000);
        
    } catch (error) {
        console.error('Error contributing:', error);
        updateModal('Error ❌', 'Failed to contribute: ' + error.message, true);
    }
}

// Finalize Campaign
async function finalizeCampaign(campaignId) {
    if (!isConnected) {
        showAlert('Please connect your wallet first!', 'warning');
        return;
    }
    
    try {
        showModal('Finalizing Campaign', 'Please confirm the transaction in MetaMask...');
        
        const tx = await crowdfundingContract.finalizeCampaign(campaignId);
        
        updateModal('Processing...', 'Transaction submitted. Waiting for confirmation...');
        await tx.wait();
        
        updateModal('Success! 🎉', 'Campaign finalized successfully!', true);
        
        await loadCampaigns();
        
        setTimeout(() => {
            closeModal();
        }, 3000);
        
    } catch (error) {
        console.error('Error finalizing campaign:', error);
        updateModal('Error ❌', 'Failed to finalize: ' + error.message, true);
    }
}

// Modal Functions
function showModal(title, message) {
    const modal = document.getElementById('transactionModal');
    document.getElementById('modalTitle').textContent = title;
    document.getElementById('modalMessage').textContent = message;
    document.getElementById('modalClose').style.display = 'none';
    modal.classList.add('show');
}

function updateModal(title, message, showCloseButton = false) {
    document.getElementById('modalTitle').textContent = title;
    document.getElementById('modalMessage').textContent = message;
    
    if (showCloseButton) {
        document.querySelector('#modalBody .spinner').style.display = 'none';
        document.getElementById('modalClose').style.display = 'block';
    }
}

function closeModal() {
    const modal = document.getElementById('transactionModal');
    modal.classList.remove('show');
    document.querySelector('#modalBody .spinner').style.display = 'block';
}

// Alert Function
function showAlert(message, type = 'info') {
    alert(message); // Simple implementation - can be enhanced with custom UI
}

// Make functions globally accessible
window.contribute = contribute;
window.finalizeCampaign = finalizeCampaign;
