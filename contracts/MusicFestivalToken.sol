// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

/**
 * @title MusicFestivalToken
 * @dev ERC-20 reward token for concert crowdfunding contributions
 * @notice This token is minted automatically when users contribute to campaigns
 */
contract MusicFestivalToken is ERC20, Ownable {
    
    /**
     * @dev Constructor initializes the token with name and symbol
     * @notice No initial supply - tokens are minted only through contributions
     */
    constructor() ERC20("Music Festival Token", "MFT") Ownable(msg.sender) {
        // Initial supply is 0 - tokens minted through crowdfunding only
    }
    
    /**
     * @dev Mints new tokens to a specified address
     * @param to Address to receive the minted tokens
     * @param amount Amount of tokens to mint
     * @notice Only the contract owner (ConcertCrowdfunding contract) can mint
     */
    function mint(address to, uint256 amount) external onlyOwner {
        _mint(to, amount);
    }
    
    /**
     * @dev Returns the number of decimals used by the token
     * @return uint8 Number of decimals (18)
     */
    function decimals() public pure override returns (uint8) {
        return 18;
    }
}
