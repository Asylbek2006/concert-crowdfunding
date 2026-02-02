const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("ConcertCrowdfunding", function () {
  let token;
  let crowdfunding;
  let owner;
  let creator;
  let contributor1;
  let contributor2;

  beforeEach(async function () {
    [owner, creator, contributor1, contributor2] = await ethers.getSigners();

    // Deploy MusicFestivalToken
    const MusicFestivalToken = await ethers.getContractFactory("MusicFestivalToken");
    token = await MusicFestivalToken.deploy();
    await token.waitForDeployment();

    // Deploy ConcertCrowdfunding
    const ConcertCrowdfunding = await ethers.getContractFactory("ConcertCrowdfunding");
    crowdfunding = await ConcertCrowdfunding.deploy(await token.getAddress());
    await crowdfunding.waitForDeployment();

    // Transfer token ownership to crowdfunding contract
    await token.transferOwnership(await crowdfunding.getAddress());
  });

  describe("Campaign Creation", function () {
    it("Should create a new campaign", async function () {
      const tx = await crowdfunding.connect(creator).createCampaign(
        "Rock Festival 2024",
        "The Beatles Tribute",
        "Madison Square Garden",
        "Amazing rock festival",
        ethers.parseEther("10"),
        30
      );

      await tx.wait();

      const campaign = await crowdfunding.getCampaign(0);
      expect(campaign.concertName).to.equal("Rock Festival 2024");
      expect(campaign.creator).to.equal(creator.address);
    });

    it("Should fail if goal is too low", async function () {
      await expect(
        crowdfunding.createCampaign(
          "Small Concert",
          "Local Band",
          "Local Venue",
          "Description",
          ethers.parseEther("0.001"),
          30
        )
      ).to.be.revertedWith("Goal too low");
    });
  });

  describe("Contributions", function () {
    beforeEach(async function () {
      await crowdfunding.connect(creator).createCampaign(
        "Jazz Night",
        "Miles Davis Tribute",
        "Blue Note",
        "Great jazz concert",
        ethers.parseEther("5"),
        30
      );
    });

    it("Should allow contributions", async function () {
      const contributionAmount = ethers.parseEther("1");
      
      await crowdfunding.connect(contributor1).contribute(0, {
        value: contributionAmount
      });

      const campaign = await crowdfunding.getCampaign(0);
      expect(campaign.amountRaised).to.equal(contributionAmount);
    });

    it("Should mint reward tokens on contribution", async function () {
      const contributionAmount = ethers.parseEther("1");
      
      await crowdfunding.connect(contributor1).contribute(0, {
        value: contributionAmount
      });

      const balance = await token.balanceOf(contributor1.address);
      expect(balance).to.equal(ethers.parseEther("1000")); // 1 ETH = 1000 MFT
    });

    it("Should track user contributions", async function () {
      await crowdfunding.connect(contributor1).contribute(0, {
        value: ethers.parseEther("1")
      });

      const userContribution = await crowdfunding.getUserContribution(0, contributor1.address);
      expect(userContribution).to.equal(ethers.parseEther("1"));
    });
  });

  describe("Campaign Finalization", function () {
    it("Should transfer funds to creator when goal is reached", async function () {
      await crowdfunding.connect(creator).createCampaign(
        "Festival",
        "Artist",
        "Venue",
        "Description",
        ethers.parseEther("2"),
        1 // 1 day
      );

      // Contribute more than goal
      await crowdfunding.connect(contributor1).contribute(0, {
        value: ethers.parseEther("3")
      });

      // Fast forward time
      await ethers.provider.send("evm_increaseTime", [86400 + 1]);
      await ethers.provider.send("evm_mine");

      const creatorBalanceBefore = await ethers.provider.getBalance(creator.address);
      
      await crowdfunding.finalizeCampaign(0);

      const creatorBalanceAfter = await ethers.provider.getBalance(creator.address);
      expect(creatorBalanceAfter).to.be.gt(creatorBalanceBefore);
    });
  });
});
