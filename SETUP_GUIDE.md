# 🚀 Quick Setup Guide

## Complete Step-by-Step Instructions

This guide will walk you through setting up and running the Concert Crowdfunding DApp from scratch.

---

## ⏱ Estimated Time: 30-45 minutes

---

## 📋 Checklist

Before you begin, make sure you have:

- [ ] Computer with internet connection
- [ ] 30-45 minutes of time
- [ ] Basic command line knowledge

---

## STEP 1: Install Required Software (15 minutes)

### 1.1 Install Node.js

**Windows/Mac:**
1. Go to https://nodejs.org/
2. Download LTS version (recommended)
3. Run installer
4. Verify installation:
```bash
node --version
npm --version
```

**Linux (Ubuntu/Debian):**
```bash
curl -fsSL https://deb.nodesource.com/setup_lts.x | sudo -E bash -
sudo apt-get install -y nodejs
```

### 1.2 Install MetaMask

1. Open browser (Chrome, Firefox, or Brave)
2. Go to https://metamask.io/
3. Click "Download"
4. Click "Install MetaMask for [Your Browser]"
5. Follow installation wizard
6. Create new wallet or import existing
7. **SAVE YOUR SECRET RECOVERY PHRASE SECURELY!**

### 1.3 Install Git (Optional but recommended)

**Windows:** Download from https://git-scm.com/
**Mac:** Included with Xcode Command Line Tools
**Linux:** `sudo apt-get install git`

---

## STEP 2: Get the Project (2 minutes)

### Option A: Extract ZIP file
1. Extract the downloaded ZIP file
2. Open terminal/command prompt
3. Navigate to project folder:
```bash
cd concert-crowdfunding-dapp
```

### Option B: Clone from Git
```bash
git clone <your-repository-url>
cd concert-crowdfunding-dapp
```

---

## STEP 3: Install Dependencies (3 minutes)

In the project directory, run:

```bash
npm install
```

You should see output installing packages. Wait for completion.

**Troubleshooting:**
- If you get permission errors on Mac/Linux, try: `sudo npm install`
- If installation fails, delete `node_modules` folder and try again
- Make sure you're in the correct directory

---

## STEP 4: Get Test ETH (5-10 minutes)

### 4.1 Setup MetaMask for Sepolia

1. Open MetaMask extension
2. Click network dropdown (top of MetaMask)
3. Enable "Show test networks" in settings if needed
4. Select "Sepolia Test Network"
5. Copy your wallet address (click on account name)

### 4.2 Get Free Test ETH

Visit these faucets (try multiple for faster results):

**Faucet 1: Alchemy Sepolia Faucet**
1. Go to https://sepoliafaucet.com/
2. Login with Alchemy account (create free account if needed)
3. Paste your wallet address
4. Complete CAPTCHA
5. Click "Send Me ETH"

**Faucet 2: Google Cloud Faucet**
1. Go to https://cloud.google.com/application/web3/faucet/ethereum/sepolia
2. Paste your wallet address
3. Complete verification
4. Receive test ETH

**Wait 1-2 minutes and check MetaMask. You should see test ETH appear.**

---

## STEP 5: Configure Environment (5 minutes)

### 5.1 Create .env file

In project root directory:

**Windows:**
```bash
copy .env.example .env
```

**Mac/Linux:**
```bash
cp .env.example .env
```

### 5.2 Get Alchemy API Key

1. Go to https://www.alchemy.com/
2. Sign up for free account
3. Create new app:
   - Name: "Concert Crowdfunding"
   - Network: Ethereum
   - Chain: Sepolia
4. Click "View Key"
5. Copy "HTTPS" URL

### 5.3 Export MetaMask Private Key

⚠️ **WARNING:** Never share this key with anyone!

1. Open MetaMask
2. Click three dots menu
3. Select "Account Details"
4. Click "Export Private Key"
5. Enter MetaMask password
6. Copy private key (remove "0x" if present)

### 5.4 Edit .env file

Open `.env` file in text editor and add:

```env
SEPOLIA_RPC_URL=https://eth-sepolia.g.alchemy.com/v2/YOUR_KEY_HERE
PRIVATE_KEY=your_private_key_without_0x
```

**Save the file!**

---

## STEP 6: Compile Smart Contracts (2 minutes)

```bash
npx hardhat compile
```

Expected output:
```
Compiled 5 Solidity files successfully
```

**Troubleshooting:**
- If compilation fails, check that all dependencies installed correctly
- Try deleting `cache` and `artifacts` folders and recompile

---

## STEP 7: Deploy to Sepolia (3 minutes)

```bash
npx hardhat run scripts/deploy.js --network sepolia
```

**IMPORTANT: Save the output!** You'll see:

```
MusicFestivalToken: 0x123abc...
ConcertCrowdfunding: 0x456def...
```

Copy these addresses - you'll need them in next step!

**Troubleshooting:**
- "Insufficient funds": Get more test ETH from faucets
- "Invalid API key": Check your Alchemy URL in .env
- "Invalid private key": Check your private key in .env (no "0x" prefix)

---

## STEP 8: Configure Frontend (2 minutes)

1. Open `frontend/js/config.js` in text editor
2. Find these lines:
```javascript
CROWDFUNDING_ADDRESS: '0x0000000000000000000000000000000000000000',
TOKEN_ADDRESS: '0x0000000000000000000000000000000000000000',
```

3. Replace with your deployed addresses:
```javascript
CROWDFUNDING_ADDRESS: '0xYourCrowdfundingAddress',
TOKEN_ADDRESS: '0xYourTokenAddress',
```

4. **Save the file!**

---

## STEP 9: Run the Frontend (2 minutes)

### Option 1: Python (if installed)

```bash
cd frontend
python3 -m http.server 8000
```

### Option 2: Node.js http-server

```bash
# Install once
npm install -g http-server

# Run
cd frontend
http-server -p 8000
```

### Option 3: VS Code Live Server

1. Install "Live Server" extension in VS Code
2. Right-click `frontend/index.html`
3. Select "Open with Live Server"

---

## STEP 10: Test the DApp (5 minutes)

1. Open browser and go to: `http://localhost:8000`

2. **Connect MetaMask:**
   - Click "Connect MetaMask"
   - Approve connection
   - Should see your address and balance

3. **Create a Test Campaign:**
   - Concert Name: "Summer Rock Festival 2024"
   - Artist: "The Beatles Tribute"
   - Venue: "Central Park, New York"
   - Goal: 0.05 (ETH)
   - Duration: 7 (days)
   - Description: "Amazing rock festival with tribute bands"
   - Click "Create Campaign"
   - Approve transaction in MetaMask
   - Wait for confirmation

4. **Test Contribution:**
   - Find your campaign in list
   - Enter amount: 0.01 (ETH)
   - Click "Contribute"
   - Approve transaction
   - Check that you received MFT tokens!

---

## ✅ Success Checklist

You should now be able to:

- [ ] See your wallet connected
- [ ] View ETH and MFT balances
- [ ] Create campaigns successfully
- [ ] Contribute to campaigns
- [ ] See campaigns update in real-time
- [ ] Receive MFT tokens when contributing

---

## 🎉 Congratulations!

Your Concert Crowdfunding DApp is now fully functional!

---

## 📝 Next Steps

1. **Test More Features:**
   - Create multiple campaigns
   - Contribute from different accounts
   - Wait for campaign to end and finalize it

2. **Prepare Presentation:**
   - Take screenshots of working DApp
   - Document any challenges you faced
   - Prepare to explain the architecture

3. **Prepare Documentation:**
   - Review README.md
   - Understand smart contract code
   - Be ready to explain design decisions

---

## 🆘 Need Help?

### Common Issues:

**"Network Error"**
- Check internet connection
- Verify Sepolia testnet is selected in MetaMask
- Try refreshing the page

**"Transaction Failed"**
- Check you have enough test ETH
- Verify gas settings in MetaMask
- Check transaction on Sepolia Etherscan

**"Contract Not Found"**
- Verify you updated config.js with correct addresses
- Check deployment was successful
- Try redeploying contracts

**"MetaMask Not Connecting"**
- Try disconnecting and reconnecting
- Clear browser cache
- Try different browser
- Check MetaMask is unlocked

---

## 📞 Support Resources

- MetaMask Support: https://support.metamask.io/
- Hardhat Docs: https://hardhat.org/docs
- Sepolia Explorer: https://sepolia.etherscan.io/
- Ethereum Stack Exchange: https://ethereum.stackexchange.com/

---

**Good Luck! 🚀**
